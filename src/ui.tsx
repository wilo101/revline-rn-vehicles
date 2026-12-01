import React, {useRef} from 'react';
import {Animated, Image, Pressable, Text, TextInput, TextStyle, View, ViewStyle} from 'react-native';
import {C, F, statusColor} from './theme';
import {IMG, ImgName} from './img';
import {Vehicle} from './logic';

export const row: ViewStyle = {flexDirection: 'row', alignItems: 'center'};
const APress = Animated.createAnimatedComponent(Pressable);
export function Tap({children, onPress, style, disabled, ...rest}: {children: React.ReactNode; onPress?: () => void; style?: ViewStyle | ViewStyle[]; disabled?: boolean; [k: string]: any}) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.timing(s, {toValue: v, duration: 90, useNativeDriver: false}).start();
  return <APress onPress={disabled ? undefined : onPress} onPressIn={() => to(0.97)} onPressOut={() => to(1)} {...rest} style={[style as any, {transform: [{scale: s}]}]}>{children}</APress>;
}
export const T = ({children, style, ...r}: {children?: React.ReactNode; style?: TextStyle | TextStyle[]; [k: string]: any}) => <Text {...r} style={[{fontFamily: F.reg, color: C.ink, fontSize: 14, lineHeight: 20}, style as any]}>{children}</Text>;
export const H = ({children, size = 32, color, style}: {children: React.ReactNode; size?: number; color?: string; style?: TextStyle}) => <Text accessibilityRole="header" style={[{fontFamily: F.h, fontSize: size, lineHeight: size * 1.05, color: color ?? C.ink, letterSpacing: 0.4, textTransform: 'uppercase'}, style as any]}>{children}</Text>;
export const Ic = ({n, c, s = 22, style}: {n: string; c?: 'k' | 'w' | 'g' | 'b' | 'r' | 's'; s?: number; style?: any}) => <Image accessible={false} source={IMG[`i_${n}_${c ?? (C.dark ? 'w' : 'k')}` as ImgName]} style={[{width: s, height: s}, style]} />;
export const Art = ({v, w, h, thumb, style, children}: {v: Pick<Vehicle, 'art'>; w?: number | string; h?: number | string; thumb?: boolean; style?: ViewStyle; children?: React.ReactNode}) => (
  <View style={[{width: w as any, height: h as any, overflow: 'hidden'}, style as any]}>
    <Image accessible={false} source={IMG[`${thumb ? 'thumb' : 'art'}${v.art % 5}` as ImgName]} resizeMode="cover" style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%'}} />
    {children}
  </View>
);
export const Card = ({children, style, onPress, label}: {children: React.ReactNode; style?: ViewStyle; onPress?: () => void; label?: string}) => {
  const body = <View style={{backgroundColor: C.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line, ...style}}>{children}</View>;
  return onPress ? <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>{body}</Tap> : body;
};
export const Btn = ({label, onPress, style, disabled, kind = 'blue'}: {label: string; onPress?: () => void; style?: ViewStyle; disabled?: boolean; kind?: 'blue' | 'line' | 'red'}) => {
  const bg = kind === 'blue' ? C.blue : 'transparent'; const fg = kind === 'blue' ? C.onBlue : kind === 'red' ? C.red : C.ink;
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled: !!disabled}}
      style={{height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: disabled ? C.card2 : bg, borderWidth: kind === 'blue' ? 0 : 1.5, borderColor: kind === 'red' ? C.red : C.line, ...(style as any)}}>
      <T style={{fontFamily: F.semi, fontSize: 15, color: disabled ? C.grey : fg}}>{label}</T>
    </Tap>
  );
};
export const Circle = ({children, size = 40, onPress, label, glass}: {children: React.ReactNode; size?: number; onPress?: () => void; label: string; glass?: boolean}) => (
  <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={{width: size, height: size, borderRadius: size / 2, backgroundColor: glass ? 'rgba(2,4,15,0.62)' : C.card2, alignItems: 'center', justifyContent: 'center'}}>{children}</Tap>
);
export const Msg = ({text, ok}: {text: string; ok?: boolean}) => (
  <View accessibilityRole="alert" style={{backgroundColor: ok ? C.okbg : C.errbg, borderRadius: 12, paddingVertical: 9, paddingHorizontal: 12}}><T style={{fontSize: 13, fontFamily: F.semi}}>{text}</T></View>
);
export const Note = ({text}: {text: string}) => <View style={{backgroundColor: C.card, borderRadius: 12, paddingVertical: 9, paddingHorizontal: 12, borderWidth: 1, borderColor: C.line}}><T style={{fontSize: 12, color: C.grey}}>{text}</T></View>;
export function Field({label, value, onChange, error, placeholder, keyboard, multiline, testID, max, caps}: {label: string; value: string; onChange: (s: string) => void; error?: string; placeholder?: string; keyboard?: any; multiline?: boolean; testID?: string; max?: number; caps?: boolean}) {
  return (
    <View style={{marginBottom: 12}}>
      <T style={{fontFamily: F.semi, fontSize: 12, marginBottom: 4, color: C.grey}}>{label}</T>
      <TextInput testID={testID} accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.grey} keyboardType={keyboard} autoCapitalize={caps ? 'characters' : 'none'} multiline={multiline} maxLength={max}
        style={{minHeight: multiline ? 110 : 46, borderRadius: 12, backgroundColor: C.card, borderWidth: 1, borderColor: error ? C.red : C.line, paddingHorizontal: 14, paddingVertical: multiline ? 12 : 0, textAlignVertical: multiline ? 'top' : 'center', fontFamily: F.reg, fontSize: 15, color: C.ink}} />
      {error ? <T style={{fontSize: 12, color: C.red, marginTop: 3, fontFamily: F.semi}}>{error}</T> : null}
    </View>
  );
}
export const Chip = ({label, on, onPress}: {label: string; on?: boolean; onPress?: () => void}) => (
  <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected: !!on}}
    style={{paddingHorizontal: 14, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.blue : 'transparent', borderWidth: 1.2, borderColor: on ? C.blue : C.line}}>
    <T style={{fontFamily: F.med, fontSize: 13, color: on ? C.onBlue : C.ink}}>{label}</T>
  </Tap>
);
export const StatusPill = ({s}: {s: Vehicle['status']}) => { const c = statusColor(s); return <View style={{backgroundColor: c.bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3}}><T style={{fontFamily: F.semi, fontSize: 11, lineHeight: 14, color: c.fg, textTransform: 'capitalize'}}>{s}</T></View>; };
export const Stat = ({k, v}: {k: string; v: string | number}) => <View style={{alignItems: 'center', flex: 1}}><T style={{color: C.grey, fontSize: 12}}>{k}</T><H size={30}>{String(v)}</H></View>;
