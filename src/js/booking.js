import { site } from '../data/site.mjs';
import { slotsFor, validateBooking, nzNow, addDays, longDate, labelTime, parseTime } from '../data/booking-rules.mjs';

const B = site.booking;

/** Booking request form: live validation, slot list that follows opening hours, POST to the Apps Script endpoint. */
export function initBooking() {
  const form = document.querySelector('[data-booking-form]');
  if (!form) return;

  const endpoint = form.dataset.endpoint;
  const done = document.querySelector('[data-booking-done]');
  const status = form.querySelector('[data-status]');
  const submitBtn = form.querySelector('[data-submit]');
  const submitLabel = form.querySelector('[data-submit-label]');
  const dateEl = form.elements.date;
  const timeEl = form.elements.time;
  const partyEl = form.elements.party;

  // Date limits (café-local "today" → +90 days).
  const today = nzNow().date;
  dateEl.min = today;
  dateEl.max = addDays(today, B.advanceDays);

  const setErr = (field, msg) => {
    const el = form.querySelector(`[data-err="${field}"]`);
    if (el) el.textContent = msg || '';
    const input = form.elements[field];
    if (input && input.setAttribute) {
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }
  };

  const readData = () => ({
    date: dateEl.value,
    time: timeEl.value,
    party: partyEl.value,
    name: form.elements.name.value,
    phone: form.elements.phone.value,
    email: form.elements.email.value,
    notes: form.elements.notes.value,
    consent: form.elements.consent.checked,
  });

  /** Rebuild the time list for the chosen date (and hide slots too soon for this party size). */
  function refreshTimes() {
    const prev = timeEl.value;
    const slots = slotsFor(dateEl.value);
    timeEl.innerHTML = '';
    if (!dateEl.value) {
      timeEl.disabled = true;
      timeEl.add(new Option('Choose a date first', ''));
      return;
    }
    if (!slots.length) {
      timeEl.disabled = true;
      timeEl.add(new Option('Closed that day', ''));
      return;
    }
    timeEl.disabled = false;
    timeEl.add(new Option('Select…', ''));
    const n = nzNow();
    const party = Number(partyEl.value);
    const needHours = party > B.groupThreshold ? B.groupNoticeHours * 60 : B.minLeadMinutes;
    const day = new Date(`${dateEl.value}T00:00:00Z`).getTime() / 60000;
    let any = false;
    for (const s of slots) {
      if (day + s.min - n.naive < needHours) continue; // too soon
      timeEl.add(new Option(s.label, s.value));
      any = true;
    }
    if (!any) {
      timeEl.innerHTML = '';
      timeEl.add(new Option(party > B.groupThreshold ? `Groups over ${B.groupThreshold} need ${B.groupNoticeHours}h notice` : 'No times left — pick another day', ''));
      timeEl.disabled = true;
    } else if ([...timeEl.options].some((o) => o.value === prev)) {
      timeEl.value = prev;
    }
  }

  const touched = new Set();
  function validate(showAll) {
    const { errors } = validateBooking(readData());
    const fields = ['date', 'time', 'party', 'name', 'phone', 'email', 'notes', 'consent'];
    let firstBad = null;
    for (const f of fields) {
      const show = showAll || touched.has(f);
      setErr(f, show ? errors[f] : '');
      if (errors[f] && !firstBad) firstBad = f;
    }
    if (!firstBad && status.dataset.state === 'error') { status.textContent = ''; status.dataset.state = ''; }
    return { errors, firstBad };
  }

  dateEl.addEventListener('change', () => { refreshTimes(); touched.add('date'); validate(false); });
  partyEl.addEventListener('change', () => { refreshTimes(); touched.add('party'); validate(false); });
  form.addEventListener('focusout', (e) => {
    const f = e.target && e.target.name;
    if (f && f !== 'website') { touched.add(f); validate(false); }
  });
  form.addEventListener('input', (e) => { if (e.target && touched.has(e.target.name)) validate(false); });
  form.addEventListener('change', (e) => { if (e.target && e.target.name === 'consent') { touched.add('consent'); validate(false); } });

  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const { errors, firstBad } = validate(true);
    if (firstBad) {
      status.textContent = 'Please fix the highlighted fields.';
      status.dataset.state = 'error';
      const el = form.elements[firstBad];
      if (el && el.focus) el.focus();
      return;
    }
    // Honeypot: bots fill the hidden field — pretend success, send nothing.
    if (form.elements.website.value) return showDone(readData(), 'BOT');

    busy = true;
    submitBtn.disabled = true;
    submitLabel.textContent = 'Sending…';
    status.textContent = '';
    status.dataset.state = '';

    const data = readData();
    const payload = {
      ...data,
      email: data.email.trim(),
      name: data.name.trim(),
      phone: data.phone.trim(),
      notes: data.notes.trim(),
      source: 'website',
      page: location.href,
    };

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20000);
      // text/plain keeps this a "simple" request (no CORS preflight) — Apps Script can't answer preflights.
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
        redirect: 'follow',
      });
      clearTimeout(timer);
      const out = await res.json();
      if (out && out.ok) return showDone(payload, out.ref);
      if (out && out.errors) {
        for (const [k, v] of Object.entries(out.errors)) setErr(k, v);
        throw new Error('Please check the details and try again.');
      }
      throw new Error(out && out.error ? out.error : 'Something went wrong.');
    } catch (err) {
      status.dataset.state = 'error';
      status.innerHTML = `${err && err.message && !/abort|fetch|network|json/i.test(err.message) ? err.message + ' ' : 'We couldn’t send that just now. '}Please try again, or call <a class="u-link" href="tel:${site.phone.tel}">${site.phone.display}</a> / email <a class="u-link" href="mailto:${site.email}">${site.email}</a>.`;
      busy = false;
      submitBtn.disabled = false;
      submitLabel.textContent = 'Request this table';
    }
  });

  function showDone(p, ref) {
    form.hidden = true;
    done.hidden = false;
    const t = parseTime(p.time);
    done.querySelector('[data-done-title]').textContent = `Thanks, ${String(p.name).trim().split(/\s+/)[0]}!`;
    done.querySelector('[data-done-text]').textContent =
      `We’ve got your request and will confirm by ${p.email ? 'phone or email' : 'phone'} shortly. Until you hear from us, it isn’t a confirmed table.`;
    const sum = done.querySelector('[data-done-sum]');
    sum.innerHTML = '';
    const rows = [
      ['When', `${longDate(p.date)}, ${t === null ? p.time : labelTime(t)}`],
      ['Guests', String(p.party)],
      ['Name', p.name],
      ['Phone', p.phone],
      ...(ref && ref !== 'BOT' ? [['Reference', ref]] : []),
    ];
    for (const [k, v] of rows) {
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      sum.append(dt, dd);
    }
    done.focus({ preventScroll: true });
    done.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
