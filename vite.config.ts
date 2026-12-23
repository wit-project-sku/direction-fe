import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    // Browser → api-v3 is CORS-blocked; proxy same-origin /api in dev.
    proxy: {
      // 롯데 data is on stage only (prod 404s 롯데 shops, 401s the floor guide) — vercel.json too.
      '/api/lotte/shops': {
        target: 'https://api-stage-v3.witmarket.net',
        changeOrigin: true,
        secure: true,
        rewrite: (p) => p.replace(/^\/api\/lotte\/shops/, '/api/shops'),
      },
      '/api/lotte': {
        target: 'https://api-stage-v3.witmarket.net',
        changeOrigin: true,
        secure: true,
      },
      '/api': {
        target: 'https://api-stage-v3.witmarket.net',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});
