import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsLatitude,
  IsLongitude,
  IsNumber,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export enum TelemetryLocationSource {
  WOKWI_GPS_SIMULATOR = 'WOKWI_GPS_SIMULATOR',
  NEO_6M = 'NEO_6M',
}

export enum TelemetryScenario {
  NORMAL = 'NORMAL',
  HARSH_ACCELERATION = 'ACELERACAO_BRUSCA',
  HARSH_BRAKING = 'FRENAGEM_BRUSCA',
  HARSH_CORNER = 'CURVA_BRUSCA',
  SPEEDING = 'EXCESSO_VELOCIDADE',
  PROLONGED_IDLING = 'MARCHA_LENTA_PROLONGADA',
}

export enum TelemetryCostSignal {
  NONE = 'SEM_INEFICIENCIA',
  FUEL_AND_WEAR_INCREASE = 'AUMENTO_CONSUMO_E_DESGASTE',
  BRAKE_AND_TIRE_WEAR = 'DESGASTE_FREIOS_E_PNEUS',
  TIRE_WEAR_AND_RISK = 'DESGASTE_PNEUS_E_RISCO',
  FUEL_INCREASE_AND_RISK = 'AUMENTO_CONSUMO_E_RISCO',
  UNPRODUCTIVE_FUEL = 'COMBUSTIVEL_IMPRODUTIVO',
}

export class TelemetryLocationDto {
  @IsEnum(TelemetryLocationSource)
  source: TelemetryLocationSource;

  @IsBoolean()
  valid: boolean;

  @IsLatitude()
  latitude: number;

  @IsLongitude()
  longitude: number;

  @IsNumber()
  @Min(0)
  speed_kmh: number;

  @IsNumber()
  @Min(-1)
  @Max(100)
  route_progress_percent: number;
}

export class TelemetryImuDto {
  @IsNumber()
  acceleration_x_ms2: number;

  @IsNumber()
  acceleration_y_ms2: number;

  @IsNumber()
  acceleration_z_ms2: number;

  @IsNumber()
  rotation_z_rads: number;
}

export class CreateTelemetryDto {
  @IsString()
  vehicle_id: string;

  @IsString()
  session_id: string;

  @IsNumber()
  @Min(0)
  @Max(Number.MAX_SAFE_INTEGER)
  timestamp_ms: number;

  @ValidateNested()
  @Type(() => TelemetryLocationDto)
  location: TelemetryLocationDto;

  @ValidateNested()
  @Type(() => TelemetryImuDto)
  imu: TelemetryImuDto;

  @IsEnum(TelemetryScenario)
  scenario: TelemetryScenario;

  @IsEnum(TelemetryCostSignal)
  cost_signal: TelemetryCostSignal;

  @IsBoolean()
  inefficiency: boolean;
}
