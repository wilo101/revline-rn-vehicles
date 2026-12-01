import React, {useState} from 'react';
import {Dimensions, FlatList, ScrollView, Share, View} from 'react-native';
import {Enquiry, FUELS, Fuel, Vehicle, estimateMonthly, filterVehicles, getVehicle, miles, money, monthlyFor, shareText, title, addEnquiry, addReservation, depositMinor, recordShare, recordView, toggleSave} from './logic';
import {useApp} from './store';
import {C, F} from './theme';
import {Art, Btn, Card, Chip, Circle, Field, H, Ic, Msg, Note, StatusPill, row, T, Tap} from './ui';

export type Nav = {go: (n: string, p?: any) => void; back: () => void; say: (m: string) => void};
export const Page = ({children, title: ti, back, right, tab, nav, scroll = true}: {children: React.ReactNode; title?: string; back?: boolean; right?: React.ReactNode; tab?: boolean; nav: Nav; scroll?: boolean}) => (
  <View style={{flex: 1}}>
    <View style={{...row, justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8, minHeight: 60}}>
      <View style={{minWidth: 44}}>{back ? <Circle label="Back" onPress={nav.back}><Ic n="back" s={18} /></Circle> : null}</View>
      <H size={24} style={{textAlign: 'center', flex: 1}}>{ti ?? ''}</H>
      <View style={{minWidth: 44, alignItems: 'flex-end'}}>{right}</View>
    </View>
    {scroll ? <ScrollView contentContainerStyle={{paddingHorizontal: 20, paddingBottom: tab ? 120 : 40}} keyboardShouldPersistTaps="handled">{children}</ScrollView> : children}
  </View>
);
const Gap = ({h = 12}: {h?: number}) => <View style={{height: h}} />;
const Spec = ({v}: {v: Vehicle}) => (
  <View style={{...row, gap: 14, flexWrap: 'wrap'}}>
    <T style={{fontSize: 12, color: C.grey}}>{v.year}</T><T style={{fontSize: 12, color: C.grey}}>{miles(v.mileage)}</T><T style={{fontSize: 12, color: C.grey}}>{v.fuel}</T>
  </View>
);
export const Empty = ({head, text, action, onPress}: {head: string; text: string; action?: string; onPress?: () => void}) => (
  <View style={{alignItems: 'center', paddingVertical: 48, paddingHorizontal: 12}}>
    <Ic n="car" s={44} c="g" /><Gap h={12} /><H size={26} style={{textAlign: 'center'}}>{head}</H><Gap h={6} /><T style={{color: C.grey, textAlign: 'center'}}>{text}</T>
    {action ? <><Gap h={16} /><Btn label={action} onPress={onPress} style={{alignSelf: 'stretch'}} /></> : null}
  </View>
);

const SLIDES = [
  {h: 'Scroll the stock', t: 'Every listed vehicle is one full screen: title, year, mileage, fuel and price.'},
  {h: 'Save the ones you like', t: 'Saved vehicles go to your garage. Add notes to remember what to ask.'},
  {h: 'Run the stock', t: 'Studio lists your vehicles, imports a CSV stock file and tracks what is waiting, listed or assigned.'},
];
export function Onboarding({go}: Nav) {
  const {set} = useApp(); const [i, setI] = useState(0); const last = i === SLIDES.length - 1;
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <Art v={{art: i * 2}} w="100%" h="100%" style={{position: 'absolute'}} />
      <View style={{position: 'absolute', top: 56, right: 20}}><Tap onPress={() => { set(d => ({...d, seen: true})); go('feed'); }} accessibilityRole="button" accessibilityLabel="Skip"><T style={{fontFamily: F.semi, color: '#FFFFFF'}}>Skip</T></Tap></View>
      <View style={{flex: 1, justifyContent: 'flex-end', padding: 24, paddingBottom: 40, backgroundColor: 'transparent'}}>
        <H size={52} color="#FFFFFF">{SLIDES[i].h}</H><Gap h={8} /><T style={{color: '#FFFFFF', fontSize: 15, lineHeight: 22}}>{SLIDES[i].t}</T><Gap h={20} />
        <View style={{...row, gap: 6, marginBottom: 16}}>{SLIDES.map((_, k) => <View key={k} style={{height: 4, width: k === i ? 28 : 12, borderRadius: 2, backgroundColor: k === i ? '#FFFFFF' : 'rgba(255,255,255,0.4)'}} />)}</View>
        <Btn label={last ? 'Open Revline' : 'Next'} onPress={() => { if (last) { set(d => ({...d, seen: true})); go('feed'); } else setI(i + 1); }} />
      </View>
    </View>
  );
}

export function Feed({go, say, H: h}: Nav & {H?: number}) {
  const {d, set} = useApp(); const list = d.vehicles.filter(v => v.status === 'listed'); const [ph, setPh] = useState(h ?? Dimensions.get('window').height);
  if (!list.length) return <Page nav={{go, back: () => {}, say}} title="Feed" tab><Empty head="Nothing listed yet" text={d.vehicles.length ? 'Your vehicles are waiting. Publish one in Studio and it shows here.' : 'Add a vehicle in Studio, or load the sample listings from More.'} action="Open Studio" onPress={() => go('studio')} /></Page>;
  const item = ({item: v}: {item: Vehicle}) => {
    const saved = d.saved.includes(v.id); const m = monthlyFor(d, v.price);
    return (
      <Tap onPress={() => { set(x => recordView(x, v.id)); go('detail', {id: v.id}); }} accessibilityRole="button" accessibilityLabel={`${title(v)}, open details`} style={{height: ph, width: '100%'}}>
        <Art v={v} w="100%" h={ph} style={{backgroundColor: C.bg}}>
          <View style={{position: 'absolute', top: 20, left: 20}}>{v.sample ? <View style={{backgroundColor: 'rgba(2,4,15,0.7)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3}}><T style={{fontSize: 11, color: '#FFFFFF', fontFamily: F.semi}}>Sample listing</T></View> : null}</View>
          <View style={{position: 'absolute', left: 20, right: 20, bottom: 112, ...row, alignItems: 'flex-end'}}>
            <View style={{flex: 1}}>
              <H size={44} color="#FFFFFF">{title(v)}</H><Gap h={4} />
              <View style={{...row, gap: 14}}><T style={{fontSize: 12, color: '#FFFFFF'}}>{v.year}</T><T style={{fontSize: 12, color: '#FFFFFF'}}>{miles(v.mileage)}</T><T style={{fontSize: 12, color: '#FFFFFF'}}>{v.fuel}</T></View><Gap h={8} />
              <View style={{...row, alignItems: 'baseline'}}><H size={28} color="#FFFFFF">{money(v.price, d.currency)}</H>{m != null ? <T style={{fontSize: 11, color: '#FFFFFF'}}>{`  / ${money(m, d.currency)} per month, estimate`}</T> : null}</View>
            </View>
            <View style={{gap: 10}}>
              <Circle glass label={saved ? 'Remove from garage' : 'Save to garage'} onPress={() => { set(x => toggleSave(x, v.id)); say(saved ? 'Removed from garage' : 'Saved to garage'); }}><Ic n={saved ? 'heartfill' : 'heart'} c={saved ? 'r' : 'w'} s={20} /></Circle>
              <Circle glass label="Enquiry notes" onPress={() => go('thread', {id: v.id})}><Ic n="chat" c="w" s={20} /></Circle>
              <Circle glass label="Share" onPress={async () => { try { await Share.share({message: shareText(v, d.currency)}); set(x => recordShare(x, v.id)); } catch { say('Sharing is not available here'); } }}><Ic n="share" c="w" s={20} /></Circle>
            </View>
          </View>
        </Art>
      </Tap>
    );
  };
  return (
    <View style={{flex: 1}} onLayout={e => { const l = e.nativeEvent.layout.height; if (!h && l > 100) setPh(l); }}>
      {ph ? <FlatList data={list} keyExtractor={v => v.id} renderItem={item} pagingEnabled snapToInterval={ph} decelerationRate="fast" showsVerticalScrollIndicator={false} getItemLayout={(_, i) => ({length: ph, offset: ph * i, index: i})} /> : null}
    </View>
  );
}

export function Detail({go, back, say, p}: Nav & {p: {id: string}}) {
  const {d, set, res, pay, gatewayLabel, now} = useApp(); const v = getVehicle(d, p.id);
  const [dep, setDep] = useState(d.fin.deposit); const [mo, setMo] = useState(d.fin.months); const [apr, setApr] = useState(d.fin.apr == null ? '' : String(d.fin.apr));
  if (!v) return <Page nav={{go, back, say}} back title="Vehicle"><Empty head="Vehicle not found" text="It may have been removed." /></Page>;
  const saved = d.saved.includes(v.id); const a = Number(apr); const okApr = apr.trim() !== '' && Number.isFinite(a) && a >= 0 && a <= 100;
  const est = okApr ? estimateMonthly(v.price, dep, mo, a) : null; const who = d.team.find(m => m.id === v.assignee);
  const rows: [string, string][] = [['Fuel type', v.fuel], ['Transmission', v.transmission || 'Not set'], ['Drivetrain', v.drivetrain || 'Not set'], ['Mileage', miles(v.mileage)], ['Exterior colour', v.colour || 'Not set'], ['Power', v.power || 'Not set'], ['Engine size', v.engine || 'Not set'], ['Doors', v.doors ? String(v.doors) : 'Not set'], ['VIN', v.vin || 'Not provided']];
  return (
    <Page nav={{go, back, say}} back title="Vehicle" right={<Circle label={saved ? 'Remove from garage' : 'Save to garage'} onPress={() => set(x => toggleSave(x, v.id))}><Ic n={saved ? 'heartfill' : 'heart'} c={saved ? 'r' : undefined} s={18} /></Circle>}>
      <Art v={v} w="100%" h={220} style={{borderRadius: 18}} thumb />
      <Gap h={12} /><View style={row}><View style={{flex: 1}}><H size={36}>{title(v)}</H><Spec v={v} /></View><StatusPill s={v.status} /></View>
      <Gap h={6} /><H size={30} color={C.blueText}>{money(v.price, d.currency)}</H>
      {v.sample ? <><Gap h={6} /><Note text="Sample listing. Price, mileage and details are made up for layout." /></> : null}
      {who ? <><Gap h={6} /><T style={{color: C.grey, fontSize: 12}}>Assigned to {who.name}</T></> : null}
      <Gap h={14} /><Card>{rows.map(([k, val], i) => <View key={k} style={{...row, justifyContent: 'space-between', paddingVertical: 7, borderTopWidth: i ? 1 : 0, borderTopColor: C.line}}><T style={{color: C.grey}}>{k}</T><T style={{fontFamily: F.semi}}>{val}</T></View>)}</Card>
      <Gap h={14} /><H size={22}>Monthly estimate</H><Gap h={6} />
      <Card>
        <T style={{fontSize: 12, color: C.grey}}>Deposit</T><Gap h={4} /><View style={{...row, gap: 8}}>{[10, 20, 30].map(x => <Chip key={x} label={`${x}%`} on={dep === x} onPress={() => setDep(x)} />)}</View><Gap h={8} />
        <T style={{fontSize: 12, color: C.grey}}>Months</T><Gap h={4} /><View style={{...row, gap: 8, flexWrap: 'wrap'}}>{[24, 36, 48, 60].map(x => <Chip key={x} label={String(x)} on={mo === x} onPress={() => setMo(x)} />)}</View><Gap h={8} />
        <Field label="APR % (your own figure)" value={apr} onChange={setApr} keyboard="decimal-pad" placeholder="e.g. 6.9" error={apr.trim() !== '' && !okApr ? 'Enter a number from 0 to 100.' : undefined} />
        <T style={{fontFamily: F.semi, fontSize: 16}}>{est != null ? `${money(est, d.currency)} per month` : 'Enter an APR to see an estimate'}</T>
        <T style={{fontSize: 11, color: C.grey}}>Estimate from your own numbers. Not a finance offer. Nothing is applied for.</T>
        <Gap h={8} /><Btn kind="line" label="Use these as my defaults" onPress={() => { const r = res(x => (require('./logic') as any).setFin(x, dep, mo, apr)); say(r.ok ? 'Defaults saved' : r.error); }} />
      </Card>
      <Gap h={14} /><H size={22}>Reserve</H><Gap h={6} />
      <Card>
        {(d.reservations ?? []).some(r => r.vehicleId === v.id)
          ? <T style={{fontFamily: F.semi}}>Test reservation held on this phone.</T>
          : <><T style={{fontFamily: F.semi, fontSize: 16}}>{money(depositMinor(v) / 100, d.currency)} test deposit</T>
            <T style={{fontSize: 11, color: C.grey}}>{gatewayLabel}. Nothing is reserved at any dealer and no card is asked for.</T><Gap h={8} />
            <Btn label="Reserve with test deposit" onPress={async () => { const m = depositMinor(v); const c = await pay(m, 'rv-' + v.id); if (!c.ok) { say(c.message); return; } const r = res(x => addReservation(x, v.id, m, c.ref, now)); say(r.ok ? 'Test reservation saved' : r.error); }} /></>}
      </Card>
      <Gap h={14} /><Btn label="Enquiry notes" onPress={() => go('thread', {id: v.id})} /><Gap h={8} />
      <View style={{...row, gap: 8}}><Btn kind="line" label="Share" style={{flex: 1}} onPress={async () => { try { await Share.share({message: shareText(v, d.currency)}); set(x => recordShare(x, v.id)); } catch { say('Sharing is not available here'); } }} /><Btn kind="line" label="Edit" style={{flex: 1}} onPress={() => go('vehicleform', {id: v.id})} /></View>
    </Page>
  );
}

export function Thread({go, back, say, p}: Nav & {p: {id: string}}) {
  const {d, res, now} = useApp(); const v = getVehicle(d, p.id); const [t, setT] = useState(''); const [err, setErr] = useState('');
  const list = d.enquiries.filter(e => e.vehicleId === p.id);
  if (!v) return <Page nav={{go, back, say}} back title="Notes"><Empty head="Vehicle not found" text="It may have been removed." /></Page>;
  const fmt = (e: Enquiry) => new Date(e.at).toLocaleString('en-GB', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
  return (
    <Page nav={{go, back, say}} back title="Enquiry notes">
      <Card onPress={() => go('detail', {id: v.id})} label={`${title(v)}, open details`}><T style={{fontFamily: F.semi}}>{title(v)}</T><T style={{fontSize: 12, color: C.grey}}>{v.year} · {money(v.price, d.currency)} · {v.fuel}</T></Card>
      <Gap h={10} /><Note text="These notes stay on this phone. Nothing is sent to a seller or buyer. Revline has no messaging service." />
      <Gap h={12} />
      {list.length ? list.map(e => <View key={e.id} style={{alignSelf: 'flex-end', maxWidth: '86%', backgroundColor: C.blue, borderRadius: 14, padding: 10, marginBottom: 8}}><T style={{color: C.onBlue}}>{e.text}</T><T style={{fontSize: 11, color: C.onBlue, opacity: 0.85}}>{fmt(e)}</T></View>) : <T style={{color: C.grey, textAlign: 'center', paddingVertical: 20}}>No notes yet. Write what to ask or check.</T>}
      <Gap h={8} /><Field label="New note" value={t} onChange={x => { setT(x); setErr(''); }} multiline max={500} error={err} placeholder="Is the service history complete?" testID="note-input" />
      <Btn label="Save note" onPress={() => { const r = res(x => addEnquiry(x, v.id, t, now)); if (r.ok) { setT(''); say('Note saved'); } else setErr(r.error); }} />
    </Page>
  );
}

export function Search({go, back, say}: Nav) {
  const {d} = useApp(); const [q, setQ] = useState(''); const [fuel, setFuel] = useState<Fuel | 'all'>('all'); const [max, setMax] = useState('');
  const mx = max.trim() === '' ? undefined : Number(max.replace(/[^0-9.]/g, '')); const badMax = max.trim() !== '' && (!mx || mx <= 0);
  const out = filterVehicles(d.vehicles.filter(v => v.status === 'listed'), {q, fuel, maxPrice: badMax ? undefined : mx});
  return (
    <Page nav={{go, back, say}} title="Search" tab>
      <Field label="Make, model, year or colour" value={q} onChange={setQ} placeholder="Search listed vehicles" testID="search-input" />
      <View style={{...row, gap: 8, flexWrap: 'wrap', marginBottom: 12}}>{(['all', ...FUELS] as const).map(f => <Chip key={f} label={f === 'all' ? 'All fuels' : f} on={fuel === f} onPress={() => setFuel(f)} />)}</View>
      <Field label={`Highest price (${d.currency.trim()})`} value={max} onChange={setMax} keyboard="numeric" placeholder="No limit" error={badMax ? 'Enter a price above 0.' : undefined} />
      <T style={{color: C.grey, fontSize: 12, marginBottom: 8}}>{out.length} of {d.vehicles.filter(v => v.status === 'listed').length} listed vehicles</T>
      {out.length ? out.map(v => <VRow key={v.id} v={v} go={go} cur={d.currency} />) : <Empty head="No match" text={d.vehicles.length ? 'Try a different make or a higher price.' : 'There are no vehicles yet. Add one in Studio.'} />}
    </Page>
  );
}
export const VRow = ({v, go, cur}: {v: Vehicle; go: Nav['go']; cur: string}) => (
  <Card onPress={() => go('detail', {id: v.id})} label={`${title(v)}, ${money(v.price, cur)}`} style={{marginBottom: 10, padding: 10}}>
    <View style={row}><Art v={v} thumb w={72} h={72} style={{borderRadius: 12}} /><View style={{flex: 1, marginLeft: 12}}><T style={{fontFamily: F.semi}}>{title(v)}</T><T style={{fontSize: 12, color: C.grey}}>{v.year} · {miles(v.mileage)} · {v.fuel}</T><T style={{fontFamily: F.semi, color: C.blueText}}>{money(v.price, cur)}</T></View><StatusPill s={v.status} /></View>
  </Card>
);

export function Garage({go, back, say}: Nav) {
  const {d} = useApp(); const list = d.vehicles.filter(v => d.saved.includes(v.id));
  const notes = d.enquiries.length;
  return (
    <Page nav={{go, back, say}} title="Garage" tab>
      <T style={{color: C.grey, fontSize: 12, marginBottom: 8}}>{list.length} saved · {notes} notes</T>
      {list.length ? list.map(v => <VRow key={v.id} v={v} go={go} cur={d.currency} />) : <Empty head="Your garage is empty" text="Tap the heart on a vehicle in the feed to keep it here." action="Open feed" onPress={() => go('feed')} />}
    </Page>
  );
}
