import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  TelemetryCostSignal,
  TelemetryLocationSource,
  TelemetryScenario,
} from '../dto/telemetry-location.dto.js';

const millisecondsTransformer = {
  to: (value: number): string => value.toString(),
  from: (value: string | number): number => Number(value),
};

@Entity({ name: 'telemetry' })
@Index('IDX_TELEMETRY_VEHICLE_ID', ['vehicle_id', 'id'])
@Index('IDX_TELEMETRY_SESSION_ID', ['session_id', 'id'])
@Index('IDX_TELEMETRY_TIMESTAMP_ID', ['timestamp_ms', 'id'])
export class TelemetryEntity {
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  public id: number;

  @Column({ type: 'varchar', length: 255 })
  public vehicle_id: string;

  @Column({ type: 'varchar', length: 255 })
  public session_id: string;

  @Column({
    type: 'bigint',
    unsigned: true,
    transformer: millisecondsTransformer,
  })
  public timestamp_ms: number;

  @Column({ type: 'varchar', length: 32 })
  public location_source: TelemetryLocationSource;

  @Column({ type: 'boolean' })
  public location_valid: boolean;

  @Column({ type: 'double' })
  public latitude: number;

  @Column({ type: 'double' })
  public longitude: number;

  @Column({ type: 'double' })
  public speed_kmh: number;

  @Column({ type: 'double' })
  public route_progress_percent: number;

  @Column({ type: 'double' })
  public acceleration_x_ms2: number;

  @Column({ type: 'double' })
  public acceleration_y_ms2: number;

  @Column({ type: 'double' })
  public acceleration_z_ms2: number;

  @Column({ type: 'double' })
  public rotation_z_rads: number;

  @Column({ type: 'varchar', length: 64 })
  public scenario: TelemetryScenario;

  @Column({ type: 'varchar', length: 64 })
  public cost_signal: TelemetryCostSignal;

  @Column({ type: 'boolean' })
  public inefficiency: boolean;

  @CreateDateColumn({ type: 'datetime', precision: 3 })
  public created_at: Date;

  @UpdateDateColumn({ type: 'datetime', precision: 3 })
  public updated_at: Date;
}
