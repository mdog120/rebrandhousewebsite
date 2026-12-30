import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';
import { createApi } from './api.js';

const api = createApi();
const serve = sirv(fileURLToPath(new URL('../dist', import.meta.url)), {
  etag: true,
  single: false,
  setHeaders(response) {
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  },
});

createServer((request, response) => {
  api(request, response, () => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      return response.end('Method not allowed.');
    }
    serve(request, response, () => {
      response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end('<!doctype html><html lang="en"><title>Page not found | ReBrand House</title><h1>Page not found</h1><p><a href="/">Return to ReBrand House</a></p></html>');
    });
  }).catch(() => {
    if (!response.headersSent) response.writeHead(500);
    response.end('Something went wrong. Please try again.');
  });
}).listen(Number(process.env.PORT || 3000), process.env.HOST || '0.0.0.0', () => {
  console.log(`ReBrand House is listening on port ${process.env.PORT || 3000}`);
});
