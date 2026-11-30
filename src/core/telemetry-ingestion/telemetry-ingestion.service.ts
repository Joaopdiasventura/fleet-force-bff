import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { CreateTelemetryDto } from './dto/telemetry-location.dto.js';
import {
  ITelemetryRepository,
  TelemetryExportFilters,
} from './repositories/telemetry.repository.js';
import { Readable } from 'node:stream';
import { ExportTelemetryDto } from './dto/export-telemetry.dto.js';
import {
  TELEMETRY_CSV_HEADER,
  serializeTelemetryCsvRow,
} from './utils/csv.util.js';

const EXPORT_BATCH_SIZE = 500;
const MAX_CSV_CHUNK_LENGTH = 64 * 1024;

@Injectable()
export class TelemetryIngestionService {
  private readonly logger = new Logger(TelemetryIngestionService.name);

  public constructor(
    private readonly telemetryRepository: ITelemetryRepository,
  ) {}

  public async createLocation(
    createTelemetryDto: CreateTelemetryDto,
  ): Promise<{ success: true; message: string }> {
    await this.telemetryRepository.create(createTelemetryDto);
    this.logger.log(
      `Telemetry persisted for vehicle ${createTelemetryDto.vehicle_id}.`,
    );

    return {
      success: true,
      message: 'Telemetry ingested',
    };
  }

  public async createExport(
    exportTelemetryDto: ExportTelemetryDto,
    abortSignal: AbortSignal,
  ): Promise<Readable> {
    if (
      exportTelemetryDto.from !== undefined &&
      exportTelemetryDto.to !== undefined &&
      exportTelemetryDto.from > exportTelemetryDto.to
    )
      throw new BadRequestException('from must be less than or equal to to.');

    const filters: TelemetryExportFilters = {
      vehicleId: exportTelemetryDto.vehicle_id,
      from: exportTelemetryDto.from,
      to: exportTelemetryDto.to,
    };

    const maxId = await this.telemetryRepository.findMaxId(filters);

    return Readable.from(this.generateCsv(filters, maxId, abortSignal), {
      encoding: 'utf8',
      highWaterMark: 1,
    });
  }

  private async *generateCsv(
    filters: TelemetryExportFilters,
    maxId: number | null,
    abortSignal: AbortSignal,
  ): AsyncGenerator<string> {
    try {
      if (abortSignal.aborted) return;

      yield TELEMETRY_CSV_HEADER;

      if (maxId == null) return;

      let afterId = 0;
      let csvChunk = '';

      while (!abortSignal.aborted) {
        const batch = await this.telemetryRepository.findBatch({
          ...filters,
          afterId,
          maxId,
          batchSize: EXPORT_BATCH_SIZE,
        });

        if (abortSignal.aborted || batch.length == 0) break;

        for (const telemetry of batch) {
          if (abortSignal.aborted) return;

          const row = serializeTelemetryCsvRow(telemetry);

          if (
            csvChunk.length > 0 &&
            csvChunk.length + row.length > MAX_CSV_CHUNK_LENGTH
          ) {
            yield csvChunk;
            csvChunk = '';
          }

          csvChunk += row;
          afterId = telemetry.id;
        }

        if (csvChunk.length > 0) {
          yield csvChunk;
          csvChunk = '';
        }

        if (batch.length < EXPORT_BATCH_SIZE) break;
      }
    } catch (error) {
      this.logger.error(
        'Telemetry CSV export failed after streaming began.',
        error,
      );

      throw error;
    }
  }
}
