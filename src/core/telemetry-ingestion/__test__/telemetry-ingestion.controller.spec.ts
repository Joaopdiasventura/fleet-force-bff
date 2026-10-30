import { Test, TestingModule } from '@nestjs/testing';
import { TelemetryIngestionController } from './telemetry-ingestion.controller.js';
import { TelemetryIngestionService } from './telemetry-ingestion.service.js';

describe('TelemetryIngestionController', () => {
  let controller: TelemetryIngestionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TelemetryIngestionController],
      providers: [TelemetryIngestionService],
    }).compile();

    controller = module.get<TelemetryIngestionController>(TelemetryIngestionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
