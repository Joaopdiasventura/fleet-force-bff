import { Injectable, Logger } from '@nestjs/common';
import { TelemetryIngestionModule } from './telemetry-ingestion.module.js';

@Injectable()
export class TelemetryIngestionService {
  private readonly logger = new Logger(TelemetryIngestionService.name);

  public async createLocation(
    telemetryLocationDto: TelemetryIngestionModule,
  ): Promise<void> {
    await Promise.resolve(() => this.logger.log(telemetryLocationDto));
  }
}
