import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration: React plugin + a relative base so the production
// build can be opened from any sub-folder or static host.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, open: true },
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 4000,
  },
});
