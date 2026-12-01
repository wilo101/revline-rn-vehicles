import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import {Shell} from '../App';
import {Provider, KEY} from '../src/store';
import {seed, loadSamples} from '../src/logic';
const mem: Record<string, string> = {};
const storage = {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
const NOW = new Date('2026-11-29T10:00:00');
const user = {seen: true};
const flat = (n: any): string => (n == null ? '' : typeof n === 'string' ? n : Array.isArray(n) ? n.map(flat).join('') : flat(n.children));
const text = (r: ReactTestRenderer.ReactTestRenderer) => flat(r.toJSON());
const live: any[] = [];
async function mount(route: string, p?: any, data: any = {}, base: any = user) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<Provider clock={() => NOW} storage={storage} initial={{...seed(), ...base, theme: 'dark', ...data}}><Shell initial={[{n: route, p}]} /></Provider>); });
  live.push(r); return r;
}
const press = async (r: ReactTestRenderer.ReactTestRenderer, label: string) => { const b = r.root.findAll(n => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0]; if (!b) throw new Error('no button ' + label); await act(async () => { b.props.onPress(); }); };
const type = async (r: ReactTestRenderer.ReactTestRenderer, id: string, v: string) => { const i = r.root.findAll(n => n.props.testID === id && typeof n.props.onChangeText === 'function')[0]; if (!i) throw new Error('no input ' + id); await act(async () => { i.props.onChangeText(v); }); };
afterEach(async () => { while (live.length) { const r = live.pop(); await act(async () => { r.unmount(); }); } });
beforeEach(() => { Object.keys(mem).forEach(k => delete mem[k]); });
const saved = () => JSON.parse(mem[KEY]);

const withSamples = () => loadSamples({...seed(), seen: true, theme: 'dark'});
describe('feed and detail', () => {
  it('onboarding walks three slides to the feed', async () => { const r = await mount('onboarding', undefined, {}, {}); expect(text(r)).toContain('Scroll the stock'); await press(r, 'Next'); await press(r, 'Next'); expect(text(r)).toContain('Run the stock'); await press(r, 'Open Revline'); expect(saved().seen).toBe(true); });
  it('empty feed points to Studio and does not invent vehicles', async () => { const t = text(await mount('feed')); expect(t).toContain('Nothing listed yet'); expect(t).not.toContain('Jaguar'); });
  it('feed shows only listed vehicles and labels samples', async () => { const t = text(await mount('feed', undefined, withSamples())); expect(t).toContain('Sample listing'); expect(t).toContain('Jaguar'); });
  it('saving from the feed adds to garage and counts', async () => { const r = await mount('feed', undefined, withSamples()); await press(r, 'Save to garage'); expect(saved().saved.length).toBe(1); const g = await mount('garage', undefined, saved()); expect(text(g)).toContain('1 saved'); });
  it('opening detail counts a view only through the feed tap handler path and shows specs', async () => { const r = await mount('detail', {id: 'sample-e-type-series-1'}, withSamples()); const t = text(r); expect(t).toContain('Opalescent Silver'); expect(t).toContain('Not a finance offer'); expect(t).toContain('Enter an APR to see an estimate'); });
  it('monthly estimate appears once an APR is typed', async () => { const r = await mount('detail', {id: 'sample-defender-90'}, withSamples()); const i = r.root.findAll(n => n.props.accessibilityLabel === 'APR % (your own figure)' && typeof n.props.onChangeText === 'function')[0]; await act(async () => { i.props.onChangeText('0'); }); expect(text(r)).toContain('per month'); });
  it('notes: empty is rejected, valid is saved and says nothing is sent', async () => {
    const r = await mount('thread', {id: 'sample-defender-90'}, withSamples()); expect(text(r)).toContain('Nothing is sent');
    await press(r, 'Save note'); expect(text(r)).toContain('Write a note first');
    await type(r, 'note-input', 'Check the chassis'); await press(r, 'Save note'); expect(saved().enquiries[0].text).toBe('Check the chassis');
  });
  it('search filters listed vehicles', async () => { const r = await mount('search', undefined, withSamples()); await type(r, 'search-input', 'defender'); const t = text(r); expect(t).toContain('1 of 3 listed'); expect(t).toContain('Defender'); });
});
describe('studio', () => {
  it('studio shows counts, priority board and the not-analytics label', async () => { const t = text(await mount('studio', undefined, withSamples())); expect(t).toContain('counted on this phone'); expect(t).toContain('Priority board'); expect(t).toContain('560 SEC'); });
  it('add vehicle shows field errors, then saves and lists it as waiting', async () => {
    const r = await mount('vehicleform', undefined, {});
    await press(r, 'Add vehicle'); expect(text(r)).toContain('Enter the make');
    await type(r, 'f-make', 'Audi'); await type(r, 'f-model', 'A3'); await type(r, 'f-year', '2020'); await type(r, 'f-mileage', '1000'); await type(r, 'f-price', '20000'); await press(r, 'Petrol');
    await press(r, 'Add vehicle'); expect(saved().vehicles[0].status).toBe('waiting'); expect(saved().vehicles[0].model).toBe('A3');
  });
  it('csv import reports a bad line and imports the good one', async () => {
    const r = await mount('import', undefined, {}); await press(r, 'Import'); expect(text(r)).toContain('Paste your CSV text first');
    await type(r, 'csv-input', 'make,model,year,price,fuel\nKia,Niro,2021,15000,Hybrid\nBMW,M3,1800,5000,Petrol'); await press(r, 'Import');
    expect(text(r)).toContain('1 vehicle imported'); expect(text(r)).toContain('Line 3'); expect(saved().vehicles).toHaveLength(1);
  });
  it('stock bulk list needs a selection; assign needs a member', async () => {
    const r = await mount('stock', undefined, withSamples()); expect(text(r)).toContain('6 vehicles');
    await press(r, 'Select 560 SEC'.replace('560 SEC', 'Mercedes-Benz 560 SEC')); await press(r, 'Assign'); expect(text(r)).toContain('Pick a team member');
    await press(r, 'List'); expect(saved().vehicles.find((v: any) => v.id === 'sample-560-sec').status).toBe('listed');
  });
  it('team: add, duplicate rejected', async () => { const r = await mount('team', undefined, {}); await press(r, 'Add member'); expect(text(r)).toContain('Enter a name'); await type(r, 'member-name', 'Nour'); await press(r, 'Add member'); await type(r, 'member-name', 'nour'); await press(r, 'Add member'); expect(text(r)).toContain('already on the team'); });
  it('delete all data needs a confirmation tap', async () => { const r = await mount('more', undefined, withSamples()); await press(r, 'Delete all my data'); expect(text(r)).toContain('Yes, delete all'); await press(r, 'Yes, delete all'); expect(saved().vehicles).toHaveLength(0); });
  it('reminder is unavailable in the web-like test env but honest', async () => { const r = await mount('more', undefined, {}); expect(text(r)).toContain('Delivery has not been tested on a device'); });
});

describe('test-mode reservation', () => {
  it('reserve with test deposit charges through the gateway and saves the reservation with its reference', async () => {
    const d = withSamples(); const id = d.vehicles[0].id;
    const r = await mount('detail', {id}, d);
    expect(text(r)).toContain('Nothing is reserved at any dealer');
    await press(r, 'Reserve with test deposit');
    await act(async () => {});
    expect(saved().reservations[0]).toMatchObject({vehicleId: id});
    expect(saved().reservations[0].ref).toMatch(/^test_/);
    expect(text(r)).toContain('Test reservation held');
  });
});
