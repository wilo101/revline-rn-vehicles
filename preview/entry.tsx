import React from 'react';
import {createRoot} from 'react-dom/client';
import {View} from 'react-native';
import {Shell} from '../App';
import {Provider} from '../src/store';
import {loadSamples, seed, recordView, toggleSave, addEnquiry, changeStatus} from '../src/logic';
const q = new URLSearchParams(location.search);
const NOW = new Date('2026-10-28T09:41:00');
const route = (q.get('r') || 'onboarding').split('|').map(x => { const i = x.indexOf(':'); const n = i < 0 ? x : x.slice(0, i); const p = i < 0 ? '' : x.slice(i + 1); return {n, p: p ? JSON.parse(p) : undefined}; });
const mem: Record<string, string> = {};
const storage = {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
const theme = (q.get('theme') as any) || 'dark';
let d: any = {...seed(), theme};
// Fixture for screenshots only: sample listings plus some counted taps and notes. A real install starts empty.
if (q.get('fx')) {
  d = loadSamples({...d, seen: true});
  for (const [id, n] of [['sample-e-type-series-1', 6], ['sample-defender-90', 3], ['sample-911-carrera-s', 2]] as const) for (let i = 0; i < n; i++) d = recordView(d, id);
  d = toggleSave(d, 'sample-e-type-series-1'); d = toggleSave(d, 'sample-defender-90');
  const e = addEnquiry(d, 'sample-e-type-series-1', 'Ask about the service history and whether the original hardtop is included.', NOW); if (e.ok) d = e.data;
  const e2 = addEnquiry(d, 'sample-e-type-series-1', 'Viewing on Saturday morning?', NOW); if (e2.ok) d = e2.data;
}
if (q.get('empty')) d = {...seed(), seen: true, theme};
if (q.get('waiting')) d = {...loadSamples({...seed(), seen: true, theme}), vehicles: loadSamples({...seed(), seen: true}).vehicles.map(v => ({...v, status: 'waiting' as const}))};
createRoot(document.getElementById('root')!).render(
  <View style={{width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#02040F'}}>
    <Provider clock={() => NOW} storage={storage} initial={d}><Shell initial={route} toast0={q.get('toast') ?? undefined} /></Provider>
  </View>,
);
