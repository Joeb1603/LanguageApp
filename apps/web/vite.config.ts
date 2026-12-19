import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Icons come from pwa-assets.config.ts and are added to the manifest and <head>.
      pwaAssets: { config: true, overrideManifestIcons: true, injectThemeColor: false },
      manifest: {
        name: 'toki pona',
        short_name: 'toki pona',
        description: 'Learn toki pona entirely in toki pona, with pictures and pronunciation spellings.',
        lang: 'tok',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#5bb8ff',
        theme_color: '#5bb8ff',
      },
      workbox: {
        // Precache everything so the whole app works offline.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,mp3}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
