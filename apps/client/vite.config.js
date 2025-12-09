import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@msgapp/ui': path.resolve(__dirname, '../../libs/ui/src'),
      '@msgapp/utils': path.resolve(__dirname, '../../libs/utils/src'),
      '@msgapp/api-client': path.resolve(
        __dirname,
        '../../libs/api-client/src',
      ),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/tests/setup.js',
  },
});
