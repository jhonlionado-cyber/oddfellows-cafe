// Runs the SAME booking cases through the browser rules (src/data/booking-rules.mjs) and the
// Google Apps Script backend (integrations/booking-apps-script.gs, loaded in a VM with stubs),
// and fails if they disagree about which fields are invalid. Usage: npm run test:booking
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { validateBooking, slotsFor } from '../src/data/booking-rules.mjs';

// "Now" for every case: Tuesday 15 Dec 2026, 10:00 in Christchurch (NZDT, UTC+13).
const NOW = new Date('2026-12-14T21:00:00Z');

class FixedDate extends Date {
  constructor(...a) { if (a.length) super(...a); else super(NOW.getTime()); }
  static now() { return NOW.getTime(); }
}
const Utilities = {
  formatDate(d, tz, fmt) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
    return fmt.replace('yyyy', p.year).replace('yy', p.year.slice(2)).replace('MM', p.month).replace('dd', p.day).replace('HH', p.hour).replace('mm', p.minute);
  },
};
const ctx = vm.createContext({ Utilities, Date: FixedDate, console, Object, Number, String, Math, isFinite, JSON, RegExp, Array });
vm.runInContext(readFileSync(new URL('../integrations/booking-apps-script.gs', import.meta.url), 'utf8'), ctx);
const serverValidate = (d) => vm.runInContext('validate_', ctx)(d);

const ok = { name: 'Sam Rivers', phone: '022 123 4567', email: '', party: 2, notes: '', consent: true };
const cases = [
  ['valid weekday', { ...ok, date: '2026-12-16', time: '09:00' }, []],
  ['valid Saturday last slot 1:30pm', { ...ok, date: '2026-12-19', time: '13:30' }, []],
  ['Saturday 2:00pm (closing time) rejected', { ...ok, date: '2026-12-19', time: '14:00' }, ['time']],
  ['Saturday 8:00am before opening', { ...ok, date: '2026-12-19', time: '08:00' }, ['time']],
  ['Sunday closed', { ...ok, date: '2026-12-20', time: '09:00' }, ['date']],
  ['weekday before 7:30', { ...ok, date: '2026-12-16', time: '07:00' }, ['time']],
  ['weekday last slot 2:30pm ok', { ...ok, date: '2026-12-16', time: '14:30' }, []],
  ['weekday 3:00pm rejected', { ...ok, date: '2026-12-16', time: '15:00' }, ['time']],
  ['off-grid 9:15', { ...ok, date: '2026-12-16', time: '09:15' }, ['time']],
  ['today in 30 minutes (too soon)', { ...ok, date: '2026-12-15', time: '10:30' }, ['time']],
  ['today in 90 minutes ok', { ...ok, date: '2026-12-15', time: '11:30' }, []],
  ['yesterday', { ...ok, date: '2026-12-14', time: '09:00' }, ['date']],
  ['group of 6 with 23h notice', { ...ok, party: 6, date: '2026-12-16', time: '09:00' }, ['time']],
  ['group of 6 with 25h notice', { ...ok, party: 6, date: '2026-12-16', time: '11:00' }, []],
  ['party of exactly 4 tomorrow early ok', { ...ok, party: 4, date: '2026-12-16', time: '09:00' }, []],
  ['party of 13 (call us)', { ...ok, party: 13, date: '2026-12-22', time: '09:00' }, ['party']],
  ['party of 12 with notice ok', { ...ok, party: 12, date: '2026-12-22', time: '09:00' }, []],
  ['party 0', { ...ok, party: 0, date: '2026-12-16', time: '09:00' }, ['party']],
  ['party blank', { ...ok, party: '', date: '2026-12-16', time: '09:00' }, ['party']],
  ['91 days ahead', { ...ok, date: '2027-03-16', time: '09:00' }, ['date']],
  ['90 days ahead ok (Sat→ use a weekday)', { ...ok, date: '2027-03-15', time: '09:00' }, []],
  ['impossible date 31 Feb', { ...ok, date: '2027-02-31', time: '09:00' }, ['date']],
  ['short name', { ...ok, name: 'A', date: '2026-12-16', time: '09:00' }, ['name']],
  ['bad phone', { ...ok, phone: 'abc', date: '2026-12-16', time: '09:00' }, ['phone']],
  ['phone with +64', { ...ok, phone: '+64 22 010 0911', date: '2026-12-16', time: '09:00' }, []],
  ['bad email', { ...ok, email: 'nope', date: '2026-12-16', time: '09:00' }, ['email']],
  ['good email', { ...ok, email: 'sam@example.com', date: '2026-12-16', time: '09:00' }, []],
  ['no consent', { ...ok, consent: false, date: '2026-12-16', time: '09:00' }, ['consent']],
  ['notes too long', { ...ok, notes: 'x'.repeat(301), date: '2026-12-16', time: '09:00' }, ['notes']],
  ['missing everything', { consent: false }, ['date', 'time', 'party', 'name', 'phone', 'consent']],
];

let failed = 0;
for (const [label, data, expected] of cases) {
  const client = Object.keys(validateBooking(data, NOW).errors).sort();
  const server = Object.keys(serverValidate(data)).sort();
  const want = [...expected].sort();
  const good = JSON.stringify(client) === JSON.stringify(want) && JSON.stringify(server) === JSON.stringify(want);
  if (!good) failed++;
  console.log(`${good ? '✓' : '✗'} ${label}${good ? '' : `\n    expected ${JSON.stringify(want)}\n    client   ${JSON.stringify(client)}\n    server   ${JSON.stringify(server)}`}`);
}

// Slot lists follow the published opening hours.
const slotCheck = [
  ['Monday slots', slotsFor('2026-12-14').map((s) => s.value), '07:30', '14:30', 15],
  ['Saturday slots', slotsFor('2026-12-19').map((s) => s.value), '08:30', '13:30', 11],
];
for (const [label, v, first, last, n] of slotCheck) {
  const good = v[0] === first && v.at(-1) === last && v.length === n;
  if (!good) failed++;
  console.log(`${good ? '✓' : '✗'} ${label}: ${v[0]}–${v.at(-1)} (${v.length})`);
}
if (slotsFor('2026-12-20').length !== 0) { failed++; console.log('✗ Sunday should have no slots'); } else console.log('✓ Sunday has no slots');

console.log(failed ? `\n${failed} FAILED` : `\nAll ${cases.length + 3} checks passed — browser and server rules agree.`);
process.exit(failed ? 1 : 0);
