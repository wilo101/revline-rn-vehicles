import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, Platform, StatusBar, useColorScheme, View} from 'react-native';
import {About, Import, More, Performance, Stock, Studio, Team, VehicleForm} from './src/screens2';
import {Detail, Feed, Garage, Nav, Onboarding, Search, Thread} from './src/screens';
import {Provider, useApp} from './src/store';
import {applyTheme, C, F} from './src/theme';
import {Ic, T, Tap} from './src/ui';

type Route = {n: string; p?: any};
const NATIVE = Platform.OS !== 'web';
const TABS: [string, string, string][] = [['feed', 'car', 'Feed'], ['search', 'search', 'Search'], ['garage', 'heart', 'Garage'], ['studio', 'grid', 'Studio'], ['more', 'gear', 'More']];
const ROOTS = ['feed', 'search', 'garage', 'studio', 'more', 'onboarding'];

export function Shell({initial, toast0}: {initial?: Route[]; toast0?: string}) {
  const {d, ready} = useApp();
  const scheme = useColorScheme(); const dark = d.theme === 'dark' || (d.theme === 'system' && scheme !== 'light'); applyTheme(dark);
  const start: Route = !d.seen ? {n: 'onboarding'} : {n: 'feed'};
  const [stack, setStack] = useState<Route[]>(initial ?? [start]);
  const [seeded, setSeeded] = useState(!!initial);
  useEffect(() => { if (ready && !seeded) { setSeeded(true); setStack([start]); } }, [ready]); // eslint-disable-line
  const cur = stack[stack.length - 1];
  const go = (n: string, p?: any) => setStack(s => (ROOTS.includes(n) ? [{n, p}] : [...s, {n, p}]));
  const back = () => setStack(s => (s.length > 1 ? s.slice(0, -1) : [{n: 'feed'}]));
  const enter = useRef(new Animated.Value(1)).current;
  const key = stack.length + cur.n;
  useEffect(() => { enter.setValue(0); Animated.timing(enter, {toValue: 1, duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE}).start(); }, [key]); // eslint-disable-line
  const [toast, setToast] = useState(toast0 ?? '');
  const tRef = useRef<any>(null);
  const say = (m: string) => { setToast(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToast(''), 2400); };
  useEffect(() => () => clearTimeout(tRef.current), []);
  const nav: Nav = {go, back, say};
  const p = cur.p;
  const S: Record<string, React.ReactNode> = {
    onboarding: <Onboarding {...nav} />, feed: <Feed {...nav} />, search: <Search {...nav} />, garage: <Garage {...nav} />, studio: <Studio {...nav} />, more: <More {...nav} />,
    detail: <Detail key={p?.id} {...nav} p={p} />, thread: <Thread key={p?.id} {...nav} p={p} />, stock: <Stock {...nav} />, vehicleform: <VehicleForm key={p?.id ?? 'new'} {...nav} p={p} />,
    import: <Import {...nav} />, performance: <Performance {...nav} />, team: <Team {...nav} />, about: <About {...nav} />,
  };
  const body = S[cur.n] ?? S.feed;
  const tabOn = TABS.some(t => t[0] === cur.n);
  const full = cur.n === 'onboarding' || cur.n === 'feed';
  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <StatusBar barStyle={dark || full ? 'light-content' : 'dark-content'} />
      <Animated.View style={{flex: 1, opacity: enter, paddingTop: full ? 0 : 28}}>{ready || initial ? body : null}</Animated.View>
      {toast ? <View pointerEvents="none" accessibilityRole="alert" style={{position: 'absolute', left: 24, right: 24, bottom: tabOn ? 100 : 28, backgroundColor: C.blue, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16}}><T style={{fontFamily: F.semi, color: C.onBlue}}>{toast}</T></View> : null}
      {tabOn ? (
        <View style={{position: 'absolute', left: 14, right: 14, bottom: 14, height: 64, borderRadius: 20, backgroundColor: C.tab, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6}}>
          {TABS.map(([r, ic, label]) => {
            const on = cur.n === r;
            return (
              <Tap key={r} onPress={() => go(r)} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected: on}} style={{flex: 1, alignItems: 'center'}}>
                <Ic n={ic} c={on ? 'w' : 'g'} s={22} />
                <T style={{fontSize: 10.5, lineHeight: 13, marginTop: 2, fontFamily: on ? F.semi : F.reg, color: on ? '#FFFFFF' : '#B5BDD8'}}>{label}</T>
              </Tap>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
export default function App() { return <Provider><Shell /></Provider>; }
