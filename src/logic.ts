declare const require: (m: string) => any;
// Pure logic shared by the mobile app and the web portal. No I/O.
export type Status = 'waiting' | 'listed' | 'assigned';
export type Fuel = 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid';
export const FUELS: Fuel[] = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];
export const STATUSES: Status[] = ['waiting', 'listed', 'assigned'];
export type Vehicle = {
  id: string; make: string; model: string; year: number; mileage: number; fuel: Fuel; transmission: string; drivetrain: string;
  colour: string; power: string; engine: string; doors: number; vin: string; price: number; status: Status; assignee: string;
  notes: string; sample: boolean; art: number; views: number; saves: number; shares: number;
};
export type Member = {id: string; name: string; role: string};
export type Enquiry = {id: string; vehicleId: string; text: string; at: string};
export type Reservation = {id: string; vehicleId: string; amountMinor: number; ref: string; at: string};
export type Filters = {status?: Status | 'all'; fuel?: Fuel | 'all'; q?: string; minPrice?: number; maxPrice?: number};

export const title = (v: Pick<Vehicle, 'make' | 'model'>) => `${v.make} ${v.model}`.trim();
export const money = (n: number, cur = '£') => `${cur}${Math.round(n).toLocaleString('en-GB')}`;
export const miles = (n: number) => `${Math.round(n).toLocaleString('en-GB')} mi`;

export function validateVehicle(v: Partial<Vehicle>): Record<string, string> {
  const e: Record<string, string> = {};
  if (!v.make?.trim()) e.make = 'Enter the make.';
  if (!v.model?.trim()) e.model = 'Enter the model.';
  const y = Number(v.year); const maxY = new Date().getFullYear() + 1;
  if (!Number.isInteger(y) || y < 1900 || y > maxY) e.year = `Year must be 1900 to ${maxY}.`;
  const m = Number(v.mileage); if (!Number.isFinite(m) || m < 0 || m > 2000000) e.mileage = 'Mileage must be 0 to 2,000,000.';
  const p = Number(v.price); if (!Number.isFinite(p) || p <= 0 || p > 100000000) e.price = 'Price must be above 0.';
  if (!v.fuel || !FUELS.includes(v.fuel)) e.fuel = 'Pick a fuel type.';
  if (v.vin && !/^[A-HJ-NPR-Z0-9]{17}$/i.test(v.vin.trim())) e.vin = 'VIN must be 17 letters and digits (no I, O or Q), or leave it empty.';
  return e;
}

let seq = 0;
export const newId = (p: string) => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

export function makeVehicle(v: Partial<Vehicle>): Vehicle {
  return {
    id: v.id ?? newId('v'), make: (v.make ?? '').trim(), model: (v.model ?? '').trim(), year: Number(v.year), mileage: Number(v.mileage), fuel: v.fuel as Fuel,
    transmission: v.transmission ?? '', drivetrain: v.drivetrain ?? '', colour: v.colour ?? '', power: v.power ?? '', engine: v.engine ?? '', doors: Number(v.doors) || 0,
    vin: (v.vin ?? '').trim().toUpperCase(), price: Number(v.price), status: v.status ?? 'waiting', assignee: v.assignee ?? '', notes: v.notes ?? '', sample: !!v.sample,
    art: v.art ?? 0, views: v.views ?? 0, saves: v.saves ?? 0, shares: v.shares ?? 0,
  };
}

// CSV with quoted fields, commas and doubled quotes inside quotes, CRLF or LF.
export function parseCSV(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.some(x => x.trim() !== '')) rows.push(row); row = []; }
    else cell += c;
  }
  row.push(cell); if (row.some(x => x.trim() !== '')) rows.push(row);
  return rows;
}
const ALIAS: Record<string, string> = {make: 'make', brand: 'make', model: 'model', year: 'year', mileage: 'mileage', miles: 'mileage', odometer: 'mileage', fuel: 'fuel', price: 'price', vin: 'vin', colour: 'colour', color: 'colour', transmission: 'transmission', drivetrain: 'drivetrain', power: 'power', engine: 'engine', doors: 'doors', notes: 'notes'};
export type ImportResult = {vehicles: Vehicle[]; errors: {line: number; message: string}[]; skippedDuplicates: number};
export function importCSV(text: string, existing: Vehicle[]): ImportResult {
  const rows = parseCSV(text); const res: ImportResult = {vehicles: [], errors: [], skippedDuplicates: 0};
  if (rows.length < 2) { res.errors.push({line: 1, message: 'Need a header row and at least one vehicle row.'}); return res; }
  const head = rows[0].map(h => ALIAS[h.trim().toLowerCase()] ?? '');
  for (const need of ['make', 'model', 'year', 'price', 'fuel']) if (!head.includes(need)) { res.errors.push({line: 1, message: `Missing column: ${need}.`}); return res; }
  const seen = new Set(existing.filter(v => v.vin).map(v => v.vin));
  rows.slice(1).forEach((r, i) => {
    const o: any = {}; head.forEach((k, j) => { if (k) o[k] = (r[j] ?? '').trim(); });
    o.price = String(o.price ?? '').replace(/[^0-9.]/g, ''); o.mileage = String(o.mileage ?? '0').replace(/[^0-9.]/g, '') || '0';
    const f = FUELS.find(x => x.toLowerCase() === String(o.fuel ?? '').toLowerCase()); o.fuel = f;
    const err = validateVehicle(o);
    if (Object.keys(err).length) { res.errors.push({line: i + 2, message: Object.values(err).join(' ')}); return; }
    const v = makeVehicle({...o, art: (existing.length + res.vehicles.length) % 5});
    if (v.vin && seen.has(v.vin)) { res.skippedDuplicates++; return; }
    if (v.vin) seen.add(v.vin); res.vehicles.push(v);
  });
  return res;
}

export function filterVehicles(list: Vehicle[], f: Filters): Vehicle[] {
  const q = (f.q ?? '').trim().toLowerCase();
  return list.filter(v =>
    (!f.status || f.status === 'all' || v.status === f.status) && (!f.fuel || f.fuel === 'all' || v.fuel === f.fuel) &&
    (f.minPrice == null || v.price >= f.minPrice) && (f.maxPrice == null || v.price <= f.maxPrice) &&
    (!q || `${title(v)} ${v.year} ${v.vin} ${v.colour}`.toLowerCase().includes(q)));
}
export function paginate<T>(list: T[], page: number, per: number) {
  const pages = Math.max(1, Math.ceil(list.length / per)); const p = Math.min(Math.max(1, page), pages);
  return {items: list.slice((p - 1) * per, p * per), page: p, pages, total: list.length};
}
export const counts = (list: Vehicle[]) => ({all: list.length, waiting: list.filter(v => v.status === 'waiting').length, listed: list.filter(v => v.status === 'listed').length, assigned: list.filter(v => v.status === 'assigned').length});

// A vehicle is listed once it has been published. Assigning needs a team member.
export function setStatus(v: Vehicle, s: Status, assignee = ''): Vehicle {
  if (s === 'assigned' && !assignee) throw new Error('Pick a team member to assign this vehicle to.');
  return {...v, status: s, assignee: s === 'assigned' ? assignee : ''};
}
// Estimate only, from the user's own inputs. Not a finance offer. apr in percent.
export function estimateMonthly(price: number, depositPct: number, months: number, apr: number): number {
  const principal = price * (1 - depositPct / 100); if (principal <= 0 || months <= 0) return 0;
  const r = apr / 100 / 12; if (r === 0) return principal / months;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}
export function totals(list: Vehicle[]) {
  return {views: list.reduce((a, v) => a + v.views, 0), saves: list.reduce((a, v) => a + v.saves, 0), shares: list.reduce((a, v) => a + v.shares, 0)};
}
export function toCSV(list: Vehicle[]): string {
  const cols: (keyof Vehicle)[] = ['make', 'model', 'year', 'mileage', 'fuel', 'transmission', 'drivetrain', 'colour', 'power', 'engine', 'doors', 'vin', 'price', 'status', 'assignee', 'notes'];
  const esc = (s: any) => { const t = String(s ?? ''); return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  return [cols.join(','), ...list.map(v => cols.map(c => esc(v[c])).join(','))].join('\n');
}
export function shareText(v: Vehicle, cur = '£'): string {
  return `${v.year} ${title(v)}, ${miles(v.mileage)}, ${v.fuel}, ${money(v.price, cur)}${v.vin ? `, VIN ${v.vin}` : ''}`;
}

// ---- App data (one record, stored on the device) ----
export type Reminder = {on: boolean; hour: number};
export type Fin = {deposit: number; months: number; apr: number | null};
export type Data = {
  seen: boolean; vehicles: Vehicle[]; team: Member[]; enquiries: Enquiry[]; saved: string[]; currency: string; theme: 'dark' | 'light' | 'system';
  reminder: Reminder; seq: number; name: string; fin: Fin; reservations: Reservation[];
};
export type Res<T> = {ok: true; data: Data; value: T} | {ok: false; error: string};
export const CURRENCIES = ['£', '$', '€', 'EGP '];
export const seed = (): Data => ({seen: false, vehicles: [], team: [], enquiries: [], saved: [], currency: '£', theme: 'dark', reminder: {on: false, hour: 18}, seq: 100, name: '', fin: {deposit: 10, months: 48, apr: null}, reservations: []});
const nid = (d: Data, p: string) => `${p}${d.seq}`;
export const getVehicle = (d: Data, id: string) => d.vehicles.find(v => v.id === id);
export function loadSamples(d: Data): Data {
  const ids = new Set(d.vehicles.map(v => v.id)); const add = require('./samples').SAMPLE_VEHICLES().filter((v: Vehicle) => !ids.has(v.id));
  const team = d.team.length ? d.team : require('./samples').SAMPLE_TEAM;
  return {...d, vehicles: [...d.vehicles, ...add], team};
}
export const clearSamples = (d: Data): Data => ({...d, vehicles: d.vehicles.filter(v => !v.sample), saved: d.saved.filter(id => !id.startsWith('sample-')), enquiries: d.enquiries.filter(e => !e.vehicleId.startsWith('sample-')), reservations: (d.reservations ?? []).filter(r => !r.vehicleId.startsWith('sample-')), team: d.team.filter(m => !m.name.startsWith('Sample member'))});
export function saveVehicle(d: Data, form: Partial<Vehicle>): Res<string> {
  const e = validateVehicle(form); const first = Object.values(e)[0]; if (first) return {ok: false, error: first};
  const dup = form.vin && d.vehicles.some(v => v.vin === form.vin!.trim().toUpperCase() && v.id !== form.id);
  if (dup) return {ok: false, error: 'A vehicle with this VIN is already in stock.'};
  const old = form.id ? getVehicle(d, form.id) : undefined;
  const v = makeVehicle({...old, ...form, id: old?.id ?? nid(d, 'v'), art: old?.art ?? d.vehicles.length % 5});
  const vehicles = old ? d.vehicles.map(x => (x.id === v.id ? v : x)) : [v, ...d.vehicles];
  return {ok: true, data: {...d, seq: d.seq + 1, vehicles}, value: v.id};
}
export function deleteVehicle(d: Data, id: string): Data {
  return {...d, vehicles: d.vehicles.filter(v => v.id !== id), saved: d.saved.filter(x => x !== id), enquiries: d.enquiries.filter(e => e.vehicleId !== id)};
}
export function changeStatus(d: Data, id: string, s: Status, assignee = ''): Res<string> {
  const v = getVehicle(d, id); if (!v) return {ok: false, error: 'Vehicle not found.'};
  if (s === 'assigned' && !d.team.some(m => m.id === assignee)) return {ok: false, error: 'Pick a team member to assign this vehicle to.'};
  if (s === 'listed' && (!v.price || !v.make)) return {ok: false, error: 'Add the missing details before listing.'};
  return {ok: true, data: {...d, vehicles: d.vehicles.map(x => (x.id === id ? setStatus(x, s, assignee) : x))}, value: s};
}
export function bulkStatus(d: Data, ids: string[], s: Status, assignee = ''): Res<number> {
  if (!ids.length) return {ok: false, error: 'Select at least one vehicle.'};
  let cur = d; for (const id of ids) { const r = changeStatus(cur, id, s, assignee); if (!r.ok) return r; cur = r.data; }
  return {ok: true, data: cur, value: ids.length};
}
const bump = (d: Data, id: string, k: 'views' | 'saves' | 'shares', n = 1): Data => ({...d, vehicles: d.vehicles.map(v => (v.id === id ? {...v, [k]: Math.max(0, v[k] + n)} : v))});
export const recordView = (d: Data, id: string) => bump(d, id, 'views');
export const recordShare = (d: Data, id: string) => bump(d, id, 'shares');
export function toggleSave(d: Data, id: string): Data {
  const on = d.saved.includes(id); const n = bump(d, id, 'saves', on ? -1 : 1);
  return {...n, saved: on ? d.saved.filter(x => x !== id) : [...d.saved, id]};
}
export function addEnquiry(d: Data, vehicleId: string, text: string, now: Date): Res<string> {
  const t = text.trim(); if (!t) return {ok: false, error: 'Write a note first.'}; if (t.length > 500) return {ok: false, error: 'Keep notes under 500 characters.'};
  if (!getVehicle(d, vehicleId)) return {ok: false, error: 'Vehicle not found.'};
  return {ok: true, data: {...d, seq: d.seq + 1, enquiries: [...d.enquiries, {id: nid(d, 'q'), vehicleId, text: t, at: now.toISOString()}]}, value: nid(d, 'q')};
}
// Test-mode reservation deposit: 1% of the listed price, whole currency units. No real money moves.
export const depositMinor = (v: Vehicle) => Math.max(1, Math.round(v.price / 100)) * 100;
export function addReservation(d: Data, vehicleId: string, amountMinor: number, ref: string, now: Date): Res<string> {
  const v = getVehicle(d, vehicleId); if (!v) return {ok: false, error: 'Vehicle not found.'};
  if ((d.reservations ?? []).some(r => r.vehicleId === vehicleId)) return {ok: false, error: 'A test reservation already exists for this vehicle.'};
  const id = nid(d, 'r');
  return {ok: true, data: {...d, seq: d.seq + 1, reservations: [...(d.reservations ?? []), {id, vehicleId, amountMinor, ref, at: now.toISOString()}]}, value: id};
}
export function addMember(d: Data, name: string, role: string): Res<string> {
  const n = name.trim(); if (!n) return {ok: false, error: 'Enter a name.'}; if (d.team.some(m => m.name.toLowerCase() === n.toLowerCase())) return {ok: false, error: 'That name is already on the team.'};
  return {ok: true, data: {...d, seq: d.seq + 1, team: [...d.team, {id: nid(d, 'm'), name: n, role: role.trim() || 'Team'}]}, value: nid(d, 'm')};
}
export function removeMember(d: Data, id: string): Data {
  return {...d, team: d.team.filter(m => m.id !== id), vehicles: d.vehicles.map(v => (v.assignee === id ? {...v, status: 'waiting' as Status, assignee: ''} : v))};
}
export function importInto(d: Data, text: string): {data: Data; result: ImportResult} {
  const result = importCSV(text, d.vehicles); return {data: {...d, seq: d.seq + 1, vehicles: [...result.vehicles, ...d.vehicles]}, result};
}
export const resetAll = (d: Data): Data => ({...seed(), seen: true, theme: d.theme});

export function monthlyFor(d: Pick<Data, 'fin'>, price: number): number | null {
  if (d.fin.apr == null) return null; return estimateMonthly(price, d.fin.deposit, d.fin.months, d.fin.apr);
}
export function setFin(d: Data, deposit: number, months: number, aprText: string): Res<string> {
  const t = aprText.trim(); let apr: number | null = null;
  if (t !== '') { apr = Number(t); if (!Number.isFinite(apr) || apr < 0 || apr > 100) return {ok: false, error: 'APR must be a number from 0 to 100, or leave it empty.'}; }
  return {ok: true, data: {...d, fin: {deposit, months, apr}}, value: apr == null ? 'off' : 'on'};
}

/** Normalize a hex colour to #rrggbb lowercase, or null when invalid. Accepts #abc, abc, #aabbcc, aabbcc. */
export function validHex(s: string): string | null {
  const m = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(s.trim());
  if (!m) return null;
  let h = m[1].toLowerCase();
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return '#' + h;
}

/** Stationery form check used by the portal. Returns an error text or ''. */
export const validStat = (x: {name: string; email: string; phone: string}): string => !x.name.trim() ? 'Enter a name for the card.' : x.name.trim().length > 40 ? 'The name is too long (40 characters at most).' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.email.trim()) ? 'Enter an email like name@example.com.' : !/^[+0-9 ()-]{5,20}$/.test(x.phone.trim()) ? 'Phone can only have digits, spaces, + ( ) and -, 5 to 20 characters.' : '';
export const onAccent = (hex: string) => { const h = hex.replace('#', ''); const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); const L = 0.2126 * r + 0.7152 * g + 0.0722 * b; return (L + 0.05) / 0.05 >= 1.05 / (L + 0.05) ? '#080A14' : '#FFFFFF'; };
