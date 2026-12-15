import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root,
  plugins: [tailwindcss(), react()],
  server: {
    host: '127.0.0.1',
    port: Number(process.env.MASON_PORT ?? 4173),
    strictPort: false,
  },
  build: {
    outDir: resolve(root, 'dist/showcase'),
    emptyOutDir: true,
  },
});
