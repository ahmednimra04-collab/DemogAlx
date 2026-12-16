import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import checker from 'vite-plugin-checker';

// ----------------------------------------------------------------------

const srcDir = fileURLToPath(new URL('./src', import.meta.url));
const nodeModulesDir = fileURLToPath(new URL('./node_modules', import.meta.url));
const apiProxyTarget = process.env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:5000';

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    ...(command === 'serve'
      ? [
          checker({
            overlay: false,
            eslint: {
              lintCommand: 'eslint "./src/**/*.{js,jsx,ts,tsx}"',
            },
          }),
        ]
      : []),
  ],
  define: {
    global: 'globalThis',
  },
  resolve: {
    alias: [
      {
        find: /^~(.+)/,
        replacement: path.join(nodeModulesDir, '$1'),
      },
      {
        find: /^src\/(.+)$/,
        replacement: `${srcDir}/$1`,
      },
    ],
  },
  server: {
    port: 3030,
    proxy: {
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 3030,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return undefined;
          }
          if (id.includes('@mui') || id.includes('@emotion')) {
            return 'mui';
          }
          if (id.includes('apexcharts')) {
            return 'charts';
          }
          if (id.includes('@react-pdf') || id.includes('pdfkit')) {
            return 'pdf';
          }
          return 'vendor';
        },
      },
    },
  },
}));
