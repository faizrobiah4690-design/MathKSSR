import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { ROUTE_SEO, SITE_URL, seoForRoute } from './src/data/seo';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';


function seoRouteShells(): Plugin {
  return {
    name: 'kiracerdas-seo-route-shells',
    apply: 'build',
    closeBundle() {
      const dist = join(process.cwd(), 'dist');
      const index = readFileSync(join(dist, 'index.html'), 'utf8');
      const paths = [
        ...ROUTE_SEO.map((r) => r.path).filter((r) => r !== '/'),
        ...Array.from({ length: 6 }, (_, y) => Array.from({ length: 8 }, (_, c) => `/chapter/y${y + 1}-c${c + 1}`)).flat(),
        ...['place-value','fractions','ringgit','clock','measurement','geometry','coordinates-ratio','data-probability'].map((id) => `/labs/${id}`),
      ];
      const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      for (const path of paths) {
        const seo = seoForRoute(path);
        const url = `${SITE_URL}${path}/`;
        let html = index
          .replace(/<title>[^<]*<\/title>/, `<title>${esc(seo.title.bm)}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(seo.description.bm)}$2`)
          .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
          .replace(/(<link rel="alternate" hreflang="ms-MY" href=")[^"]*(")/, `$1${url}?lang=bm$2`)
          .replace(/(<link rel="alternate" hreflang="en" href=")[^"]*(")/, `$1${url}?lang=en$2`)
          .replace(/(<link rel="alternate" hreflang="x-default" href=")[^"]*(")/, `$1${url}$2`)
          .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
          .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(seo.title.bm)}$2`)
          .replace(/(<meta property="og:description"\s+content=")[^"]*(")/, `$1${esc(seo.description.bm)}$2`)
          .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(seo.title.bm)}$2`)
          .replace(/(<meta name="twitter:description"\s+content=")[^"]*(")/, `$1${esc(seo.description.bm)}$2`)
          .replace('</head>', '    <script src="/route-redirect.js"></script>\n  </head>');
        const dir = join(dist, path);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, 'index.html'), html);
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), seoRouteShells()],
  build: {
    modulePreload: {
      resolveDependencies(_filename, deps) {
        return deps.filter((dep) => {
          if (dep.endsWith('.css')) return true;
          const base = dep.replace(/\\/g, '/').split('/').pop() ?? '';
          if (base.startsWith('phaser-vendor')) return false;
          if (base.startsWith('three-vendor')) return false;
          if (/^year[1-6]-/.test(base)) return false;
          return /^(react-vendor|icons-vendor|index)-/.test(base);
        });
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('/node_modules/three/')) {
            return 'three-vendor';
          }
          if (normalized.includes('/node_modules/phaser/')) {
            return 'phaser-vendor';
          }
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(normalized)) {
            return 'react-vendor';
          }
          if (normalized.includes('/node_modules/lucide-react/')) {
            return 'icons-vendor';
          }
          return undefined;
        },
      },
    },
  },
});
