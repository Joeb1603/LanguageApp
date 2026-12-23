import { execSync } from 'node:child_process';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig, type Plugin } from 'vite';
import { describeBuild, type Build } from './src/version';

/** Which commit this is, for the version on the path screen. A build without git still works: it says "?" and the time tells builds apart. */
const build: Build = (() => {
  try {
    return describeBuild(execSync('git log -1 --format=%H%n%cs%n%s', { encoding: 'utf8' }));
  } catch {
    return { id: String(Date.now()), n: '?', d: new Date().toISOString().slice(0, 10) };
  }
})();

/** Writes the version next to the app, so a running copy can ask the site which one is newest. */
const versionFile: Plugin = {
  name: 'version-file',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify(build) });
  },
};

export default defineConfig({
  define: { __BUILD__: JSON.stringify(build) },
  plugins: [
    react(),
    versionFile,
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
        // Precache everything so the whole app works offline. Not version.json: that must come from the site.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,mp3}'],
        // On Cloudflare 404.html is answered with a 404, which would stop every update from installing.
        globIgnores: ['**/node_modules/**/*', '404.html'],
        // Gives hashed files a revision too, so installing an update always downloads them from the site, never from the
        // browser's own cache, which may hold a wrong answer from the middle of a deploy (Joe, 2026-12-23).
        dontCacheBustURLsMatching: /(?!)/,
        navigateFallback: '/index.html',
        // index.html's own repair needs the page from the site.
        navigateFallbackDenylist: [/[?&]mend=/],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
