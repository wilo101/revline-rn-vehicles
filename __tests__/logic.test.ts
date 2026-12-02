import {parseCSV, importCSV, validateVehicle, filterVehicles, paginate, counts, setStatus, estimateMonthly, makeVehicle, toCSV, totals, shareText, validHex} from '../src/logic';
import {SAMPLE_VEHICLES} from '../src/samples';
const ok = {make: 'Audi', model: 'A3', year: 2020, mileage: 1000, fuel: 'Petrol' as const, price: 20000};
test('validate catches bad input and accepts good', () => {
  expect(Object.keys(validateVehicle({}))).toEqual(expect.arrayContaining(['make', 'model', 'year', 'price', 'fuel']));
  expect(validateVehicle(ok)).toEqual({});
  expect(validateVehicle({...ok, year: 1850}).year).toBeTruthy();
  expect(validateVehicle({...ok, vin: 'ABC'}).vin).toBeTruthy();
  expect(validateVehicle({...ok, vin: 'WP0ZZZ99ZPS654321'}).vin).toBeUndefined();
  expect(validateVehicle({...ok, mileage: -1}).mileage).toBeTruthy();
});
test('csv parser handles quotes, commas and CRLF', () => {
  expect(parseCSV('a,b\r\n"x, y","he said ""hi"""\r\n')).toEqual([['a', 'b'], ['x, y', 'he said "hi"']]);
  expect(parseCSV('a\n\n\nb')).toEqual([['a'], ['b']]);
});
test('import reports line errors, aliases and duplicate VINs', () => {
  const t = 'Brand,Model,Year,Odometer,Fuel,Price,VIN\nAudi,A3,2020,"1,000",petrol,"£20,000",\nBMW,M3,1800,5,Petrol,5000,\nFord,Focus,2019,9000,Diesel,9000,WP0ZZZ99ZPS654321\nFord,Fiesta,2019,9000,Diesel,8000,WP0ZZZ99ZPS654321';
  const r = importCSV(t, []);
  expect(r.vehicles.map(v => v.model)).toEqual(['A3', 'Focus']);
  expect(r.vehicles[0].mileage).toBe(1000); expect(r.vehicles[0].price).toBe(20000);
  expect(r.errors).toHaveLength(1); expect(r.errors[0].line).toBe(3);
  expect(r.skippedDuplicates).toBe(1);
  expect(importCSV('Make,Model\nA,B', []).errors[0].message).toMatch(/Missing column/);
  expect(importCSV('x', []).errors).toHaveLength(1);
});
test('import skips VINs already in stock', () => {
  const have = SAMPLE_VEHICLES();
  expect(importCSV('make,model,year,price,vin,fuel\nP,Q,2024,1,WP0ZZZ99ZPS654321,Petrol', have).skippedDuplicates).toBe(1);
});
test('filter, paginate, counts', () => {
  const l = SAMPLE_VEHICLES();
  expect(filterVehicles(l, {status: 'listed'})).toHaveLength(3);
  expect(filterVehicles(l, {fuel: 'Diesel'})).toHaveLength(1);
  expect(filterVehicles(l, {q: 'porsche', maxPrice: 130000}).map(v => v.model)).toEqual(['718 Cayman S', '911 Carrera S']);
  expect(filterVehicles(l, {minPrice: 100000})).toHaveLength(2);
  const p = paginate(l, 9, 4); expect(p.page).toBe(2); expect(p.items).toHaveLength(2); expect(paginate([], 1, 5).pages).toBe(1);
  expect(counts(l)).toEqual({all: 6, waiting: 2, listed: 3, assigned: 1});
});
test('assign needs a member, other states clear it', () => {
  const v = makeVehicle({...ok});
  expect(() => setStatus(v, 'assigned')).toThrow();
  expect(setStatus(v, 'assigned', 'm1').assignee).toBe('m1');
  expect(setStatus(setStatus(v, 'assigned', 'm1'), 'listed').assignee).toBe('');
});
test('monthly estimate', () => {
  expect(estimateMonthly(12000, 0, 12, 0)).toBe(1000);
  expect(estimateMonthly(10000, 10, 36, 6.9)).toBeCloseTo(277.4, 0);
  expect(estimateMonthly(10000, 100, 36, 5)).toBe(0);
});
test('csv export round-trips', () => {
  const l = SAMPLE_VEHICLES().map(v => ({...v, notes: 'a, "b"'}));
  const back = importCSV(toCSV(l), []);
  expect(back.errors).toEqual([]); expect(back.vehicles).toHaveLength(6); expect(back.vehicles[0].notes).toBe('a, "b"');
});
test('totals and share text', () => {
  const l = SAMPLE_VEHICLES(); l[0].views = 3; l[1].views = 4; l[0].saves = 1;
  expect(totals(l)).toEqual({views: 7, saves: 1, shares: 0});
  expect(shareText(l[3])).toContain('VIN WP0ZZZ99ZPS654321');
});
import {seed, loadSamples, clearSamples, saveVehicle, deleteVehicle, changeStatus, bulkStatus, toggleSave, addEnquiry, addMember, removeMember, importInto, recordView} from '../src/logic';
const NOW = new Date('2026-10-28T09:00:00Z');
test('data: samples load once and clear; user vehicles stay', () => {
  let d = loadSamples(seed()); d = loadSamples(d); expect(d.vehicles).toHaveLength(6); expect(d.team).toHaveLength(2);
  const r = saveVehicle(d, ok); expect(r.ok).toBe(true); if (r.ok) d = r.data;
  d = clearSamples(d); expect(d.vehicles).toHaveLength(1); expect(d.team).toHaveLength(0);
});
test('data: save, edit, duplicate VIN, delete', () => {
  let d = seed(); const a = saveVehicle(d, {...ok, vin: 'WP0ZZZ99ZPS654321'}); if (!a.ok) throw 0; d = a.data;
  expect(saveVehicle(d, {...ok, vin: 'WP0ZZZ99ZPS654321'}).ok).toBe(false);
  const e = saveVehicle(d, {id: a.value, price: 1}); expect(e.ok).toBe(false);
  const e2 = saveVehicle(d, {...d.vehicles[0], price: 21000}); expect(e2.ok).toBe(true); if (e2.ok) { expect(e2.data.vehicles).toHaveLength(1); expect(e2.data.vehicles[0].price).toBe(21000); d = e2.data; }
  expect(deleteVehicle(d, a.value).vehicles).toHaveLength(0);
});
test('data: status rules, bulk, save toggle counts, notes', () => {
  let d = loadSamples(seed()); const id = 'sample-911-carrera-4-gts';
  expect(changeStatus(d, id, 'assigned', 'nope').ok).toBe(false);
  const r = changeStatus(d, id, 'assigned', 'm1'); expect(r.ok).toBe(true); if (r.ok) d = r.data; expect(counts(d.vehicles).assigned).toBe(2);
  expect(bulkStatus(d, [], 'listed').ok).toBe(false);
  const b = bulkStatus(d, ['sample-560-sec', id], 'listed'); expect(b.ok).toBe(true); if (b.ok) { d = b.data; expect(counts(d.vehicles).listed).toBe(5); expect(getV(d, id).assignee).toBe(''); }
  d = toggleSave(d, id); expect(d.saved).toEqual([id]); expect(getV(d, id).saves).toBe(1); d = toggleSave(d, id); expect(getV(d, id).saves).toBe(0);
  d = recordView(d, id); expect(getV(d, id).views).toBe(1);
  expect(addEnquiry(d, id, '  ', NOW).ok).toBe(false); expect(addEnquiry(d, 'zzz', 'hi', NOW).ok).toBe(false);
  const q = addEnquiry(d, id, ' Call back Saturday ', NOW); expect(q.ok).toBe(true); if (q.ok) { expect(q.data.enquiries[0].text).toBe('Call back Saturday'); }
});
const getV = (d: any, id: string) => d.vehicles.find((v: any) => v.id === id);
test('data: team and import', () => {
  let d = loadSamples(seed()); expect(addMember(d, 'sample member a', '').ok).toBe(false); expect(addMember(d, ' ', '').ok).toBe(false);
  const m = addMember(d, 'Nour', 'Sales'); if (!m.ok) throw 0; d = m.data;
  const a = changeStatus(d, 'sample-560-sec', 'assigned', m.value); if (!a.ok) throw 0; d = a.data;
  d = removeMember(d, m.value); expect(getV(d, 'sample-560-sec').status).toBe('waiting');
  const i = importInto(d, 'make,model,year,price,fuel\nKia,Niro,2021,15000,Hybrid'); expect(i.data.vehicles[0].model).toBe('Niro'); expect(i.result.errors).toEqual([]);
});

import {monthlyFor, setFin} from '../src/logic';
test('finance settings: off until APR given, validated', () => {
  const d = seed(); expect(monthlyFor(d, 10000)).toBeNull();
  expect(setFin(d, 10, 48, '150').ok).toBe(false); expect(setFin(d, 10, 48, 'abc').ok).toBe(false);
  const r = setFin(d, 20, 24, '0'); if (!r.ok) throw 0; expect(monthlyFor(r.data, 12000)).toBe(400);
  const off = setFin(r.data, 20, 24, ''); if (!off.ok) throw 0; expect(monthlyFor(off.data, 12000)).toBeNull();
});
test('import requires a fuel column rather than guessing fuel', () => {
  expect(importCSV('make,model,year,price\nA,B,2020,1', []).errors[0].message).toMatch(/Missing column: fuel/);
});

describe('validHex', () => {
  it('accepts 6-digit hex with or without #', () => { expect(validHex('#2A55F5')).toBe('#2a55f5'); expect(validHex('2a55f5')).toBe('#2a55f5'); });
  it('expands 3-digit hex', () => { expect(validHex('#abc')).toBe('#aabbcc'); expect(validHex('ABC')).toBe('#aabbcc'); });
  it('rejects bad input', () => { expect(validHex('red')).toBeNull(); expect(validHex('#12345')).toBeNull(); expect(validHex('')).toBeNull(); expect(validHex('#gggggg')).toBeNull(); expect(validHex('#1234567')).toBeNull(); });
});
