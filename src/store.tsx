import AsyncStorage from '@react-native-async-storage/async-storage';
import EncryptedStorage from 'react-native-encrypted-storage';
import {Platform} from 'react-native';
import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef} from 'react';
import {Provider as ReduxProvider, useSelector} from 'react-redux';
import {makeStore} from './redux';
import {ChargeResult, PaymentGateway, TestGateway} from './gateway';
import {openNativeDb, splitStorage, sqliteStorage} from './db';
import {disableReminder, enableReminder} from './reminders';
import {Data, Res, resetAll, seed} from './logic';

export const KEY = 'revline.v1';
type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};
export type Out<T> = {ok: true; value: T} | {ok: false; error: string};
type Ctx = {
  d: Data; now: Date; ready: boolean;
  set: (fn: (d: Data, now: Date) => Data) => void;
  res: <T>(fn: (d: Data, now: Date) => Res<T>) => Out<T>;
  setReminder: (on: boolean, hour: number) => Promise<string | null>;
  reset: () => void;
  pay: (amountMinor: number, key: string) => Promise<ChargeResult>; gatewayLabel: string;
};
const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);
const sane = (o: any): o is Data => o && typeof o === 'object' && Array.isArray(o.vehicles) && Array.isArray(o.team) && Array.isArray(o.enquiries) && Array.isArray(o.saved);

const nativeStore = (): Storage => {
  const secret = EncryptedStorage as unknown as Storage;
  try { return splitStorage(sqliteStorage(openNativeDb()), secret); } catch { return secret; }
};

export function Provider({children, clock, storage, initial, gateway}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; initial?: Data; gateway?: PaymentGateway}) {
  const rs = useMemo(() => makeStore(initial), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <ReduxProvider store={rs.store}><Inner rs={rs} clock={clock} storage={storage} initial={initial} gateway={gateway}>{children}</Inner></ReduxProvider>;
}

function Inner({children, clock, storage, initial, gateway, rs}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; initial?: Data; gateway?: PaymentGateway; rs: ReturnType<typeof makeStore>}) {
  // Native: name, notes and finance defaults in encrypted storage (Keystore / Keychain backed), vehicles and the rest in SQLite. Web preview only: AsyncStorage.
  const store = useMemo(() => storage ?? (Platform.OS === 'web' ? (AsyncStorage as unknown as Storage) : nativeStore()), [storage]);
  const clockRef = useRef(clock ?? (() => new Date()));
  const gw = useRef<PaymentGateway>(gateway ?? new TestGateway());
  const d = useSelector((x: {data: Data}) => x.data);
  const ref = useRef(d);
  ref.current = d;
  const [ready, setReady] = React.useState(!!initial);
  const commit = useCallback((n: Data) => { ref.current = n; rs.store.dispatch(rs.actions.replace(n)); store.setItem(KEY, JSON.stringify(n)).catch(() => {}); }, [store, rs]);
  useEffect(() => {
    if (initial) return;
    store.getItem(KEY).then(v => { if (v) { try { const o = JSON.parse(v); if (sane(o)) { ref.current = {...seed(), ...o}; rs.store.dispatch(rs.actions.replace(ref.current)); } } catch { /* unreadable record: start fresh */ } } setReady(true); }).catch(() => setReady(true));
  }, [store]); // eslint-disable-line
  const api: Ctx = {
    d, now: clockRef.current(), ready, gatewayLabel: gw.current.label,
    pay: (amountMinor, key) => gw.current.charge({amountMinor, methodId: 'sample', idempotencyKey: key}),
    set: fn => commit(fn(ref.current, clockRef.current())),
    res: fn => { const r = fn(ref.current, clockRef.current()); if (r.ok) { commit(r.data); return {ok: true, value: r.value}; } return {ok: false, error: r.error}; },
    setReminder: async (on, hour) => { const r = on ? await enableReminder(hour, clockRef.current()) : await disableReminder(); if (!r.ok) return r.error; commit({...ref.current, reminder: {on, hour}}); return null; },
    reset: () => { const had = ref.current.reminder.on; commit(resetAll(ref.current)); if (had) disableReminder(); },
  };
  return <AppCtx.Provider value={api}>{children}</AppCtx.Provider>;
}
