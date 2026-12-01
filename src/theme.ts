// Palette read by eye from the reference's colour board (Electric Blue, Steel Gray, Pure Black, Racing Red, Signal Green). Not sampled exactly.
const DARK = {dark: true, bg: '#02040F', card: '#0D1226', card2: '#161C38', ink: '#FFFFFF', grey: '#A9B1CB', line: '#2A3254', blue: '#2A55F5', blueText: '#8FB0FF', onBlue: '#FFFFFF', red: '#FF7A7A', redbg: '#3A1216', green: '#5DE39A', greenbg: '#0E3321', amber: '#FFC857', amberbg: '#3A2D0C', tab: '#0D1226', errbg: '#3A1216', okbg: '#0E3321'};
const LIGHT = {dark: false, bg: '#F3F5FB', card: '#FFFFFF', card2: '#E7EBF7', ink: '#080A14', grey: '#464E6B', line: '#CBD2E8', blue: '#1F45E0', blueText: '#1F45E0', onBlue: '#FFFFFF', red: '#B3261E', redbg: '#FDE3E1', green: '#0B6B3A', greenbg: '#D8F3E3', amber: '#7A5200', amberbg: '#FFF0CC', tab: '#0D1226', errbg: '#FDE3E1', okbg: '#D8F3E3'};
export const C: typeof DARK = {...DARK};
export const applyTheme = (dark: boolean) => { Object.assign(C, dark ? DARK : LIGHT); };
export const F = {h: 'Bebas_400', reg: 'Inter_400', med: 'Inter_500', semi: 'Inter_600'};
export const statusColor = (s: 'waiting' | 'listed' | 'assigned') => (s === 'listed' ? {fg: C.green, bg: C.greenbg} : s === 'assigned' ? {fg: C.amber, bg: C.amberbg} : {fg: C.red, bg: C.redbg});
