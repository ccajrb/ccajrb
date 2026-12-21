import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    publicDir: false as const,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'prepare-asistente-educativo-subfolder-output',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) return;
          const outDir = path.resolve(import.meta.dirname, 'dist-asistente-educativo');
          const builtHtml = path.join(outDir, 'asistente-educativo.html');
          const targetHtml = path.join(outDir, 'index.html');
          if (fs.existsSync(builtHtml)) {
            fs.renameSync(builtHtml, targetHtml);
          }
          const htaccessPath = path.join(outDir, '.htaccess');
          fs.writeFileSync(
            htaccessPath,
            'DirectoryIndex index.html\nOptions -Indexes\n',
            'utf8'
          );
        },
      },
    ],
    build: {
      outDir: path.resolve(import.meta.dirname, 'dist-asistente-educativo'),
      emptyOutDir: true,
      target: 'es2020',
      cssTarget: 'chrome80',
      assetsInlineLimit: 1024 * 64,
      rollupOptions: {
        input: path.resolve(import.meta.dirname, 'asistente-educativo.html'),
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
  };
});
