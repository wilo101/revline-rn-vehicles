import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import notifee from '@notifee/react-native';
import {Provider, useApp, KEY} from '../src/store';
import {hourLabel, nextAt} from '../src/reminders';
const calls = (notifee as any).__calls as any[];
const mk = () => { const m: Record<string, string> = {}; return {m, s: {getItem: async (k: string) => m[k] ?? null, setItem: async (k: string, v: string) => {m[k] = v;}} as any}; };
const NOW = new Date('2026-11-29T17:00:00');
let api: any; const Probe = () => { api = useApp(); return null; };
async function mount(s: any) { let r!: ReactTestRenderer.ReactTestRenderer; await act(async () => { r = ReactTestRenderer.create(<Provider clock={() => NOW} storage={s} initial={undefined}><Probe /></Provider>); }); return r; }
beforeEach(() => { calls.length = 0; (globalThis as any).__notifPerm = 1; });
describe('reminder times', () => {
  it('picks the next future occurrence and labels hours', () => {
    expect(new Date(nextAt(18, NOW)).getDate()).toBe(29); expect(new Date(nextAt(16, NOW)).getDate()).toBe(30); expect(new Date(nextAt(17, NOW)).getDate()).toBe(30);
    expect(hourLabel(16)).toBe('4:00 PM'); expect(hourLabel(20)).toBe('8:00 PM');
  });
});
describe('daily reminder', () => {
  it('schedules a repeating local notification, stores the choice, and cancels it', async () => {
    const {m, s} = mk(); const r = await mount(s);
    await act(async () => { expect(await api.setReminder(true, 18)).toBeNull(); });
    expect(calls[0][0]).toBe('on'); expect(calls[0][2].repeatFrequency).toBe(1); expect(new Date(calls[0][2].timestamp).getHours()).toBe(18);
    expect(JSON.parse(m[KEY]).reminder).toEqual({on: true, hour: 18}); expect(api.d.reminder.on).toBe(true);
    await act(async () => { expect(await api.setReminder(false, 18)).toBeNull(); });
    expect(calls[calls.length - 1][0]).toBe('off'); expect(JSON.parse(m[KEY]).reminder.on).toBe(false);
    await act(async () => { r.unmount(); });
  });
  it('does not claim a reminder is on when notification permission is denied', async () => {
    (globalThis as any).__notifPerm = 0; const {m, s} = mk(); const r = await mount(s);
    await act(async () => { expect(await api.setReminder(true, 18)).toContain('turned off'); });
    expect(api.d.reminder.on).toBe(false); expect(calls.filter(c => c[0] === 'on')).toHaveLength(0); expect(m[KEY] ? JSON.parse(m[KEY]).reminder.on : false).toBe(false);
    await act(async () => { r.unmount(); });
  });
  it('restores the choice after a restart', async () => {
    const {s} = mk(); let r = await mount(s); await act(async () => { await api.setReminder(true, 20); }); await act(async () => { r.unmount(); });
    r = await mount(s); expect(api.d.reminder).toEqual({on: true, hour: 20}); await act(async () => { r.unmount(); });
  });
});
it('reset cancels a scheduled reminder', async () => {
  const {s} = mk(); const r = await mount(s);
  await act(async () => { await api.setReminder(true, 18); });
  calls.length = 0; await act(async () => { api.reset(); });
  expect(calls.some(c => c[0] === 'off')).toBe(true); expect(api.d.reminder.on).toBe(false);
  await act(async () => { r.unmount(); });
});
