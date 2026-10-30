import { Body, Controller } from '@nestjs/common';
import { TelemetryIngestionService } from './telemetry-ingestion.service.js';
import { TelemetryLocationDto } from './dto/telemetry-location.dto.js';

@Controller('telemetry-ingestions')
export class TelemetryIngestionController {
  public constructor(
    private readonly telemetryIngestionService: TelemetryIngestionService,
  ) {}

  public createLocation(
    @Body() telemetryLocationDto: TelemetryLocationDto,
  ): Promise<void> {
    return this.telemetryIngestionService.createLocation(telemetryLocationDto);
  }
}
