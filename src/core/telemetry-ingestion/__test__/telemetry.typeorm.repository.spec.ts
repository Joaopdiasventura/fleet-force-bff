import 'reflect-metadata';
import { Repository } from 'typeorm';
import {
  CreateTelemetryDto,
  TelemetryCostSignal,
  TelemetryLocationSource,
  TelemetryScenario,
} from '../dto/telemetry-location.dto.js';
import { TelemetryEntity } from '../entities/telemetry.entity.js';
import { TelemetryTypeOrmRepository } from '../repositories/telemetry.typeorm.repository.js';

describe('TelemetryTypeOrmRepository', () => {
  it('maps every DTO field to the flat persisted entity without changing enums', async () => {
    const create = vi.fn((entity: Partial<TelemetryEntity>) => entity);
    const save = vi.fn(async (entity: Partial<TelemetryEntity>) => entity);
    const ormRepository = {
      create,
      save,
    } as unknown as Repository<TelemetryEntity>;
    const repository = new TelemetryTypeOrmRepository(ormRepository);
    const dto: CreateTelemetryDto = {
      vehicle_id: 'FLEET_FORCE_01',
      timestamp_ms: 1735689600000,
      location: {
        source: TelemetryLocationSource.WOKWI_GPS_SIMULATOR,
        valid: true,
        latitude: -23.55052,
        longitude: -46.633308,
        speed_kmh: 42.5,
        route_progress_percent: 33,
      },
      imu: {
        acceleration_x_ms2: 1,
        acceleration_y_ms2: 2,
        acceleration_z_ms2: 3,
        rotation_z_rads: 0.25,
      },
      scenario: TelemetryScenario.HARSH_BRAKING,
      cost_signal: TelemetryCostSignal.BRAKE_AND_TIRE_WEAR,
      inefficiency: false,
    };

    await repository.create(dto);

    expect(create).toHaveBeenCalledWith({
      vehicle_id: dto.vehicle_id,
      timestamp_ms: dto.timestamp_ms,
      location_source: dto.location.source,
      location_valid: dto.location.valid,
      latitude: dto.location.latitude,
      longitude: dto.location.longitude,
      speed_kmh: dto.location.speed_kmh,
      route_progress_percent: dto.location.route_progress_percent,
      acceleration_x_ms2: dto.imu.acceleration_x_ms2,
      acceleration_y_ms2: dto.imu.acceleration_y_ms2,
      acceleration_z_ms2: dto.imu.acceleration_z_ms2,
      rotation_z_rads: dto.imu.rotation_z_rads,
      scenario: TelemetryScenario.HARSH_BRAKING,
      cost_signal: TelemetryCostSignal.BRAKE_AND_TIRE_WEAR,
      inefficiency: false,
    });
    expect(save).toHaveBeenCalledTimes(1);
  });
});
