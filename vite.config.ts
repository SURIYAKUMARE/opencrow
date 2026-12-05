import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// @ts-expect-error The Node server is implemented as native JavaScript modules.
import { portalApi } from './server/api.mjs'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'opencrow-api',
      configureServer(server) {
        server.middlewares.use(portalApi)
      },
      configurePreviewServer(server) {
        server.middlewares.use(portalApi)
      },
    },
  ],
  server: {
    port: 5173,
    host: true,
  },
  worker: { format: 'es' },
})
