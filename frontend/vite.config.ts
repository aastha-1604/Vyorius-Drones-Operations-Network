import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // Same-origin requests: Vite forwards these paths to Express.
    proxy: {
      '/api': 'http://127.0.0.1:5000',
      '/legacy-dashboard': 'http://127.0.0.1:5000'
    }
  }
});
