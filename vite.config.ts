import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import jetVitePlugin from '@jet-admin/jet-vite-plugin';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [jetVitePlugin(), react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    allowedHosts: true,
  },
});
