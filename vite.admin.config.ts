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
        name: 'prepare-admin-subfolder-output',
        apply: 'build' as const,
        closeBundle(error?: Error): void {
          if (error) return;
          const outDir = path.resolve(import.meta.dirname, 'dist-admin');
          const builtHtml = path.join(outDir, 'admin.html');
          const targetHtml = path.join(outDir, 'index.html');
          if (fs.existsSync(builtHtml)) {
            fs.renameSync(builtHtml, targetHtml);
          }
          const htaccessPath = path.join(outDir, '.htaccess');
          fs.writeFileSync(
            htaccessPath,
            [
              'DirectoryIndex index.html',
              'Options -Indexes',
              '<IfModule mod_mime.c>',
              '  AddType application/javascript .mjs',
              '</IfModule>',
              '<IfModule mod_headers.c>',
              '  <FilesMatch "\\.(html|htm)$">',
              '    Header set Cache-Control "no-cache, no-store, must-revalidate"',
              '    Header set Pragma "no-cache"',
              '    Header set Expires "0"',
              '  </FilesMatch>',
              '</IfModule>',
              '',
            ].join('\n'),
            'utf8'
          );
        },
      },
    ],
    build: {
      outDir: path.resolve(import.meta.dirname, 'dist-admin'),
      emptyOutDir: true,
      target: 'es2020',
      cssTarget: 'chrome80',
      rollupOptions: {
        input: path.resolve(import.meta.dirname, 'admin.html'),
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
  };
});
