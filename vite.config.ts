import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  base: './',
  // Samsung 2021 TVs run Chromium 76, the oldest engine we support.
  build: { target: 'chrome76', cssTarget: 'chrome76' },
  // Unit tests for the TV app only; backend/ has its own runner.
  test: { include: ['tests/unit/**/*.test.ts'] },
  // Development only: the local sign-in server (backend/), so a phone needs just one address.
  server: {
    proxy: {
      '/demo-ic-tv': 'http://127.0.0.1:5001',
      '/identitytoolkit.googleapis.com': 'http://127.0.0.1:9099',
      '/securetoken.googleapis.com': 'http://127.0.0.1:9099',
    },
  },
});
