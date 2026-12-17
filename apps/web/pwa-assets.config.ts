import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Generates the PWA and Apple touch icons from public/favicon.svg at build time.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#5bb8ff' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#5bb8ff' } },
  },
  images: ['public/favicon.svg'],
});
