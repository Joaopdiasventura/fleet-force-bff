import { Body, Controller, Post } from '@nestjs/common';
import { TelemetryIngestionService } from './telemetry-ingestion.service.js';
import { CreateTelemetryDto } from './dto/telemetry-location.dto.js';

@Controller('telemetry-ingestions')
export class TelemetryIngestionController {
  public constructor(
    private readonly telemetryIngestionService: TelemetryIngestionService,
  ) {}

  @Post()
  public createLocation(
    @Body() createTelemetryDto: CreateTelemetryDto,
  ): Promise<void> {
    return this.telemetryIngestionService.createLocation(createTelemetryDto);
  }
}
