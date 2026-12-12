import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  define: {
    __PREVIEW__: JSON.stringify(
      (process.env.VERCEL_ENV === 'preview' || process.env.SITE_ENV === 'preview') && !process.env.PREVIEW_DATABASE_URL,
    ),
  },
  plugins: [react()],
  worker: { format: 'es' },
  server: {
    fs: { allow: ['.', '../server/questions.js', '../server/roles.js'] },
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:4000',
    },
  },
})
