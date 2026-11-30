import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TelemetryIngestionService } from './telemetry-ingestion.service.js';
import { TelemetryIngestionController } from './telemetry-ingestion.controller.js';
import { TelemetryEntity } from './entities/telemetry.entity.js';
import { ITelemetryRepository } from './repositories/telemetry.repository.js';
import { TelemetryTypeOrmRepository } from './repositories/telemetry.typeorm.repository.js';
import { TelemetryExportService } from './telemetry-export.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([TelemetryEntity])],
  controllers: [TelemetryIngestionController],
  providers: [
    TelemetryIngestionService,
    TelemetryExportService,
    {
      provide: ITelemetryRepository,
      useClass: TelemetryTypeOrmRepository,
    },
  ],
})
export class TelemetryIngestionModule {}
