import { TelemetryEntity } from '../entities/telemetry.entity.js';

export const TELEMETRY_CSV_COLUMNS = [
  'id',
  'vehicle_id',
  'session_id',
  'timestamp_ms',
  'location_source',
  'location_valid',
  'latitude',
  'longitude',
  'speed_kmh',
  'route_progress_percent',
  'acceleration_x_ms2',
  'acceleration_y_ms2',
  'acceleration_z_ms2',
  'rotation_z_rads',
  'scenario',
  'cost_signal',
  'inefficiency',
  'created_at',
  'updated_at',
] as const;

export const TELEMETRY_CSV_HEADER = `${TELEMETRY_CSV_COLUMNS.join(',')}\r\n`;

const escapeCsvText = (value: string): string => {
  const formulaSafeValue = /^[=+\-@]/.test(value) ? `'${value}` : value;
  const escapedValue = formulaSafeValue.replaceAll('"', '""');

  return /[",\r\n]/.test(escapedValue) ? `"${escapedValue}"` : escapedValue;
};

const formatDate = (value: Date): string => value.toISOString();

export const serializeTelemetryCsvRow = (
  telemetry: TelemetryEntity,
): string => {
  const values: Array<string | number | boolean> = [
    telemetry.id,
    escapeCsvText(telemetry.vehicle_id),
    escapeCsvText(telemetry.session_id),
    telemetry.timestamp_ms,
    escapeCsvText(telemetry.location_source),
    telemetry.location_valid,
    telemetry.latitude,
    telemetry.longitude,
    telemetry.speed_kmh,
    telemetry.route_progress_percent,
    telemetry.acceleration_x_ms2,
    telemetry.acceleration_y_ms2,
    telemetry.acceleration_z_ms2,
    telemetry.rotation_z_rads,
    escapeCsvText(telemetry.scenario),
    escapeCsvText(telemetry.cost_signal),
    telemetry.inefficiency,
    formatDate(telemetry.created_at),
    formatDate(telemetry.updated_at),
  ];

  return `${values.join(',')}\r\n`;
};
