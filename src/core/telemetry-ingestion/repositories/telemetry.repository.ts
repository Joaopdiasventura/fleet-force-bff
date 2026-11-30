import { CreateTelemetryDto } from '../dto/telemetry-location.dto.js';
import { TelemetryEntity } from '../entities/telemetry.entity.js';

export interface TelemetryExportFilters {
  vehicleId?: string;
  from?: number;
  to?: number;
}

export interface FindTelemetryBatchOptions extends TelemetryExportFilters {
  afterId: number;
  maxId: number;
  batchSize: number;
}

export abstract class ITelemetryRepository {
  public abstract create(
    createTelemetryDto: CreateTelemetryDto,
  ): Promise<TelemetryEntity>;

  public abstract findMaxId(
    filters: TelemetryExportFilters,
  ): Promise<number | null>;

  public abstract findBatch(
    options: FindTelemetryBatchOptions,
  ): Promise<TelemetryEntity[]>;
}
