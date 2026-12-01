import React, {useState} from 'react';
import {Share, View} from 'react-native';
import {CURRENCIES, FUELS, Fuel, STATUSES, Status, Vehicle, bulkStatus, changeStatus, clearSamples, counts, deleteVehicle, filterVehicles, getVehicle, importInto, loadSamples, miles, money, paginate, removeMember, addMember, resetAll, saveVehicle, title, toCSV, totals, setFin} from './logic';
import {useApp} from './store';
import {hourLabel, HOURS} from './reminders';
import {C, F} from './theme';
import {Btn, Card, Chip, Field, H, Ic, Msg, Note, Stat, StatusPill, row, T, Tap} from './ui';
import {Empty, Nav, Page, VRow} from './screens';
const Gap = ({h = 12}: {h?: number}) => <View style={{height: h}} />;
const Sec = ({children}: {children: string}) => <><Gap h={16} /><H size={24}>{children}</H><Gap h={6} /></>;

export function Studio({go, back, say}: Nav) {
  const {d} = useApp(); const c = counts(d.vehicles); const t = totals(d.vehicles); const wait = d.vehicles.filter(v => v.status === 'waiting');
  const last = d.enquiries.slice(-3).reverse();
  return (
    <Page nav={{go, back, say}} title="Studio" tab right={<Tap onPress={() => go('more')} accessibilityRole="button" accessibilityLabel="Settings"><Ic n="gear" s={22} /></Tap>}>
      <Card style={{alignItems: 'center', paddingVertical: 20}}>
        <T style={{color: C.grey}}>Listing views counted on this phone</T><H size={64}>{t.views.toLocaleString('en-GB')}</H>
        <View style={{...row, alignSelf: 'stretch', marginTop: 8}}><Stat k="Garage saves" v={t.saves} /><Stat k="Shares" v={t.shares} /><Stat k="Notes" v={d.enquiries.length} /></View>
      </Card>
      <Gap h={10} /><View style={{...row, gap: 8}}><Btn label="Add vehicle" style={{flex: 1}} onPress={() => go('vehicleform')} /><Btn kind="line" label="Import CSV" style={{flex: 1}} onPress={() => go('import')} /></View>
      <Sec>Priority board</Sec>
      {wait.length ? wait.slice(0, 4).map(v => <VRow key={v.id} v={v} go={go} cur={d.currency} />) : <Note text={d.vehicles.length ? 'No vehicles are waiting. Everything is listed or assigned.' : 'No vehicles yet. Add one or import a CSV stock file.'} />}
      <Sec>Stock</Sec>
      <View style={{...row, gap: 8}}>{[['All', c.all], ['Waiting', c.waiting], ['Listed', c.listed], ['Assigned', c.assigned]].map(([k, n]) => <Card key={k as string} style={{flex: 1, padding: 10, alignItems: 'center'}}><H size={26}>{String(n)}</H><T style={{fontSize: 11, color: C.grey}}>{k as string}</T></Card>)}</View>
      <Gap h={8} /><View style={{...row, gap: 8, flexWrap: 'wrap'}}><Btn kind="line" label="All vehicles" style={{flex: 1}} onPress={() => go('stock')} /><Btn kind="line" label="Performance" style={{flex: 1}} onPress={() => go('performance')} /><Btn kind="line" label="Team" style={{flex: 1}} onPress={() => go('team')} /></View>
      <Sec>Recent notes</Sec>
      {last.length ? last.map(e => { const v = getVehicle(d, e.vehicleId); return <Card key={e.id} style={{marginBottom: 8}} onPress={() => go('thread', {id: e.vehicleId})} label="Open notes"><T style={{fontFamily: F.semi}}>{v ? title(v) : 'Vehicle'}</T><T style={{color: C.grey}} numberOfLines={2}>{e.text}</T></Card>; }) : <Note text="No notes yet. Notes you write on a vehicle appear here." />}
    </Page>
  );
}

const PER = 5;
export function Stock({go, back, say}: Nav) {
  const {d, res} = useApp(); const [st, setSt] = useState<Status | 'all'>('all'); const [fuel, setFuel] = useState<Fuel | 'all'>('all'); const [q, setQ] = useState(''); const [pg, setPg] = useState(1);
  const [sel, setSel] = useState<string[]>([]); const [who, setWho] = useState(''); const [err, setErr] = useState('');
  const list = filterVehicles(d.vehicles, {status: st, fuel, q}); const pgd = paginate(list, pg, PER); const c = counts(d.vehicles);
  const tog = (id: string) => setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  const act = (s: Status) => { const r = res(x => bulkStatus(x, sel, s, who)); if (r.ok) { say(`${r.value} vehicle${r.value > 1 ? 's' : ''} ${s}`); setSel([]); setErr(''); } else setErr(r.error); };
  return (
    <Page nav={{go, back, say}} back title="All vehicles" right={<Tap onPress={() => go('vehicleform')} accessibilityRole="button" accessibilityLabel="Add vehicle"><Ic n="plus" s={24} /></Tap>}>
      <Field label="Search stock" value={q} onChange={x => { setQ(x); setPg(1); }} placeholder="Make, model, VIN" />
      <View style={{...row, gap: 8, flexWrap: 'wrap', marginBottom: 8}}>{(['all', ...STATUSES] as const).map(s => <Chip key={s} label={`${s === 'all' ? 'All' : s[0].toUpperCase() + s.slice(1)} ${c[s]}`} on={st === s} onPress={() => { setSt(s); setPg(1); }} />)}</View>
      <View style={{...row, gap: 8, flexWrap: 'wrap', marginBottom: 8}}>{(['all', ...FUELS] as const).map(f => <Chip key={f} label={f === 'all' ? 'All fuels' : f} on={fuel === f} onPress={() => { setFuel(f); setPg(1); }} />)}</View>
      {sel.length ? (
        <Card style={{marginBottom: 10}}>
          <T style={{fontFamily: F.semi}}>{sel.length} selected</T><Gap h={6} />
          <View style={{...row, gap: 8, flexWrap: 'wrap'}}>{d.team.map(m => <Chip key={m.id} label={m.name} on={who === m.id} onPress={() => setWho(m.id)} />)}</View>{d.team.length ? <Gap h={6} /> : <T style={{color: C.grey, fontSize: 12}}>Add team members to assign vehicles.</T>}
          <View style={{...row, gap: 8}}><Btn label="List" style={{flex: 1}} onPress={() => act('listed')} /><Btn kind="line" label="Assign" style={{flex: 1}} onPress={() => act('assigned')} /><Btn kind="line" label="Waiting" style={{flex: 1}} onPress={() => act('waiting')} /></View>
          {err ? <><Gap h={6} /><Msg text={err} /></> : null}
        </Card>
      ) : null}
      <T style={{color: C.grey, fontSize: 12, marginBottom: 8}}>{pgd.total} vehicles · page {pgd.page} of {pgd.pages}</T>
      {pgd.items.length ? pgd.items.map(v => (
        <View key={v.id} style={{...row, alignItems: 'stretch', gap: 8}}>
          <Tap onPress={() => tog(v.id)} accessibilityRole="checkbox" accessibilityLabel={`Select ${title(v)}`} accessibilityState={{checked: sel.includes(v.id)}} style={{width: 36, alignItems: 'center', justifyContent: 'center'}}><View style={{width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: sel.includes(v.id) ? C.blue : C.grey, backgroundColor: sel.includes(v.id) ? C.blue : 'transparent', alignItems: 'center', justifyContent: 'center'}}>{sel.includes(v.id) ? <Ic n="check" c="w" s={14} /> : null}</View></Tap>
          <View style={{flex: 1}}><VRow v={v} go={go} cur={d.currency} /></View>
        </View>
      )) : <Empty head="No vehicles" text="Nothing matches. Clear a filter, add a vehicle or import a CSV." action="Add vehicle" onPress={() => go('vehicleform')} />}
      {pgd.pages > 1 ? <View style={{...row, gap: 8, justifyContent: 'center'}}><Btn kind="line" label="Previous" style={{width: 120}} disabled={pgd.page <= 1} onPress={() => setPg(pgd.page - 1)} /><Btn kind="line" label="Next" style={{width: 120}} disabled={pgd.page >= pgd.pages} onPress={() => setPg(pgd.page + 1)} /></View> : null}
    </Page>
  );
}

const blank = {make: '', model: '', year: '', mileage: '', fuel: '' as Fuel | '', price: '', transmission: '', drivetrain: '', colour: '', power: '', engine: '', doors: '', vin: '', notes: ''};
export function VehicleForm({go, back, say, p}: Nav & {p?: {id?: string}}) {
  const {d, res, set} = useApp(); const old = p?.id ? getVehicle(d, p.id) : undefined;
  const [f, setF] = useState<typeof blank>(old ? {...blank, ...Object.fromEntries(Object.entries(old).map(([k, v]) => [k, String(v ?? '')]))} as any : blank);
  const [errs, setErrs] = useState<Record<string, string>>({}); const [conf, setConf] = useState(false); const [top, setTop] = useState('');
  const u = (k: keyof typeof blank) => (s: string) => { setF({...f, [k]: s}); setErrs({...errs, [k]: ''}); };
  const save = () => {
    const form: Partial<Vehicle> = {...(f as any), id: old?.id, year: Number(f.year), mileage: Number(f.mileage.replace(/,/g, '') || 0), price: Number(f.price.replace(/[^0-9.]/g, '')), doors: Number(f.doors) || 0, fuel: (f.fuel || undefined) as Fuel};
    const {validateVehicle} = require('./logic'); const e = validateVehicle(form); setErrs(e);
    const r = res(x => saveVehicle(x, form)); if (r.ok) { say(old ? 'Vehicle updated' : 'Vehicle added'); back(); } else setTop(Object.keys(e).length ? 'Fix the highlighted fields.' : r.error);
  };
  return (
    <Page nav={{go, back, say}} back title={old ? 'Edit vehicle' : 'Add vehicle'}>
      {top ? <><Msg text={top} /><Gap h={10} /></> : null}
      <Field label="Make" value={f.make} onChange={u('make')} error={errs.make} testID="f-make" />
      <Field label="Model" value={f.model} onChange={u('model')} error={errs.model} testID="f-model" />
      <View style={{...row, gap: 10}}><View style={{flex: 1}}><Field label="Year" value={f.year} onChange={u('year')} error={errs.year} keyboard="numeric" max={4} testID="f-year" /></View><View style={{flex: 1}}><Field label="Mileage" value={f.mileage} onChange={u('mileage')} error={errs.mileage} keyboard="numeric" testID="f-mileage" /></View></View>
      <T style={{fontFamily: F.semi, fontSize: 12, color: C.grey, marginBottom: 4}}>Fuel</T>
      <View style={{...row, gap: 8, flexWrap: 'wrap'}}>{FUELS.map(x => <Chip key={x} label={x} on={f.fuel === x} onPress={() => u('fuel')(x)} />)}</View>{errs.fuel ? <T style={{fontSize: 12, color: C.red, fontFamily: F.semi}}>{errs.fuel}</T> : null}<Gap h={12} />
      <Field label={`Price (${d.currency.trim()})`} value={f.price} onChange={u('price')} error={errs.price} keyboard="numeric" testID="f-price" />
      <Field label="Transmission" value={f.transmission} onChange={u('transmission')} /><Field label="Drivetrain" value={f.drivetrain} onChange={u('drivetrain')} /><Field label="Exterior colour" value={f.colour} onChange={u('colour')} />
      <View style={{...row, gap: 10}}><View style={{flex: 1}}><Field label="Power" value={f.power} onChange={u('power')} /></View><View style={{flex: 1}}><Field label="Engine" value={f.engine} onChange={u('engine')} /></View></View>
      <Field label="Doors" value={f.doors} onChange={u('doors')} keyboard="numeric" max={1} /><Field label="VIN (optional, 17 characters)" value={f.vin} onChange={u('vin')} error={errs.vin} caps max={17} />
      <Field label="Notes" value={f.notes} onChange={u('notes')} multiline max={500} />
      <Btn label={old ? 'Save changes' : 'Add vehicle'} onPress={save} />
      {old ? <><Gap h={8} />{conf ? <View style={{...row, gap: 8}}><Btn kind="red" label="Yes, delete" style={{flex: 1}} onPress={() => { set(x => deleteVehicle(x, old.id)); say('Vehicle deleted'); go('stock'); }} /><Btn kind="line" label="Keep" style={{flex: 1}} onPress={() => setConf(false)} /></View> : <Btn kind="red" label="Delete vehicle" onPress={() => setConf(true)} />}</> : null}
    </Page>
  );
}

const EXAMPLE = 'make,model,year,mileage,fuel,price,vin\nKia,Niro,2021,18000,Hybrid,15500,\nFord,Mustang,1969,61000,Petrol,54000,';
export function Import({go, back, say}: Nav) {
  const {set, d} = useApp(); const [t, setT] = useState(''); const [out, setOut] = useState<null | {added: number; errors: {line: number; message: string}[]; dup: number}>(null);
  const run = () => { if (!t.trim()) { setOut({added: 0, errors: [{line: 0, message: 'Paste your CSV text first.'}], dup: 0}); return; } const r = importInto(d, t); if (r.result.vehicles.length) set(x => importInto(x, t).data); setOut({added: r.result.vehicles.length, errors: r.result.errors, dup: r.result.skippedDuplicates}); if (r.result.vehicles.length) say(`${r.result.vehicles.length} imported`); };
  return (
    <Page nav={{go, back, say}} back title="Import stock">
      <Note text="Paste CSV text with a header row. Required columns: make, model, year, price, fuel (Petrol, Diesel, Electric or Hybrid). Optional: mileage, vin, colour, transmission, drivetrain, power, engine, doors, notes. Vehicles go in as Waiting." />
      <Gap h={10} /><Field label="CSV text" value={t} onChange={x => { setT(x); setOut(null); }} multiline testID="csv-input" placeholder={EXAMPLE} />
      <View style={{...row, gap: 8}}><Btn label="Import" style={{flex: 1}} onPress={run} /><Btn kind="line" label="Use example" style={{flex: 1}} onPress={() => { setT(EXAMPLE); setOut(null); }} /></View>
      {out ? <><Gap h={10} />{out.added ? <Msg ok text={`${out.added} vehicle${out.added > 1 ? 's' : ''} imported as Waiting.${out.dup ? ` ${out.dup} skipped (VIN already in stock).` : ''}`} /> : null}{out.errors.map((e, i) => <View key={i} style={{marginTop: 6}}><Msg text={e.line ? `Line ${e.line}: ${e.message}` : e.message} /></View>)}</> : null}
      <Gap h={10} /><T style={{fontSize: 12, color: C.grey}}>Stock feeds from Google Sheets, dealer systems or file uploads need an account and a connection service. They are not part of Revline. Paste the CSV text instead.</T>
    </Page>
  );
}

export function Performance({go, back, say}: Nav) {
  const {d} = useApp(); const t = totals(d.vehicles); const top = [...d.vehicles].sort((a, b) => b.views - a.views).slice(0, 5); const c = counts(d.vehicles);
  const max = Math.max(1, ...top.map(v => v.views));
  return (
    <Page nav={{go, back, say}} back title="Performance">
      <Note text="Counts come from taps on this phone only: opening a listing, saving and sharing. They are not audience analytics." />
      <Gap h={10} /><Card><View style={row}><Stat k="Views" v={t.views} /><Stat k="Saves" v={t.saves} /><Stat k="Shares" v={t.shares} /></View></Card>
      <Sec>Most viewed</Sec>
      {top.length && t.views ? top.map(v => <View key={v.id} style={{marginBottom: 10}}><View style={{...row, justifyContent: 'space-between'}}><T style={{fontFamily: F.semi}}>{title(v)}</T><T>{v.views}</T></View><View style={{height: 8, borderRadius: 4, backgroundColor: C.card2, marginTop: 4}}><View style={{height: 8, borderRadius: 4, width: `${(v.views / max) * 100}%`, backgroundColor: C.blue}} /></View></View>) : <Note text="No views yet. Open a vehicle from the feed and it counts here." />}
      <Sec>Pipeline</Sec><Card><View style={row}><Stat k="Waiting" v={c.waiting} /><Stat k="Listed" v={c.listed} /><Stat k="Assigned" v={c.assigned} /></View></Card>
    </Page>
  );
}

export function Team({go, back, say}: Nav) {
  const {d, res, set} = useApp(); const [n, setN] = useState(''); const [r, setR] = useState(''); const [err, setErr] = useState('');
  return (
    <Page nav={{go, back, say}} back title="Team">
      <Note text="Team members are names on this phone, used to assign vehicles. They are not accounts and nobody is invited." />
      <Gap h={10} />
      {d.team.length ? d.team.map(m => <Card key={m.id} style={{marginBottom: 8}}><View style={row}><View style={{flex: 1}}><T style={{fontFamily: F.semi}}>{m.name}</T><T style={{fontSize: 12, color: C.grey}}>{m.role} · {d.vehicles.filter(v => v.assignee === m.id).length} assigned</T></View><Tap onPress={() => { set(x => removeMember(x, m.id)); say('Removed. Their vehicles are waiting again.'); }} accessibilityRole="button" accessibilityLabel={`Remove ${m.name}`}><Ic n="trash" s={20} /></Tap></View></Card>) : <Empty head="No team yet" text="Add a name to assign vehicles." />}
      <Sec>Add member</Sec><Field label="Name" value={n} onChange={x => { setN(x); setErr(''); }} error={err} testID="member-name" /><Field label="Role (optional)" value={r} onChange={setR} />
      <Btn label="Add member" onPress={() => { const x = res(s => addMember(s, n, r)); if (x.ok) { setN(''); setR(''); say('Member added'); } else setErr(x.error); }} />
    </Page>
  );
}

export function More({go, back, say}: Nav) {
  const {d, set, setReminder, reset} = useApp(); const [conf, setConf] = useState(false); const [msg, setMsg] = useState(''); const [apr, setApr] = useState(d.fin.apr == null ? '' : String(d.fin.apr)); const [fe, setFe] = useState('');
  const hasSamples = d.vehicles.some(v => v.sample);
  return (
    <Page nav={{go, back, say}} title="More" tab>
      <H size={24}>Appearance</H><Gap h={6} /><View style={{...row, gap: 8}}>{(['dark', 'light', 'system'] as const).map(t => <Chip key={t} label={t === 'system' ? 'Match phone' : t[0].toUpperCase() + t.slice(1)} on={d.theme === t} onPress={() => set(x => ({...x, theme: t}))} />)}</View>
      <Sec>Currency</Sec><View style={{...row, gap: 8}}>{CURRENCIES.map(c => <Chip key={c} label={c.trim()} on={d.currency === c} onPress={() => set(x => ({...x, currency: c}))} />)}</View>
      <Sec>Monthly estimate defaults</Sec>
      <Field label="APR % (empty turns estimates off)" value={apr} onChange={x => { setApr(x); setFe(''); }} keyboard="decimal-pad" error={fe} />
      <Btn kind="line" label="Save estimate defaults" onPress={() => { const r = (require('./logic') as any).setFin(d, d.fin.deposit, d.fin.months, apr); if (r.ok) { set(() => r.data); say('Saved'); } else setFe(r.error); }} />
      <Sec>Stock reminder</Sec>
      <T style={{color: C.grey, fontSize: 12}}>A daily reminder from this phone to deal with waiting vehicles. Delivery has not been tested on a device.</T><Gap h={6} />
      <View style={{...row, gap: 8}}><Chip label="Off" on={!d.reminder.on} onPress={async () => { const e = await setReminder(false, d.reminder.hour); setMsg(e ?? ''); }} />{HOURS.map(h => <Chip key={h} label={hourLabel(h)} on={d.reminder.on && d.reminder.hour === h} onPress={async () => { const e = await setReminder(true, h); setMsg(e ?? ''); }} />)}</View>
      {msg ? <><Gap h={6} /><Msg text={msg} /></> : null}
      <Sec>Stock data</Sec>
      <Btn kind="line" label="Share stock as CSV text" onPress={async () => { try { await Share.share({message: toCSV(d.vehicles)}); } catch { say('Sharing is not available here'); } }} disabled={!d.vehicles.length} /><Gap h={8} />
      {hasSamples ? <Btn kind="line" label="Remove sample listings" onPress={() => { set(clearSamples); say('Samples removed'); }} /> : <Btn kind="line" label="Load sample listings" onPress={() => { set(loadSamples); say('Samples loaded'); }} />}
      <Sec>Your data</Sec>
      <Note text="Everything is stored on this phone. Revline has no accounts, no server and no analytics." /><Gap h={8} />
      {conf ? <View style={{...row, gap: 8}}><Btn kind="red" label="Yes, delete all" style={{flex: 1}} onPress={() => { reset(); setConf(false); go('feed'); }} /><Btn kind="line" label="Keep" style={{flex: 1}} onPress={() => setConf(false)} /></View> : <Btn kind="red" label="Delete all my data" onPress={() => setConf(true)} />}
      <Gap h={8} /><Btn kind="line" label="About Revline" onPress={() => go('about')} />
    </Page>
  );
}

export function About({go, back, say}: Nav) {
  return (
    <Page nav={{go, back, say}} back title="About">
      <H size={40}>Revline</H><T style={{color: C.grey}}>Version 1.0</T><Gap h={10} />
      <T>Revline keeps a dealer's stock and a buyer's shortlist in one app: a feed of vehicles, a garage of saved ones, notes per vehicle and a Studio to list, import and assign stock.</T><Gap h={10} />
      <Note text="Visual direction inspired by the Behance project 'Vopple Streamlines Automotive Video Platform'. Built independently by Abdelrahman Walaa. Fonts: Bebas Neue and Inter (SIL Open Font License). Vehicle art is drawn for this app." />
      <Gap h={10} /><Note text="Not part of Revline: video capture and hosting, buyer and dealer messaging, accounts, public storefronts, finance applications." />
    </Page>
  );
}
