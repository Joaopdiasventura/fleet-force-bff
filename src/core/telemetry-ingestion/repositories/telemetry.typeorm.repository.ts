import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { CreateTelemetryDto } from '../dto/telemetry-location.dto.js';
import { TelemetryEntity } from '../entities/telemetry.entity.js';
import {
  FindTelemetryBatchOptions,
  ITelemetryRepository,
  TelemetryExportFilters,
} from './telemetry.repository.js';

export class TelemetryTypeOrmRepository implements ITelemetryRepository {
  public constructor(
    @InjectRepository(TelemetryEntity)
    private readonly telemetryRepository: Repository<TelemetryEntity>,
  ) {}

  public async create(
    createTelemetryDto: CreateTelemetryDto,
  ): Promise<TelemetryEntity> {
    const telemetry = this.telemetryRepository.create({
      vehicle_id: createTelemetryDto.vehicle_id,
      session_id: createTelemetryDto.session_id,
      timestamp_ms: createTelemetryDto.timestamp_ms,
      location_source: createTelemetryDto.location.source,
      location_valid: createTelemetryDto.location.valid,
      latitude: createTelemetryDto.location.latitude,
      longitude: createTelemetryDto.location.longitude,
      speed_kmh: createTelemetryDto.location.speed_kmh,
      route_progress_percent:
        createTelemetryDto.location.route_progress_percent,
      acceleration_x_ms2: createTelemetryDto.imu.acceleration_x_ms2,
      acceleration_y_ms2: createTelemetryDto.imu.acceleration_y_ms2,
      acceleration_z_ms2: createTelemetryDto.imu.acceleration_z_ms2,
      rotation_z_rads: createTelemetryDto.imu.rotation_z_rads,
      scenario: createTelemetryDto.scenario,
      cost_signal: createTelemetryDto.cost_signal,
      inefficiency: createTelemetryDto.inefficiency,
    });

    return this.telemetryRepository.save(telemetry);
  }

  public async findMaxId(
    filters: TelemetryExportFilters,
  ): Promise<number | null> {
    const result = await this.applyFilters(
      this.telemetryRepository.createQueryBuilder('telemetry'),
      filters,
    )
      .select('MAX(telemetry.id)', 'maxId')
      .getRawOne<{ maxId: string | number | null }>();

    return result?.maxId === null || result?.maxId === undefined
      ? null
      : Number(result.maxId);
  }

  public findBatch(
    options: FindTelemetryBatchOptions,
  ): Promise<TelemetryEntity[]> {
    return this.applyFilters(
      this.telemetryRepository
        .createQueryBuilder('telemetry')
        .where('telemetry.id > :afterId', { afterId: options.afterId })
        .andWhere('telemetry.id <= :maxId', { maxId: options.maxId }),
      options,
    )
      .orderBy('telemetry.id', 'ASC')
      .take(options.batchSize)
      .getMany();
  }

  private applyFilters(
    queryBuilder: SelectQueryBuilder<TelemetryEntity>,
    filters: TelemetryExportFilters,
  ): SelectQueryBuilder<TelemetryEntity> {
    if (filters.vehicleId !== undefined) {
      queryBuilder.andWhere('telemetry.vehicle_id = :vehicleId', {
        vehicleId: filters.vehicleId,
      });
    }

    if (filters.from !== undefined) {
      queryBuilder.andWhere('telemetry.timestamp_ms >= :from', {
        from: filters.from.toString(),
      });
    }

    if (filters.to !== undefined) {
      queryBuilder.andWhere('telemetry.timestamp_ms <= :to', {
        to: filters.to.toString(),
      });
    }

    return queryBuilder;
  }
}
