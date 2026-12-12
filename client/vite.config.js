import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function adsTxt() {
  return {
    name: 'ads-txt',
    generateBundle() {
      const client = String(process.env.VITE_ADSENSE_CLIENT || '')
      const publisher = client.match(/^ca-pub-(\d+)$/)
      if (!publisher) return
      this.emitFile({
        type: 'asset',
        fileName: 'ads.txt',
        source: `google.com, pub-${publisher[1]}, DIRECT, f08c47fec0942fa0\n`,
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), adsTxt()],
  worker: { format: "es" },
  server: {
    fs: { allow: ['.', '../server/questions.js'] },
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': 'http://127.0.0.1:4000',
    },
  },
})
