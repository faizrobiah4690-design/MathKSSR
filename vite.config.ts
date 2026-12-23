import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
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
