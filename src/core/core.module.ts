import { Module } from '@nestjs/common';
import { TelemetryIngestionModule } from './telemetry-ingestion/telemetry-ingestion.module.js';

@Module({
  imports: [TelemetryIngestionModule],
})
export class CoreModule {}
