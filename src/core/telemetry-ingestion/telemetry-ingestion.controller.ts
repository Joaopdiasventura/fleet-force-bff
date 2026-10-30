import { Body, Controller } from '@nestjs/common';
import { TelemetryIngestionService } from './telemetry-ingestion.service.js';
import { TelemetryIngestionModule } from './telemetry-ingestion.module.js';

@Controller('telemetry-ingestions')
export class TelemetryIngestionController {
  public constructor(
    private readonly telemetryIngestionService: TelemetryIngestionService,
  ) {}

  public createLocation(
    @Body() telemetryLocationDto: TelemetryIngestionModule,
  ): Promise<void> {
    return this.telemetryIngestionService.createLocation(telemetryLocationDto);
  }
}
