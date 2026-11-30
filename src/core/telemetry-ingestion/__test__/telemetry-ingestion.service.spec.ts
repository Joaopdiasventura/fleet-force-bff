import { Test, TestingModule } from '@nestjs/testing';
import {
  CreateTelemetryDto,
  TelemetryCostSignal,
  TelemetryLocationSource,
  TelemetryScenario,
} from '../dto/telemetry-location.dto.js';
import { ITelemetryRepository } from '../repositories/telemetry.repository.js';
import { TelemetryIngestionService } from '../telemetry-ingestion.service.js';

describe('TelemetryIngestionService', () => {
  let service: TelemetryIngestionService;
  const telemetryRepository = {
    create: vi.fn(),
  };

  const telemetry: CreateTelemetryDto = {
    vehicle_id: 'FLEET_FORCE_01',
    timestamp_ms: 1735689600000,
    location: {
      source: TelemetryLocationSource.NEO_6M,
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

  beforeEach(async () => {
    telemetryRepository.create.mockReset();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TelemetryIngestionService,
        {
          provide: ITelemetryRepository,
          useValue: telemetryRepository,
        },
      ],
    }).compile();

    service = module.get<TelemetryIngestionService>(TelemetryIngestionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('persists the complete event before returning the success contract', async () => {
    let resolveCreate: (() => void) | undefined;
    telemetryRepository.create.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveCreate = resolve;
        }),
    );

    const pending = service.createLocation(telemetry);
    await Promise.resolve();
    expect(telemetryRepository.create).toHaveBeenCalledWith(telemetry);

    let settled = false;
    void pending.then(() => {
      settled = true;
    });
    await Promise.resolve();
    expect(settled).toBe(false);

    resolveCreate?.();
    await expect(pending).resolves.toEqual({
      success: true,
      message: 'Telemetry ingested',
    });
  });

  it('does not report successful ingestion when persistence fails', async () => {
    telemetryRepository.create.mockRejectedValue(
      new Error('database unavailable'),
    );

    await expect(service.createLocation(telemetry)).rejects.toThrow(
      'database unavailable',
    );
  });
});
