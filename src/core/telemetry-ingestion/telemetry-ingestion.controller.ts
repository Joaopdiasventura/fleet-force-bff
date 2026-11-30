import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { TelemetryIngestionService } from './telemetry-ingestion.service.js';
import { CreateTelemetryDto } from './dto/telemetry-location.dto.js';
import { ExportTelemetryDto } from './dto/export-telemetry.dto.js';

@Controller('telemetry-ingestions')
export class TelemetryIngestionController {
  public constructor(
    private readonly telemetryIngestionService: TelemetryIngestionService,
  ) {}

  @Post()
  public createLocation(@Body() createTelemetryDto: CreateTelemetryDto) {
    return this.telemetryIngestionService.createLocation(createTelemetryDto);
  }

  @Get('export')
  public async exportTelemetry(
    @Query() exportTelemetryDto: ExportTelemetryDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<StreamableFile> {
    const abortController = new AbortController();

    const stream = await this.telemetryIngestionService.createExport(
      exportTelemetryDto,
      abortController.signal,
    );

    response.setHeader('Cache-Control', 'no-store');

    response.once('close', () => {
      if (!response.writableEnded) {
        abortController.abort();
        stream.destroy();
      }
    });

    return new StreamableFile(stream, {
      type: 'text/csv; charset=utf-8',
      disposition: 'attachment; filename="fleet-force-telemetry.csv"',
      length: undefined,
    });
  }
}
