import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';
import { createApi } from './api.js';

const api = createApi();
const serve = sirv(fileURLToPath(new URL('../dist', import.meta.url)), {
  etag: true,
  single: false,
  extensions: ['html'],
  setHeaders(response, pathname) {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (pathname.endsWith('.ico')) {
      response.setHeader('Content-Type', 'image/x-icon');
    }
  },
});

const legacyRedirects = {
  '/life-groups-1': '/reconnect.html',
  '/life-groups': '/reconnect.html',
  '/connect': '/reconnect.html',
  '/groups': '/reconnect.html',
  '/about': '/who-we-are.html',
  '/about-us': '/who-we-are.html',
  '/visit': '/plan-your-visit.html',
  '/contact': '/plan-your-visit.html',
  '/contact-us': '/plan-your-visit.html',
  '/music': '/rebrand-school-of-music.html',
  '/women': '/efflorescence.html',
};

createServer((request, response) => {
  api(request, response, () => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      return response.end('Method not allowed.');
    }
    const parsed = new URL(request.url || '/', 'http://localhost');
    const cleanPath = parsed.pathname.length > 1 ? parsed.pathname.replace(/\/+$/, '') : parsed.pathname;
    if (Object.hasOwn(legacyRedirects, cleanPath)) {
      response.writeHead(301, { Location: legacyRedirects[cleanPath] + parsed.search });
      return response.end();
    }
    if (cleanPath !== parsed.pathname) {
      response.writeHead(301, { Location: cleanPath + parsed.search });
      return response.end();
    }
    serve(request, response, () => {
      response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | ReBrand House</title><body style="font-family:DM Sans,system-ui,sans-serif;padding:60px 24px;text-align:center;background:#f3f3f0;color:#080808"><h1>Page not found</h1><p>Let’s get you back to ReBrand House.</p><a href="/" style="display:inline-block;margin-top:12px;padding:14px 22px;background:#080808;color:#fff;text-decoration:none;font-weight:700">Return home →</a></body></html>');
    });
  }).catch(() => {
    if (!response.headersSent) response.writeHead(500);
    response.end('Something went wrong. Please try again.');
  });
}).listen(Number(process.env.PORT || 3000), process.env.HOST || '0.0.0.0', () => {
  console.log(`ReBrand House is listening on port ${process.env.PORT || 3000}`);
});
