/**
 * Oddfellows Café — booking backend (Google Apps Script web app).
 *
 * What it does for every booking request from the website:
 *   1. Re-validates it server-side (never trust the browser).
 *   2. Appends a row to the "Bookings" tab of the Google Sheet this script is attached to
 *      (open it in Excel any time: File → Download → .xlsx).
 *   3. Sends a Telegram alert to the café's chat/group.
 *   4. Optionally emails the guest an acknowledgement (only if they gave an email).
 *
 * Secrets live in Project Settings → Script properties — NEVER in this file or in the website repo:
 *   TELEGRAM_BOT_TOKEN   token from @BotFather
 *   TELEGRAM_CHAT_ID     chat or group id that should get alerts
 *   OWNER_EMAIL          (optional) also email each booking to this address
 *   GUEST_EMAIL_REPLY_TO (optional) reply-to for guest acknowledgements, default info@oddfellowscafe.co.nz
 *
 * Setup steps are in BOOKING-SETUP.md.
 */

var CFG = {
  TZ: 'Pacific/Auckland',
  SHEET: 'Bookings',
  GROUP_THRESHOLD: 4,       // parties larger than this need notice
  GROUP_NOTICE_HOURS: 24,
  MIN_LEAD_MINUTES: 60,
  SLOT_MINUTES: 30,
  LAST_SLOT_BEFORE_CLOSE: 30,
  ADVANCE_DAYS: 90,
  MAX_ONLINE_PARTY: 12,
  // day-of-week (0 = Sunday) → [open, close] in minutes since midnight. Keep in sync with src/data/site.mjs.
  HOURS: { 1: [450, 900], 2: [450, 900], 3: [450, 900], 4: [450, 900], 5: [450, 900], 6: [510, 840] },
  MAX_PER_HOUR: 20,         // crude flood guard: refuse if this many requests arrived in the last hour
  HEADERS: ['Received (NZ)', 'Ref', 'Status', 'Date', 'Time', 'Guests', 'Name', 'Phone', 'Email', 'Notes', 'Consent', 'Page'],
};

/* ---------------- web app entry points ---------------- */

function doGet() {
  return json_({ ok: true, service: 'oddfellows-booking', note: 'POST only' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    if (data.website) return json_({ ok: true, ref: 'BOT' }); // honeypot filled → silently drop

    var errors = validate_(data);
    if (Object.keys(errors).length) return json_({ ok: false, errors: errors });

    var sheet = sheet_();
    if (recentCount_(sheet) >= CFG.MAX_PER_HOUR) {
      return json_({ ok: false, error: 'We’re getting a lot of requests right now — please call us to book.' });
    }

    var now = new Date();
    var ref = makeRef_(now);
    var row = [
      Utilities.formatDate(now, CFG.TZ, 'yyyy-MM-dd HH:mm'),
      ref,
      'New',
      data.date,
      data.time,
      Number(data.party),
      clean_(data.name, 80),
      clean_(data.phone, 30),
      clean_(data.email, 120),
      clean_(data.notes, 300),
      'Yes',
      clean_(data.page, 200),
    ];
    // Write as plain text (except the guest count) so Sheets/Excel never turn a phone number, time or
    // text starting with "=" into a number, date or formula.
    var r = sheet.getLastRow() + 1;
    var rng = sheet.getRange(r, 1, 1, row.length);
    rng.setNumberFormat('@');
    sheet.getRange(r, 6).setNumberFormat('0');
    rng.setValues([row]);

    var warnings = [];
    try { telegram_(ref, data); } catch (err) { warnings.push('telegram: ' + err); console.error('Telegram failed: ' + err); }
    try { emailOwner_(ref, data); } catch (err) { warnings.push('owner email: ' + err); console.error('Owner email failed: ' + err); }
    try { emailGuest_(ref, data); } catch (err) { warnings.push('guest email: ' + err); console.error('Guest email failed: ' + err); }
    if (warnings.length) sheet.getRange(r, 3).setNote('Alert problem — ' + warnings.join('; '));

    return json_({ ok: true, ref: ref });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'Sorry, something went wrong on our side.' });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

/* ---------------- validation (mirror of src/data/booking-rules.mjs) ---------------- */

function validate_(d) {
  var errors = {};
  var name = String(d.name || '').trim();
  var phone = String(d.phone || '').trim();
  var email = String(d.email || '').trim();
  var party = Number(d.party);
  var notes = String(d.notes || '');

  if (name.length < 2 || name.length > 80) errors.name = 'Please tell us your name.';
  var digits = phone.replace(/[^\d]/g, '');
  if (!/^[\d\s()+\-.]+$/.test(phone) || digits.length < 7 || digits.length > 15) errors.phone = 'Please enter a phone number we can reach you on.';
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120)) errors.email = 'That email address doesn’t look right.';
  if (!isFinite(party) || party % 1 !== 0 || party < 1) errors.party = 'How many people are coming?';
  else if (party > CFG.MAX_ONLINE_PARTY) errors.party = 'For larger groups please call us.';
  if (notes.length > 300) errors.notes = 'Please keep notes under 300 characters.';
  if (!(d.consent === true || d.consent === 'on' || d.consent === 'true')) errors.consent = 'Please tick the box so we can contact you about this booking.';

  var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date || '');
  var tm = /^(\d{2}):(\d{2})$/.exec(d.time || '');
  if (!dm) errors.date = 'Please choose a date.';
  if (!tm) errors.time = 'Please choose a time.';
  if (dm && tm) {
    var y = +dm[1], mo = +dm[2], da = +dm[3], hh = +tm[1], mi = +tm[2];
    var utc = new Date(Date.UTC(y, mo - 1, da));
    if (utc.getUTCFullYear() !== y || utc.getUTCMonth() !== mo - 1 || utc.getUTCDate() !== da || hh > 23 || mi > 59) {
      errors.date = 'Please choose a valid date.';
    } else {
      var dow = utc.getUTCDay();
      var hrs = CFG.HOURS[dow];
      var minutes = hh * 60 + mi;
      var nz = nzNow_();
      var target = Date.UTC(y, mo - 1, da) / 60000 + minutes;
      if (!hrs) errors.date = 'We’re closed on Sundays — please pick another day.';
      else if (Date.UTC(y, mo - 1, da) / 60000 + 1440 <= nz.naive) errors.date = 'That date has already passed.';
      else if (Date.UTC(y, mo - 1, da) / 60000 > nz.dayMin + CFG.ADVANCE_DAYS * 1440) errors.date = 'Bookings open up to ' + CFG.ADVANCE_DAYS + ' days ahead.';
      else if (minutes < hrs[0] || minutes > hrs[1] - CFG.LAST_SLOT_BEFORE_CLOSE || (minutes - hrs[0]) % CFG.SLOT_MINUTES !== 0) errors.time = 'That time is outside our opening hours.';
      else {
        var lead = target - nz.naive;
        if (party > CFG.GROUP_THRESHOLD && lead < CFG.GROUP_NOTICE_HOURS * 60) errors.time = 'For groups over ' + CFG.GROUP_THRESHOLD + ' we need at least ' + CFG.GROUP_NOTICE_HOURS + ' hours’ notice.';
        else if (lead < CFG.MIN_LEAD_MINUTES) errors.time = 'That time is too soon for an online request — please call us.';
      }
    }
  }
  return errors;
}

function nzNow_() {
  var s = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd HH:mm').split(/[- :]/).map(Number);
  var dayMin = Date.UTC(s[0], s[1] - 1, s[2]) / 60000;
  return { dayMin: dayMin, naive: dayMin + s[3] * 60 + s[4] };
}

/* ---------------- storage ---------------- */

function spreadsheet_() {
  // Script created from the Sheet (Extensions → Apps Script): uses that Sheet automatically.
  // Standalone script: set the SHEET_ID script property to the Sheet's id (the long code in its URL).
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

function sheet_() {
  var ss = spreadsheet_();
  var sh = ss.getSheetByName(CFG.SHEET);
  if (!sh) {
    sh = ss.insertSheet(CFG.SHEET);
    sh.appendRow(CFG.HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, CFG.HEADERS.length).setFontWeight('bold').setBackground('#EAE2D6');
    sh.setColumnWidths(1, CFG.HEADERS.length, 130);
    sh.setColumnWidth(10, 280);
    // Status dropdown for staff: New → Confirmed / Declined / Seated / No-show
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(['New', 'Confirmed', 'Declined', 'Cancelled', 'Seated', 'No-show'], true).build();
    sh.getRange(2, 3, 1000, 1).setDataValidation(rule);
  }
  return sh;
}

function recentCount_(sheet) {
  // Rows received in the last hour (timestamps are stored as NZ-local text, which sorts lexically).
  var last = sheet.getLastRow();
  if (last < 2) return 0;
  var from = Math.max(2, last - CFG.MAX_PER_HOUR * 2);
  var vals = sheet.getRange(from, 1, last - from + 1, 1).getValues();
  var since = Utilities.formatDate(new Date(Date.now() - 3600 * 1000), CFG.TZ, 'yyyy-MM-dd HH:mm');
  var n = 0;
  for (var i = 0; i < vals.length; i++) if (String(vals[i][0]) >= since) n++;
  return n;
}

function makeRef_(now) {
  var d = Utilities.formatDate(now, CFG.TZ, 'yyMMdd');
  var n = PropertiesService.getScriptProperties();
  var key = 'seq_' + d;
  var seq = Number(n.getProperty(key) || 0) + 1;
  n.setProperty(key, String(seq));
  return 'OF-' + d + '-' + ('0' + seq).slice(-2);
}

function clean_(v, max) {
  // strip control characters, trim, cap length
  return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

/* ---------------- alerts ---------------- */

function prettyWhen_(d) {
  var p = d.date.split('-').map(Number);
  var dt = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  var days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var t = d.time.split(':').map(Number);
  var h12 = t[0] % 12 === 0 ? 12 : t[0] % 12;
  return days[dt.getUTCDay()] + ' ' + p[2] + ' ' + months[p[1] - 1] + ', ' + h12 + ':' + ('0' + t[1]).slice(-2) + (t[0] >= 12 ? 'pm' : 'am');
}

function esc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function telegram_(ref, d) {
  var props = PropertiesService.getScriptProperties();
  var token = props.getProperty('TELEGRAM_BOT_TOKEN'), chat = props.getProperty('TELEGRAM_CHAT_ID');
  if (!token || !chat) throw new Error('Telegram not configured');
  var party = Number(d.party);
  var big = party > CFG.GROUP_THRESHOLD ? ' 👥 <b>GROUP</b>' : '';
  var text =
    '🪑 <b>New booking request</b> · ' + ref + big + '\n\n' +
    '📅 <b>' + esc_(prettyWhen_(d)) + '</b>\n' +
    '👤 ' + esc_(clean_(d.name, 80)) + ' — <b>' + party + (party === 1 ? ' guest' : ' guests') + '</b>\n' +
    '📞 ' + esc_(String(d.phone).trim()) + '\n' +
    (d.email ? '✉️ ' + esc_(String(d.email).trim()) + '\n' : '') +
    (d.notes ? '📝 ' + esc_(clean_(d.notes, 300)) + '\n' : '') +
    '\nStatus: <b>New</b> — please confirm with the guest.';
  var res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    payload: JSON.stringify({ chat_id: chat, text: text, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  if (res.getResponseCode() !== 200) throw new Error('HTTP ' + res.getResponseCode() + ' ' + res.getContentText().slice(0, 200));
}

function emailOwner_(ref, d) {
  var to = PropertiesService.getScriptProperties().getProperty('OWNER_EMAIL');
  if (!to) return;
  MailApp.sendEmail({
    to: to,
    subject: 'Booking request ' + ref + ' — ' + prettyWhen_(d) + ' · ' + d.party + ' guests',
    body: ['Name: ' + clean_(d.name, 80), 'Phone: ' + d.phone, 'Email: ' + (d.email || '—'), 'When: ' + prettyWhen_(d), 'Guests: ' + d.party, 'Notes: ' + (d.notes || '—'), '', 'Open the Bookings sheet to confirm.'].join('\n'),
  });
}

function emailGuest_(ref, d) {
  if (!d.email) return;
  var reply = PropertiesService.getScriptProperties().getProperty('GUEST_EMAIL_REPLY_TO') || 'info@oddfellowscafe.co.nz';
  MailApp.sendEmail({
    to: String(d.email).trim(),
    replyTo: reply,
    name: 'Oddfellows Café',
    subject: 'We got your booking request (' + ref + ')',
    body: [
      'Hi ' + clean_(d.name, 80).split(' ')[0] + ',',
      '',
      'Thanks for your request for ' + d.party + (Number(d.party) === 1 ? ' person' : ' people') + ' on ' + prettyWhen_(d) + '.',
      'This is not a confirmed booking yet — we’ll confirm by phone or email shortly.',
      '',
      'Reference: ' + ref,
      'Need to change it? Reply to this email or call 022 010 0911.',
      '',
      'Oddfellows Café · 5 Disraeli Street, Addington, Christchurch',
    ].join('\n'),
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- helpers you run by hand from the Apps Script editor ---------------- */

/** Run once after setting the script properties: sends a test message to Telegram. */
function testTelegram() {
  telegram_('OF-TEST-00', { name: 'Test Guest', party: 2, phone: '022 000 0000', date: Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd'), time: '09:00', notes: 'This is only a test — no real booking.' });
}

/** Run once to create the Bookings tab with its headers and status dropdown. */
function setup() { sheet_(); }
