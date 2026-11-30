/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Static, offline-first web app. No server: hosting only serves files (requirements §5).
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff,woff2,svg,png,json,mp3}'],
        // Recorded voice (public/voice, ~70 MB per voice) is not precached: each sentence is kept the first time it
        // plays, so lessons a child has heard read aloud offline afterwards. Anything else falls back to the device voice.
        globIgnores: ['voice/**'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/voice\/[a-z]+\/[0-9a-z]+\.mp3$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'pip-voice', expiration: { maxEntries: 20000 }, rangeRequests: true, cacheableResponse: { statuses: [0, 200] } },
          },
          {
            urlPattern: ({ url }) => /\/voice\/[a-z]+\/keys\.json$/.test(url.pathname),
            // Network first: after an update the new list is used at once (a stale list would send newly recorded
            // lines to the device voice); offline, the cached list is used.
            handler: 'NetworkFirst',
            options: { cacheName: 'pip-voice-keys', networkTimeoutSeconds: 3 },
          },
        ],
      },
      manifest: {
        name: 'Pip & Logic',
        short_name: 'Pip & Logic',
        description: 'Logic, code and AI literacy for ages 3 to 15. Works offline.',
        theme_color: '#FCFBF7',
        background_color: '#FCFBF7',
        display: 'standalone',
        orientation: 'any',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }],
      },
    }),
  ],
  // Sprint 7: split the eager bundle so no chunk passes 500 kB (all chunks stay in the precache, so offline is unchanged).
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/, priority: 50 },
            { name: 'content-sprouts', test: /src[\\/]content[\\/]sprouts/, priority: 40 },
            { name: 'content-builders', test: /src[\\/]content[\\/]builders/, priority: 40 },
            { name: 'content-labs', test: /src[\\/]content[\\/]labs/, priority: 40 },
            { name: 'content', test: /src[\\/]content[\\/]/, priority: 30 },
            { name: 'lessons', test: /src[\\/](lessons|engines)[\\/]/, priority: 20 },
          ],
        },
      },
    },
  },
  // Demo sharing: Vite only answers requests for localhost/LAN hosts; also allow Cloudflare quick-tunnel links
  // (`cloudflared tunnel --url http://localhost:4173`, see README "Sharing a demo link").
  server: { allowedHosts: ['.trycloudflare.com'] },
  preview: { allowedHosts: ['.trycloudflare.com'] },
  test: { environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'] },
});
