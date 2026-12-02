import react from '@vitejs/plugin-react'
import apiHandler from './api/[...path].js'
import { defineConfig, loadEnv } from 'vite'

function localMongoApi() {
  return {
    name: 'local-mongodb-api',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url?.startsWith('/api/')) {
          next()
          return
        }

        apiHandler(request, response).catch((error) => {
          console.error('Local API request failed:', error.message)
          if (!response.headersSent) {
            response.statusCode = 500
            response.setHeader('Content-Type', 'application/json; charset=utf-8')
            response.end(JSON.stringify({ error: 'The request could not be completed. Please try again.' }))
          }
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const key of ['MONGODB_URI', 'MONGODB_DATABASE', 'DEMO_UPI_ID']) {
    if (!process.env[key] && env[key]) process.env[key] = env[key]
  }

  return {
    plugins: [react(), localMongoApi()],
  }
})
