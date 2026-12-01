import {validStat, onAccent} from '../src/logic';
const ok = {name: 'Alex', phone: '+44 20 7946 0000', email: 'a@b.co'};
test('validStat accepts a good card', () => { expect(validStat(ok)).toBe(''); });
test('validStat rejects empty name, long name, bad email, bad phone', () => {
  expect(validStat({...ok, name: '  '})).toMatch(/name/i);
  expect(validStat({...ok, name: 'x'.repeat(41)})).toMatch(/too long/);
  expect(validStat({...ok, email: 'nope'})).toMatch(/email/i);
  expect(validStat({...ok, email: 'a b@c.d'})).toMatch(/email/i);
  expect(validStat({...ok, phone: 'abc'})).toMatch(/phone/i);
  expect(validStat({...ok, phone: '12'})).toMatch(/phone/i);
});
test('onAccent picks readable text', () => { expect(onAccent('#ffffff')).toBe('#080A14'); expect(onAccent('#000000')).toBe('#FFFFFF'); expect(onAccent('#2A55F5')).toBe('#FFFFFF'); expect(onAccent('#f5e642')).toBe('#080A14'); });
