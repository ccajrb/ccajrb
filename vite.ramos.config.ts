import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function unwrapCssLayers(input: string): string {
  let out = '';
  let i = 0;
  const len = input.length;

  while (i < len) {
    if (input[i] === '/' && input[i + 1] === '*') {
      const end = input.indexOf('*/', i + 2);
      if (end === -1) {
        out += input.slice(i);
        break;
      }
      out += input.slice(i, end + 2);
      i = end + 2;
      continue;
    }

    if (input[i] === '"' || input[i] === "'") {
      const quote = input[i];
      let j = i + 1;
      while (j < len) {
        if (input[j] === '\\') {
          j += 2;
          continue;
        }
        if (input[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      out += input.slice(i, j);
      i = j;
      continue;
    }

    if (
      input.startsWith('@layer', i) &&
      (i + 6 >= len || /\s|\{/.test(input[i + 6]))
    ) {
      let j = i + 6;
      while (j < len && input[j] !== '{' && input[j] !== ';') {
        j++;
      }
      if (j < len && input[j] === ';') {
        i = j + 1;
        continue;
      }
      if (j < len && input[j] === '{') {
        let depth = 1;
        let k = j + 1;
        while (k < len && depth > 0) {
          if (input[k] === '/' && input[k + 1] === '*') {
            const endC = input.indexOf('*/', k + 2);
            k = endC === -1 ? len : endC + 2;
            continue;
          }
          if (input[k] === '"' || input[k] === "'") {
            const q = input[k];
            k++;
            while (k < len) {
              if (input[k] === '\\') {
                k += 2;
                continue;
              }
              if (input[k] === q) {
                k++;
                break;
              }
              k++;
            }
            continue;
          }
          if (input[k] === '{') depth++;
          else if (input[k] === '}') depth--;
          k++;
        }
        const inner = input.slice(j + 1, k - 1);
        out += unwrapCssLayers(inner);
        i = k;
        continue;
      }
    }

    out += input[i];
    i++;
  }

  return out;
}

export default defineConfig(() => {
  return {
    publicDir: false,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'legacy-browser-css-compat',
        apply: 'build',
        enforce: 'post',
        async generateBundle(_options, bundle) {
          let lightningTransform:
            | ((opts: {
                filename: string;
                code: Buffer;
                minify?: boolean;
                targets?: Record<string, number>;
              }) => {code: Uint8Array})
            | null = null;
          try {
            const mod = await import('lightningcss');
            if (typeof mod?.transform === 'function') {
              lightningTransform = mod.transform;
            }
          } catch {
            // Optional fallback if lightningcss is unavailable
          }

          for (const [fileName, asset] of Object.entries(bundle)) {
            if (
              asset.type === 'asset' &&
              fileName.endsWith('.css') &&
              typeof asset.source === 'string'
            ) {
              let css = unwrapCssLayers(asset.source);
              css = css.replace(
                /(--tw-gradient-position\s*:[^;}]*?)\s+in\s+(?:oklab|oklch|srgb|hsl|lab|lch)(?=[;}])/gi,
                '$1',
              );

              if (lightningTransform) {
                try {
                  const res = lightningTransform({
                    filename: fileName,
                    code: Buffer.from(css, 'utf8'),
                    minify: true,
                    targets: {
                      chrome: 80 << 16,
                      edge: 80 << 16,
                      firefox: 78 << 16,
                      safari: 13 << 16,
                    },
                  });
                  css = Buffer.from(res.code).toString('utf8');
                  css = css.replace(
                    /(--tw-gradient-position\s*:[^;}]*?)\s+in\s+(?:oklab|oklch|srgb|hsl|lab|lch)(?=[;}])/gi,
                    '$1',
                  );
                } catch {
                  // Keep unwrapped & gradient-fixed CSS if lightningcss throws
                }
              }

              asset.source = css;
            }
          }
        },
      },
      {
        name: 'prepare-ramos-domain-output',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const outDir = path.resolve(import.meta.dirname, 'dist-ramos');
          const builtHtml = path.join(outDir, 'ramos.html');
          const targetHtml = path.join(outDir, 'index.html');
          if (fs.existsSync(builtHtml)) {
            fs.renameSync(builtHtml, targetHtml);
          }

          // Copy only the assets required by Ramos Arizpe (zero Saltillo files, fast upload)
          const requiredFiles = [
            'assets/aistudio/logo_cobara_9aa61355.jpeg',
            'assets/videos/por_que_inscribirte.mp4',
            'assets/videos/por_que_inscribirte_poster.jpg',
            'assets/images/comunidad_1.jpg',
            'assets/images/mod_presencial.jpg',
            'assets/images/mod_linea.jpg',
            'assets/images/mod_dos_anos.jpg',
            'assets/images/esp_capturista.jpg',
            'assets/images/esp_ingles.jpg',
            'assets/images/esp_computadoras.jpg',
            'assets/images/esp_asistente_edu.jpg',
            'assets/images/esp_contabilidad.jpg',
          ];
          for (const rel of requiredFiles) {
            const srcFile = path.resolve(import.meta.dirname, 'public', rel);
            const dstFile = path.join(outDir, rel);
            if (fs.existsSync(srcFile)) {
              fs.mkdirSync(path.dirname(dstFile), {recursive: true});
              fs.copyFileSync(srcFile, dstFile);
            }
          }

          const htaccessPath = path.join(outDir, '.htaccess');
          fs.writeFileSync(
            htaccessPath,
            [
              'DirectoryIndex index.html',
              'Options -Indexes',
              '<IfModule mod_rewrite.c>',
              '  RewriteEngine On',
              '  RewriteCond %{REQUEST_FILENAME} !-f',
              '  RewriteCond %{REQUEST_FILENAME} !-d',
              '  RewriteRule ^ index.html [L]',
              '</IfModule>',
              '',
            ].join('\n'),
            'utf8',
          );
        },
      },
    ],
    build: {
      outDir: path.resolve(import.meta.dirname, 'dist-ramos'),
      emptyOutDir: true,
      target: 'es2020',
      cssTarget: 'chrome80',
      rollupOptions: {
        input: path.resolve(import.meta.dirname, 'ramos.html'),
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
  };
});
