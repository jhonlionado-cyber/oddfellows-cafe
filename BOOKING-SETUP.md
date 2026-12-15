# Booking setup — Google Sheet + Telegram alert

When a guest sends a booking request on `/book/`, this happens automatically:

1. The request is checked again on the server (opening hours, notice for groups, valid phone…).
2. A new row is added to your **Google Sheet** (open it in Excel any time: *File → Download → Microsoft Excel .xlsx*).
3. **Telegram** sends your team a message like:

   > 🪑 **New booking request** · OF-261215-01
   > 📅 **Fri 18 Dec, 9:00am**
   > 👤 Sam Rivers — **2 guests**
   > 📞 022 123 4567

4. (Optional) the guest gets a "we got your request" email, and you get an email copy.

Until you finish these steps, `/book/` shows a safe fallback ("Book by email or phone") — nothing breaks.

It is free. It uses your own Google account and a free Telegram bot. Allow about 15 minutes.

---

## 1. Make the Google Sheet

1. Go to <https://sheets.new> (signed in with the café's Google account).
2. Name it **Oddfellows Bookings**.

## 2. Add the booking script

1. In the sheet: **Extensions → Apps Script**.
2. Delete the sample code, then paste **everything** from [`integrations/booking-apps-script.gs`](integrations/booking-apps-script.gs).
3. Click **Save** (disk icon).

## 3. Make the Telegram bot

1. In Telegram, open **@BotFather** → send `/newbot` → pick a name and a username ending in `bot`.
2. BotFather replies with a **token** like `123456789:AAH…`. Keep it secret — anyone with it can send messages as your bot.
3. Create a Telegram **group** for the team (e.g. "Oddfellows Bookings") and **add your bot** to it. (A private chat with the bot also works: just press *Start* on the bot.)
4. Send any message in the group. Then open this link in a browser, with your token in place of `<TOKEN>`:
   `https://api.telegram.org/bot<TOKEN>/getUpdates`
5. Find `"chat":{"id":-100…` — that number (including the minus sign) is your **chat id**.

## 4. Save the secrets in the script (not in the website)

In Apps Script: **Project Settings (gear icon) → Script properties → Add script property**:

| Property | Value |
|---|---|
| `TELEGRAM_BOT_TOKEN` | the token from BotFather |
| `TELEGRAM_CHAT_ID` | the chat id (e.g. `-1001234567890`) |
| `OWNER_EMAIL` | *(optional)* email that should also get every booking |

## 5. Test the alert

1. In the Apps Script editor pick the function **`setup`** and press **Run**. Allow the permissions it asks for (Google shows an "unverified app" screen because it is *your own* script: *Advanced → Go to … → Allow*). This creates the **Bookings** tab.
2. Pick **`testTelegram`** and press **Run**. A test message should arrive in Telegram within seconds.

## 6. Publish it as a web app

1. **Deploy → New deployment → ⚙ → Web app**.
2. *Execute as:* **Me**. *Who has access:* **Anyone**.
3. **Deploy**, then copy the **Web app URL** (ends in `/exec`).

> If you ever change the script, use **Deploy → Manage deployments → ✏ → New version** — otherwise the old code keeps running.

## 7. Connect it to the website

1. Render dashboard → the **oddfellowscafe** service → **Environment**.
2. Add `BOOKING_ENDPOINT` = the Web app URL → **Save**. Render rebuilds in about 2 minutes.
3. Open `/book/`, make a test booking, and check the Sheet and Telegram.

## Using the sheet

- Each row has a **Status** dropdown: *New → Confirmed / Declined / Cancelled / Seated / No-show*. Change it after you call the guest.
- Hovering a red-corner **Status** cell shows if an alert (Telegram/email) failed for that row.
- Guests are told it is a **request** — it is not confirmed until you reply to them.

## What protects it

- Nothing secret is in the website or its GitHub repo; the bot token lives only in Script properties.
- Bots are blocked by a hidden field, and the script refuses more than 20 requests an hour (it then asks people to phone).
- Everything is re-checked on the server; text is stored as plain text so a guest can't inject a spreadsheet formula.

## Privacy

The Sheet holds guests' names and phone numbers. Share it only with staff who need it, and delete old rows when you no longer need them (NZ Privacy Act: keep only what you need, only as long as you need it).

## Limits (free Google account)

About 100 emails a day from Apps Script (the Sheet and Telegram have no practical limit for a café). If you don't need guest emails, leave `email` optional — it already is.

## Test the rules locally

```bash
npm run test:booking
```

Runs 33 checks that the form's rules and the Apps Script's rules give the same answers.
