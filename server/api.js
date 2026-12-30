import nodemailer from 'nodemailer';
import { XMLParser } from 'fast-xml-parser';

const recipient = 'life@rebrandhouse.org';
const channelId = 'UCEInbIcfUmrRmKZQLd2a2zQ';
const parser = new XMLParser({ ignoreAttributes: false });
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export function parseLatestVideo(xml) {
  if (/<!DOCTYPE/i.test(xml)) throw new Error('Unexpected feed format');
  const feed = parser.parse(xml).feed;
  const entries = Array.isArray(feed?.entry) ? feed.entry : [feed?.entry];
  const videos = entries.filter(Boolean).map((entry) => ({
    videoId: String(entry['yt:videoId'] || ''),
    title: String(entry.title || ''),
    published: String(entry.published || ''),
    description: String(entry['media:group']?.['media:description'] || ''),
  })).filter((video) => /^[\w-]{11}$/.test(video.videoId)
    && video.title && Number.isFinite(Date.parse(video.published)));
  videos.sort((first, second) => Date.parse(second.published) - Date.parse(first.published));
  if (!videos.length) throw new Error('No published video found');
  return videos[0];
}

export function createApi({ env = process.env, fetchImpl = fetch, mailTransport } = {}) {
  const attempts = new Map();
  let cachedVideo;
  let cachedAt = 0;
  let pendingVideo;
  const mailReady = Boolean(mailTransport || (env.SMTP_HOST && env.SMTP_USER
    && env.SMTP_PASS && env.SMTP_FROM));
  const transport = mailTransport || (mailReady ? nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 587),
    secure: Number(env.SMTP_PORT || 587) === 465,
    requireTLS: true,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 10000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  }) : null);

  const reply = (response, status, data) => {
    response.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(JSON.stringify(data));
  };

  const loadVideo = async () => {
    if (cachedVideo && Date.now() - cachedAt < 300000) return cachedVideo;
    if (!pendingVideo) {
      pendingVideo = (async () => {
        const response = await fetchImpl(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
          signal: AbortSignal.timeout(8000),
          headers: { Accept: 'application/atom+xml' },
        });
        if (!response.ok) throw new Error('Video feed unavailable');
        cachedVideo = parseLatestVideo(await response.text());
        cachedAt = Date.now();
        return cachedVideo;
      })().finally(() => { pendingVideo = null; });
    }
    return pendingVideo;
  };

  return async (request, response, next = () => {}) => {
    const path = request.url.split('?')[0];
    if (!path.startsWith('/api/')) return next();
    if (path === '/api/latest-video' && request.method === 'GET') {
      try {
        return reply(response, 200, { video: await loadVideo(), stale: false });
      } catch {
        return cachedVideo
          ? reply(response, 200, { video: cachedVideo, stale: true })
          : reply(response, 503, { error: 'The latest upload is temporarily unavailable.' });
      }
    }
    if (path === '/api/contact-status' && request.method === 'GET') {
      return reply(response, 200, { ready: mailReady });
    }
    if (path !== '/api/contact') return reply(response, 404, { error: 'Not found.' });
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      return reply(response, 405, { error: 'Please use the contact form to send your request.' });
    }
    if (!String(request.headers['content-type']).startsWith('application/json')) {
      return reply(response, 415, { error: 'Please submit the form as JSON.' });
    }
    const origin = request.headers.origin;
    if (origin) {
      try {
        if (new URL(origin).host !== request.headers.host) {
          return reply(response, 403, { error: 'Please submit this form from our website.' });
        }
      } catch {
        return reply(response, 403, { error: 'Invalid request origin.' });
      }
    }
    const now = Date.now();
    for (const [address, attempt] of attempts) {
      if (attempt.expires <= now) attempts.delete(address);
    }
    const address = request.socket.remoteAddress || 'unknown';
    const attempt = attempts.get(address) || { count: 0, expires: now + 600000 };
    attempt.count += 1;
    attempts.set(address, attempt);
    if (attempt.count > 20) {
      response.setHeader('Retry-After', String(Math.ceil((attempt.expires - now) / 1000)));
      return reply(response, 429, { error: 'Please wait a few minutes before trying again.' });
    }
    try {
      let body = '';
      for await (const chunk of request) {
        body += chunk;
        if (Buffer.byteLength(body) > 16000) {
          return reply(response, 413, { error: 'Your message is too long.' });
        }
      }
      const data = JSON.parse(body);
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return reply(response, 400, { error: 'Please check your form details.' });
      }
      if (data.website) return reply(response, 400, { error: 'Please leave the website field empty.' });
      const name = typeof data.name === 'string' ? data.name.trim() : '';
      const email = typeof data.email === 'string' ? data.email.trim() : '';
      const phone = typeof data.phone === 'string' ? data.phone.trim() : '';
      const message = typeof data.message === 'string' ? data.message.trim() : '';
      const type = data.type === 'newsletter' ? 'newsletter' : 'contact';
      if (!name || name.length > 100 || /[\r\n]/.test(name)
        || !emailPattern.test(email) || email.length > 254
        || phone.length > 40 || /[\r\n]/.test(phone)
        || message.length > 4000 || (type === 'contact' && !message)
        || data.consent !== true) {
        return reply(response, 400, { error: 'Please enter your name, a valid email, your message, and consent to be contacted.' });
      }
      if (!mailReady) {
        return reply(response, 503, { error: 'Online sending is not available yet. Please email life@rebrandhouse.org or call (682) 747-6388.' });
      }
      const result = await transport.sendMail({
        from: env.SMTP_FROM || recipient,
        to: recipient,
        replyTo: { name, address: email },
        subject: type === 'newsletter' ? 'Website: email updates signup request' : 'Website: visit or contact request',
        text: [
          `Request: ${type}`, `Name: ${name}`, `Email: ${email}`,
          `Phone: ${phone || 'Not provided'}`, '', message,
          '', 'The visitor consented to a response by email.',
          type === 'newsletter' ? 'They requested church email updates. Please confirm enrollment and provide an unsubscribe option.' : '',
        ].join('\n'),
      });
      if (!result.accepted?.some((accepted) => String(accepted).toLowerCase() === recipient)) {
        throw new Error('Recipient not accepted');
      }
      return reply(response, 200, { message: type === 'newsletter'
        ? 'Your signup request has been sent. Our team will confirm your email updates.'
        : 'Your message has been sent to our team. We look forward to connecting with you.' });
    } catch (error) {
      return reply(response, error instanceof SyntaxError ? 400 : 502, {
        error: error instanceof SyntaxError ? 'Please check your form details.'
          : 'We could not send your request. Please try again or email life@rebrandhouse.org directly.',
      });
    }
  };
}
