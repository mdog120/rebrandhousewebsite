import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import { createApi } from './server/api.js';

export default defineConfig(({ mode }) => ({
  plugins: [{
    name: 'rebrand-api',
    configureServer(server) {
      server.middlewares.use(createApi({ env: { ...loadEnv(mode, process.cwd(), ''), ...process.env } }));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createApi({ env: { ...loadEnv(mode, process.cwd(), ''), ...process.env } }));
    },
  }],
  build: {
    rolldownOptions: {
      input: readdirSync(import.meta.dirname)
        .filter((file) => file.endsWith('.html'))
        .map((file) => resolve(import.meta.dirname, file)),
    },
  },
}));
