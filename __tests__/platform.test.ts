import {DatabaseSync} from 'node:sqlite';
import {sqliteStorage, splitStorage, SqlDb} from '../src/db';
import {TestGateway} from '../src/gateway';
import {makeStore} from '../src/redux';
import {seed, loadSamples, addReservation, depositMinor, addEnquiry} from '../src/logic';

const NOW = new Date(2026, 10, 28, 12, 0);
const nodeDb = (): SqlDb => {
  const d = new DatabaseSync(':memory:');
  return {run: (sql, p = []) => { d.prepare(sql).run(...p); }, all: (sql, p = []) => d.prepare(sql).all(...p) as any[]};
};
const json = (x: unknown) => JSON.parse(JSON.stringify(x));
const mem = () => { const m: Record<string, string> = {}; return {m, getItem: async (k: string) => m[k] ?? null, setItem: async (k: string, v: string) => { m[k] = v; }}; };
function full() {
  let d = loadSamples({...seed(), seen: true, name: 'Sam Example'});
  const id = d.vehicles[0].id;
  const r = addReservation(d, id, depositMinor(d.vehicles[0]), 'test_x', NOW); if (!r.ok) throw new Error(r.error); d = r.data;
  const e = addEnquiry(d, id, 'Call back about finance', NOW); if (!e.ok) throw new Error(e.error);
  return {...e.data, saved: [id]};
}
test('sqlite storage round-trips vehicles, saved and a reservation through real tables', async () => {
  const db = nodeDb(); const st = sqliteStorage(db);
  expect(await st.getItem('k')).toBeNull();
  const {name: _n, enquiries: _e, fin: _f, ...rest} = full() as any;
  await st.setItem('k', JSON.stringify(rest));
  expect(db.all('SELECT count(*) AS n FROM vehicle')[0].n).toBe(rest.vehicles.length);
  expect(db.all('SELECT count(*) AS n FROM reservation')[0].n).toBe(1);
  expect(json(JSON.parse((await st.getItem('k'))!))).toEqual(json(rest));
});
test('split storage keeps name, notes and finance defaults out of SQLite', async () => {
  const db = nodeDb(); const secret = mem();
  const st = splitStorage(sqliteStorage(db), secret); const d = full();
  await st.setItem('k', JSON.stringify(d));
  const dump = JSON.stringify([db.all('SELECT * FROM kv'), db.all('SELECT body FROM vehicle')]);
  expect(dump).not.toContain('Sam Example'); expect(dump).not.toContain('Call back');
  expect(secret.m['revline.private']).toContain('Call back about finance');
  expect(json(JSON.parse((await st.getItem('k'))!))).toEqual(json(d));
});
test('split storage reads the old single encrypted blob once when SQLite is empty', async () => {
  const secret = mem(); secret.m['k'] = '{"old":1}';
  expect(await splitStorage(sqliteStorage(nodeDb()), secret).getItem('k')).toBe('{"old":1}');
});
test('a failed write rolls back', async () => {
  const db = nodeDb(); const st = sqliteStorage(db); const {name: _n, enquiries: _e, fin: _f, ...rest} = full() as any;
  await st.setItem('k', JSON.stringify(rest));
  await expect(st.setItem('k', JSON.stringify({...rest, vehicles: [{id: 'x'}]}))).rejects.toBeTruthy();
  expect(db.all('SELECT count(*) AS n FROM vehicle')[0].n).toBe(rest.vehicles.length);
});
test('a second reservation on the same vehicle is refused', () => {
  const d = full(); const r = addReservation(d, d.vehicles[0].id, 100, 'test_y', NOW);
  expect(r.ok).toBe(false);
});
test('test gateway approves, declines .13, limits and is idempotent', async () => {
  const g = new TestGateway();
  const a = await g.charge({amountMinor: 2500, methodId: 's', idempotencyKey: 'a'});
  expect(a).toEqual({ok: true, ref: 'test_a'});
  expect(await g.charge({amountMinor: 1013, methodId: 's', idempotencyKey: 'b'})).toMatchObject({ok: false, code: 'declined'});
  expect(await g.charge({amountMinor: 600000, methodId: 's', idempotencyKey: 'c'})).toMatchObject({ok: false, code: 'limit'});
  expect(await g.charge({amountMinor: 1, methodId: 's', idempotencyKey: 'a'})).toEqual(a);
});
test('redux store replaces data through a dispatched action', () => {
  const {store, actions} = makeStore();
  store.dispatch(actions.replace({...store.getState().data, seen: true}));
  expect(store.getState().data.seen).toBe(true);
});
