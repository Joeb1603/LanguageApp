import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Tests don't need the PWA plugin.
export default defineConfig({
  plugins: [react()],
  test: { environment: 'node' },
});
