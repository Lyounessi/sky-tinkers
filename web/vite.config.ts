import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  server: {
    proxy: {
      '/invent': {
        target: 'http://127.0.0.1:8000',
        bypass(req) {
          // Only forward the actual Vite peer to the trusted loopback proxy.
          req.headers['x-forwarded-for'] = req.socket.remoteAddress ?? 'unknown'
        }
      }
    }
  }
})
