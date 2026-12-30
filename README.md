# ReBrand House website

## Local preview

Use Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

Vite serves the pages and the `/api` routes together. The original page layouts and photo assets are retained. Ministry themes are in `src/ministry.css`; the RH Kids matching game is in `src/kids-game.js`.

## Production

```sh
npm run build
npm start
```

Run this site on hosting that supports a persistent Node.js server. Uploading only `dist` to static hosting will not provide the contact API or video metadata API. `npm start` serves both `dist` and the APIs on `PORT` (default 3000). Forward the original Host header if using a reverse proxy. No domain or DNS settings have been changed.

## Email delivery

Copy `.env.example` to `.env` locally, or set the same server-side variables in the hosting dashboard. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` using the church email provider's authenticated sending settings. `SMTP_FROM` must be an address the provider permits you to send from. Port 465 uses implicit TLS; other ports require STARTTLS. Credentials stay on the server and must never be committed or shared in chat.

All contact and email-update requests are delivered to **life@rebrandhouse.org**. The visitor's email is used as Reply-To. Email-update requests ask the church team to confirm enrollment; this does not maintain or automate a mailing list. Neither form opts visitors into SMS. If mail settings are absent, the site disables online sending and displays the direct email and phone alternatives. No success is displayed unless the mail server accepts the recipient.

Before launch, verify a real contact request and an email-update request arrive in the church inbox, check Reply-To, and confirm the team’s subscription/unsubscribe process. Local tests used a mock transport and did not send emails. Some email providers require OAuth or an app password rather than the normal account password.

## Automatic YouTube uploads

The homepage requests `/api/latest-video`, which reads the public YouTube channel feed, selects the newest published upload, and caches it for five minutes. The title, description, publication date, player, and YouTube link update together. The page rechecks every five minutes while visible. This includes Shorts, worship uploads, and teachings, as requested; it does not filter to Sunday sermons. No YouTube API key is required.

If the feed is temporarily unavailable, the player falls back to the channel's automatically maintained uploads playlist. Uploaded videos must be public and allow embedding. The public feed was retrieved and the latest matching video was verified in the local preview.

## Other integrations

- The live Google Calendar is embedded in a collapsible agenda beneath regular service times, avoiding client-side feed/CORS and recurrence problems. Calendar owners remain responsible for public visibility and event accuracy.
- Music-school enrollment continues to use the published Google Form.
- Giving links continue to use the church's existing providers. Zelle copies the recipient email instead of opening an unrelated email draft.
- Contact and newsletter controls no longer depend on the old GoDaddy website forms.

Documentation references: [Nodemailer SMTP](https://nodemailer.com/smtp), [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser), [sirv](https://github.com/lukeed/sirv).
