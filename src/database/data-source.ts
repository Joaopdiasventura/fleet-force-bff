import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { DatabaseConfig } from '../config/db.config.js';
import { TelemetryEntity } from '../core/telemetry-ingestion/entities/telemetry.entity.js';
import { CreateTelemetryTable1762531200000 } from './migrations/1762531200000-create-telemetry-table.js';

const { mysql } = DatabaseConfig();

export default new DataSource({
  type: 'mysql',
  host: mysql.host,
  port: mysql.port,
  username: mysql.username,
  password: mysql.password,
  database: mysql.database,
  entities: [TelemetryEntity],
  migrations: [CreateTelemetryTable1762531200000],
  synchronize: false,
});
