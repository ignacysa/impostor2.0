import { svelte } from '@sveltejs/vite-plugin-svelte';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

// Defence in depth for the packaged app; mainly enforces "no network at runtime" (connect-src).
// script-src allows 'unsafe-inline' because Capacitor 9 injects its bridge as an inline
// <script> on old WebViews without DOCUMENT_START_SCRIPT; connect-src still blocks the network.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

// Build-only: the dev server injects inline styles and talks to the HMR WebSocket, which
// this policy would block, so `npm run dev` stays without a CSP.
function contentSecurityPolicy(): Plugin {
  return {
    name: 'impostor-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: CONTENT_SECURITY_POLICY },
        injectTo: 'head-prepend',
      },
    ],
  };
}

export default defineConfig({
  plugins: [svelte(), contentSecurityPolicy()],
  // Capacitor serves the bundle from local files, so asset URLs must be relative.
  base: './',
  build: {
    outDir: 'dist',
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
  },
});
