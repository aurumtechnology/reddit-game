import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { localApi } from './dev-server/localApi.ts';

// `npm run dev` serves the game plus a local fake of the Reddit backend (dev-server/localApi.ts).
// Two pages: the game (index.html) and the small feed card (splash.html).
export default defineConfig({
  plugins: [react(), localApi()],
  server: { port: 5173 },
  build: { rollupOptions: { input: { main: 'index.html', splash: 'splash.html' } } },
});
