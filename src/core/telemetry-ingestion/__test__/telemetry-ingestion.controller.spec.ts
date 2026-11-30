import { Test, TestingModule } from '@nestjs/testing';
import { TelemetryIngestionController } from '../telemetry-ingestion.controller.js';
import { TelemetryIngestionService } from '../telemetry-ingestion.service.js';
import { TelemetryExportService } from '../telemetry-export.service.js';

describe('TelemetryIngestionController', () => {
  let controller: TelemetryIngestionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TelemetryIngestionController],
      providers: [
        {
          provide: TelemetryIngestionService,
          useValue: { createLocation: vi.fn() },
        },
        {
          provide: TelemetryExportService,
          useValue: { createExport: vi.fn() },
        },
      ],
    }).compile();

    controller = module.get<TelemetryIngestionController>(
      TelemetryIngestionController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
