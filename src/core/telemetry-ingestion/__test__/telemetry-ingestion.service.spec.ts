import { Test, TestingModule } from '@nestjs/testing';
import { TelemetryIngestionService } from './telemetry-ingestion.service.js';

describe('TelemetryIngestionService', () => {
  let service: TelemetryIngestionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TelemetryIngestionService],
    }).compile();

    service = module.get<TelemetryIngestionService>(TelemetryIngestionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
