import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    watch: {
      ignored: ['**/src-tauri/**'],
    },
  },
  // Use relative paths for production builds (required for Tauri)
  base: command === 'build' ? './' : '/',
  build: {
    // CommonJS形式のパッケージをESモジュールに変換
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
}));
