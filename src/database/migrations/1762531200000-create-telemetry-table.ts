import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateTelemetryTable1762531200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'telemetry',
        columns: [
          {
            name: 'id',
            type: 'int',
            unsigned: true,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: 'increment',
          },
          { name: 'vehicle_id', type: 'varchar', length: '255' },
          { name: 'session_id', type: 'varchar', length: '255' },
          { name: 'timestamp_ms', type: 'bigint', unsigned: true },
          { name: 'location_source', type: 'varchar', length: '32' },
          { name: 'location_valid', type: 'tinyint' },
          { name: 'latitude', type: 'double' },
          { name: 'longitude', type: 'double' },
          { name: 'speed_kmh', type: 'double' },
          { name: 'route_progress_percent', type: 'double' },
          { name: 'acceleration_x_ms2', type: 'double' },
          { name: 'acceleration_y_ms2', type: 'double' },
          { name: 'acceleration_z_ms2', type: 'double' },
          { name: 'rotation_z_rads', type: 'double' },
          { name: 'scenario', type: 'varchar', length: '64' },
          { name: 'cost_signal', type: 'varchar', length: '64' },
          { name: 'inefficiency', type: 'tinyint' },
          {
            name: 'created_at',
            type: 'datetime',
            precision: 3,
            default: 'CURRENT_TIMESTAMP(3)',
          },
          {
            name: 'updated_at',
            type: 'datetime',
            precision: 3,
            default: 'CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)',
          },
        ],
        indices: [
          {
            name: 'IDX_TELEMETRY_VEHICLE_ID',
            columnNames: ['vehicle_id', 'id'],
          },
          {
            name: 'IDX_TELEMETRY_SESSION_ID',
            columnNames: ['session_id', 'id'],
          },
          {
            name: 'IDX_TELEMETRY_TIMESTAMP_ID',
            columnNames: ['timestamp_ms', 'id'],
          },
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('telemetry');
  }
}
