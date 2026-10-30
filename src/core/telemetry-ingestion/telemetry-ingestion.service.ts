import { Injectable, Logger } from '@nestjs/common';
import { CreateTelemetryDto } from './dto/telemetry-location.dto.js';

@Injectable()
export class TelemetryIngestionService {
  private readonly logger = new Logger(TelemetryIngestionService.name);

  public async createLocation(
    createTelemetryDto: CreateTelemetryDto,
  ): Promise<void> {
    await Promise.resolve(() => this.logger.log(createTelemetryDto));
  }
}
