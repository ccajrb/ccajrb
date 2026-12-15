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
    // Preserve comments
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

    // Preserve strings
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

    // Detect @layer ... { ... } or @layer ...;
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
    plugins: [
      react(),
      tailwindcss(),
      // Downgrade Tailwind v4 modern CSS features (oklch/oklab, "in oklab" gradients, @layer)
      // so older browsers on school computers (e.g. Windows 7/8 Chrome 80-110) render all dark backgrounds and colors cleanly.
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
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      target: 'es2020',
      cssTarget: 'chrome80',
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
