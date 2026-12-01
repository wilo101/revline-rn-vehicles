// SQLite persistence for the vehicle data: vehicles, team, saved and reservations are real tables, settings are key/value rows.
// Private fields (name, enquiry notes, finance defaults) never go to SQLite: splitStorage keeps them in encrypted storage.
// The native module is required lazily so Jest can inject Node SQLite. The SQLite file itself is not encrypted.
type P = (string | number | null)[];
export type SqlDb = {run(sql: string, params?: P): void; all(sql: string, params?: P): Record<string, any>[]};
export type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};

export function openNativeDb(): SqlDb {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const {open} = require('@op-engineering/op-sqlite');
  const db = open({name: 'revline.db'});
  return {run: (sql, p) => { db.executeSync(sql, p); }, all: (sql, p) => (db.executeSync(sql, p).rows ?? []) as Record<string, any>[]};
}
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS vehicle (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, make TEXT NOT NULL, model TEXT NOT NULL, year INTEGER NOT NULL, price REAL NOT NULL, status TEXT NOT NULL, body TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS team (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, body TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS saved (pos INTEGER PRIMARY KEY, vehicle_id TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS reservation (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, vehicle_id TEXT NOT NULL, amount_minor INTEGER NOT NULL, ref TEXT NOT NULL, at TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
];
const KV = ['seen', 'currency', 'theme', 'reminder', 'seq'];

export function sqliteStorage(db: SqlDb): Storage {
  SCHEMA.forEach(s => db.run(s));
  return {
    async getItem() {
      const kv = db.all('SELECT k, v FROM kv');
      if (kv.length === 0) return null;
      const o: Record<string, any> = {};
      kv.forEach(r => { o[r.k] = JSON.parse(String(r.v)); });
      o.vehicles = db.all('SELECT body FROM vehicle ORDER BY pos').map(r => JSON.parse(String(r.body)));
      o.team = db.all('SELECT body FROM team ORDER BY pos').map(r => JSON.parse(String(r.body)));
      o.saved = db.all('SELECT vehicle_id FROM saved ORDER BY pos').map(r => r.vehicle_id);
      o.reservations = db.all('SELECT id,vehicle_id,amount_minor,ref,at FROM reservation ORDER BY pos').map(r => ({id: r.id, vehicleId: r.vehicle_id, amountMinor: Number(r.amount_minor), ref: r.ref, at: r.at}));
      return JSON.stringify(o);
    },
    async setItem(_k, value) {
      const d = JSON.parse(value);
      db.run('BEGIN');
      try {
        ['vehicle', 'team', 'saved', 'reservation', 'kv'].forEach(t => db.run('DELETE FROM ' + t));
        d.vehicles.forEach((v: any, i: number) => db.run('INSERT INTO vehicle (pos,id,make,model,year,price,status,body) VALUES (?,?,?,?,?,?,?,?)', [i, v.id, v.make, v.model, v.year, v.price, v.status, JSON.stringify(v)]));
        d.team.forEach((m: any, i: number) => db.run('INSERT INTO team (pos,id,body) VALUES (?,?,?)', [i, m.id, JSON.stringify(m)]));
        d.saved.forEach((id: string, i: number) => db.run('INSERT INTO saved (pos,vehicle_id) VALUES (?,?)', [i, id]));
        (d.reservations ?? []).forEach((r: any, i: number) => db.run('INSERT INTO reservation (pos,id,vehicle_id,amount_minor,ref,at) VALUES (?,?,?,?,?,?)', [i, r.id, r.vehicleId, r.amountMinor, r.ref, r.at]));
        KV.forEach(k => db.run('INSERT INTO kv (k,v) VALUES (?,?)', [k, JSON.stringify(d[k] === undefined ? null : d[k])]));
        db.run('COMMIT');
      } catch (e) { db.run('ROLLBACK'); throw e; }
    },
  };
}

// Composite: name, enquiry notes and finance defaults go to the encrypted store; everything else goes to SQLite.
const PRIVATE = ['name', 'enquiries', 'fin'];
export function splitStorage(sql: Storage, secret: Storage): Storage {
  const SK = 'revline.private';
  return {
    async getItem(k) {
      const raw = await sql.getItem(k);
      if (!raw) return secret.getItem(k); // first run after upgrade: read the old single encrypted blob
      const o = JSON.parse(raw);
      const p = await secret.getItem(SK);
      if (p !== null) Object.assign(o, JSON.parse(p));
      return JSON.stringify(o);
    },
    async setItem(k, v) {
      const o = JSON.parse(v); const priv: Record<string, unknown> = {}; const rest: Record<string, unknown> = {};
      Object.keys(o).forEach(key => { (PRIVATE.includes(key) ? priv : rest)[key] = o[key]; });
      await secret.setItem(SK, JSON.stringify(priv));
      await sql.setItem(k, JSON.stringify(rest));
    },
  };
}
