import 'reflect-metadata';
import {
  TelemetryCostSignal,
  TelemetryLocationSource,
  TelemetryScenario,
} from '../dto/telemetry-location.dto.js';
import { TelemetryEntity } from '../entities/telemetry.entity.js';
import { TelemetryExportService } from '../telemetry-export.service.js';
import { ITelemetryRepository } from '../repositories/telemetry.repository.js';
import {
  TELEMETRY_CSV_HEADER,
  serializeTelemetryCsvRow,
} from '../utils/csv.util.js';

const makeTelemetry = (
  id: number,
  vehicleId = 'FLEET_FORCE_01',
): TelemetryEntity => ({
  id,
  vehicle_id: vehicleId,
  timestamp_ms: 1735689600000 + id,
  location_source: TelemetryLocationSource.NEO_6M,
  location_valid: false,
  latitude: -23.55052,
  longitude: -46.633308,
  speed_kmh: 0,
  route_progress_percent: 0,
  acceleration_x_ms2: 0,
  acceleration_y_ms2: 2,
  acceleration_z_ms2: 3,
  rotation_z_rads: 0.25,
  scenario: TelemetryScenario.NORMAL,
  cost_signal: TelemetryCostSignal.NONE,
  inefficiency: false,
  created_at: new Date('2025-01-01T00:00:00.000Z'),
  updated_at: new Date('2025-01-01T00:00:01.000Z'),
});

const readStream = async (stream: AsyncIterable<unknown>): Promise<string> => {
  let csv = '';
  for await (const chunk of stream) {
    csv += String(chunk);
  }
  return csv;
};

describe('TelemetryExportService', () => {
  it('serializes the stable header, numbers, booleans, and RFC 4180 text escaping', () => {
    const telemetry = makeTelemetry(1, 'van,"north"\r\n=SUM(A1:A2)');

    expect(serializeTelemetryCsvRow(telemetry)).toContain(
      '1,"van,""north""\r\n=SUM(A1:A2)",1735689600001,NEO_6M,false,-23.55052,-46.633308,0,0',
    );
    expect(serializeTelemetryCsvRow(makeTelemetry(1, '=cmd'))).toContain(
      "1,'=cmd,1735689600001",
    );
  });

  it('streams the header before querying, then reads bounded cursor batches', async () => {
    const records = Array.from({ length: 501 }, (_, index) =>
      makeTelemetry(index + 1),
    );
    let resolveFirstBatch: ((records: TelemetryEntity[]) => void) | undefined;
    const findMaxId = vi.fn().mockResolvedValue(501);
    const findBatch = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<TelemetryEntity[]>((resolve) => {
            resolveFirstBatch = resolve;
          }),
      )
      .mockImplementation(({ afterId }: { afterId: number }) =>
        Promise.resolve(
          records.filter((record) => record.id > afterId).slice(0, 500),
        ),
      );
    const repository = {
      findMaxId,
      findBatch,
    } as unknown as ITelemetryRepository;
    const service = new TelemetryExportService(repository);
    const stream = await service.createExport(
      { vehicle_id: 'FLEET_FORCE_01', from: 1, to: 2 },
      new AbortController().signal,
    );
    const iterator = stream[Symbol.asyncIterator]();

    await expect(iterator.next()).resolves.toMatchObject({
      value: TELEMETRY_CSV_HEADER,
      done: false,
    });
    expect(findBatch).toHaveBeenCalledTimes(1);
    expect(findMaxId).toHaveBeenCalledWith({
      vehicleId: 'FLEET_FORCE_01',
      from: 1,
      to: 2,
    });
    resolveFirstBatch?.(records.slice(0, 500));

    const remainder = await readStream({
      [Symbol.asyncIterator]: () => iterator,
    });
    expect(remainder).toContain('501,FLEET_FORCE_01');
    expect(findBatch).toHaveBeenCalledTimes(2);
    expect(findBatch).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        vehicleId: 'FLEET_FORCE_01',
        from: 1,
        to: 2,
        afterId: 0,
        maxId: 501,
        batchSize: 500,
      }),
    );
    expect(findBatch).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({ afterId: 500, maxId: 501, batchSize: 500 }),
    );
  });

  it('writes only a header when no matching records exist', async () => {
    const findBatch = vi.fn();
    const repository = {
      findMaxId: vi.fn().mockResolvedValue(null),
      findBatch,
    } as unknown as ITelemetryRepository;
    const service = new TelemetryExportService(repository);
    const stream = await service.createExport({}, new AbortController().signal);

    await expect(readStream(stream)).resolves.toBe(TELEMETRY_CSV_HEADER);
    expect(findBatch).not.toHaveBeenCalled();
  });

  it('does not start another database batch after cancellation', async () => {
    let resolveFirstBatch: ((records: TelemetryEntity[]) => void) | undefined;
    const findBatch = vi.fn(
      () =>
        new Promise<TelemetryEntity[]>((resolve) => {
          resolveFirstBatch = resolve;
        }),
    );
    const repository = {
      findMaxId: vi.fn().mockResolvedValue(1),
      findBatch,
    } as unknown as ITelemetryRepository;
    const controller = new AbortController();
    const service = new TelemetryExportService(repository);
    const stream = await service.createExport({}, controller.signal);
    const iterator = stream[Symbol.asyncIterator]();

    await iterator.next();
    controller.abort();
    resolveFirstBatch?.([]);
    await iterator.next();
    expect(findBatch).toHaveBeenCalledTimes(1);
  });

  it('rejects an invalid inclusive range before opening the stream', async () => {
    const findMaxId = vi.fn();
    const repository = {
      findMaxId,
      findBatch: vi.fn(),
    } as unknown as ITelemetryRepository;
    const service = new TelemetryExportService(repository);

    await expect(
      service.createExport({ from: 2, to: 1 }, new AbortController().signal),
    ).rejects.toThrow('from must be less than or equal to to');
    expect(findMaxId).not.toHaveBeenCalled();
  });
});
