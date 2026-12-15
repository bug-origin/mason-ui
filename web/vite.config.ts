import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: {
        index: resolve(root, 'src/index.ts'),
        core: resolve(root, 'src/core/index.ts'),
        provider: resolve(root, 'src/entries/provider.ts'),
        button: resolve(root, 'src/components/Button.tsx'),
        surface: resolve(root, 'src/components/Surface.tsx'),
        layout: resolve(root, 'src/entries/layout.ts'),
        field: resolve(root, 'src/entries/field.ts'),
        dates: resolve(root, 'src/entries/dates.ts'),
        collections: resolve(root, 'src/entries/collections.ts'),
        overlays: resolve(root, 'src/entries/overlays.ts'),
        controls: resolve(root, 'src/entries/controls.ts'),
        feedback: resolve(root, 'src/entries/feedback.ts'),
        navigation: resolve(root, 'src/entries/navigation.ts'),
        toolbar: resolve(root, 'src/entries/toolbar.ts'),
        workbench: resolve(root, 'src/workbench/index.ts'),
        theme: resolve(root, 'src/theme.ts'),
        motion: resolve(root, 'src/motion.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        'react-aria-components',
        'motion',
        'motion/react',
        'lucide-react',
        'tailwind-merge',
      ],
    },
  },
});
