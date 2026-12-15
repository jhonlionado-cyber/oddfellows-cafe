// Booking rules shared by the browser form. The Google Apps Script backend
// (integrations/booking-apps-script.gs) re-implements the SAME rules server-side —
// scripts/test-booking.mjs runs both against identical test cases so they can't drift.
//
// All times are café-local (Pacific/Auckland). "Naive minutes" = minutes since 1970 as if
// the local wall-clock time were UTC; fine for comparing two local times.

import { site } from './site.mjs';

const B = site.booking;
const pad = (n) => String(n).padStart(2, '0');

export function parseDate(dateStr) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return { y, mo, d, dow: dt.getUTCDay() };
}

export function parseTime(timeStr) {
  const m = /^(\d{2}):(\d{2})$/.exec(timeStr || '');
  if (!m) return null;
  const h = Number(m[1]), mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}

export const labelTime = (min) => {
  const h = Math.floor(min / 60), m = min % 60;
  const suffix = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${pad(m)}${suffix}`;
};

export const hoursFor = (dow) => site.hours.find((h) => h.days.includes(dow)) || null;

/** "Now" in the café's timezone as { date: 'YYYY-MM-DD', minutes, naive } */
export function nzNow(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(now).map((p) => [p.type, p.value])
  );
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const naive = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) / 60000 + minutes;
  return { date, minutes, naive };
}

const naiveOf = (d, minutes) => Date.UTC(d.y, d.mo - 1, d.d) / 60000 + minutes;

/** Bookable time slots for a date, as [{ value: 'HH:MM', label: '9:30am', min }] (before lead-time filtering). */
export function slotsFor(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return [];
  const h = hoursFor(d.dow);
  if (!h) return [];
  const out = [];
  for (let t = h.open; t <= h.close - B.lastSlotBeforeCloseMinutes; t += B.slotMinutes) {
    out.push({ value: `${pad(Math.floor(t / 60))}:${pad(t % 60)}`, label: labelTime(t), min: t });
  }
  return out;
}

export function longDate(dateStr) {
  const d = parseDate(dateStr);
  if (!d) return dateStr;
  return new Intl.DateTimeFormat('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(d.y, d.mo - 1, d.d)));
}

/**
 * Validate a booking request. Returns { errors: { field: message } } (empty object = valid).
 * `now` is injectable for tests.
 */
export function validateBooking(data, now = new Date()) {
  const errors = {};
  const n = nzNow(now);
  const name = String(data.name || '').trim();
  const phone = String(data.phone || '').trim();
  const email = String(data.email || '').trim();
  const notes = String(data.notes || '');
  const party = Number(data.party);

  if (name.length < 2) errors.name = 'Please tell us your name.';
  else if (name.length > 80) errors.name = 'That name is a bit long — please shorten it.';

  const digits = phone.replace(/[^\d]/g, '');
  if (!/^[\d\s()+\-.]+$/.test(phone) || digits.length < 7 || digits.length > 15) errors.phone = 'Please enter a phone number we can reach you on.';

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'That email address doesn’t look right.';
  if (email.length > 120) errors.email = 'That email address is too long.';

  if (!Number.isInteger(party) || party < 1) errors.party = 'How many people are coming?';
  else if (party > B.maxOnlineParty) errors.party = `For ${B.maxOnlineParty + 1} or more people, please call us on ${site.phone.display}.`;

  if (notes.length > 300) errors.notes = 'Please keep notes under 300 characters.';

  const d = parseDate(data.date);
  const t = parseTime(data.time);
  if (!d) errors.date = 'Please choose a date.';
  else {
    const h = hoursFor(d.dow);
    const maxDay = parseDate(addDays(n.date, B.advanceDays));
    if (!h) errors.date = 'We’re closed on Sundays — please pick another day.';
    else if (naiveOf(d, 0) > naiveOf(maxDay, 0)) errors.date = `Bookings open up to ${B.advanceDays} days ahead.`;
    else if (naiveOf(d, 24 * 60) <= n.naive) errors.date = 'That date has already passed.';
  }

  if (t === null) errors.time = 'Please choose a time.';
  else if (d && !errors.date) {
    const valid = slotsFor(data.date).some((s) => s.min === t);
    if (!valid) errors.time = 'That time is outside our opening hours.';
    else {
      const lead = naiveOf(d, t) - n.naive;
      if (party > B.groupThreshold && Number.isInteger(party) && lead < B.groupNoticeHours * 60) {
        errors.time = `For groups over ${B.groupThreshold} we need at least ${B.groupNoticeHours} hours’ notice — please choose a later time or call us.`;
      } else if (lead < B.minLeadMinutes) {
        errors.time = 'That time is too soon for an online request — please call us or choose a later time.';
      }
    }
  }

  if (data.consent !== true && data.consent !== 'on' && data.consent !== 'true') errors.consent = 'Please tick the box so we can contact you about this booking.';
  return { errors };
}

export function addDays(dateStr, days) {
  const d = parseDate(dateStr);
  const dt = new Date(Date.UTC(d.y, d.mo - 1, d.d + days));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}
