import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// @ts-expect-error The Node server is implemented as native JavaScript modules.
import { portalApi } from './server/api.mjs'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const [key, value] of Object.entries(env)) {
    if (!(key in process.env)) process.env[key] = value
  }

  return {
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
  }
})
