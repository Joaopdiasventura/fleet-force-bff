import { Module } from '@nestjs/common';
import { TelemetryIngestionService } from './telemetry-ingestion.service.js';
import { TelemetryIngestionController } from './telemetry-ingestion.controller.js';

@Module({
  controllers: [TelemetryIngestionController],
  providers: [TelemetryIngestionService],
})
export class TelemetryIngestionModule {}
