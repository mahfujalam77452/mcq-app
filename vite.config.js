import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { handle } from './lib/handler.js'
import { folderStore } from './lib/folderStore.js'

// local e (npm run dev) question gulo questions/ folder e save hoy
const localApi = {
  name: 'local-api',
  configureServer(server) {
    server.middlewares.use('/api/sets', async (req, res) => {
      const chunks = []
      for await (const c of req) chunks.push(c)
      const request = new Request('http://localhost/api/sets', {
        method: req.method, headers: req.headers,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      })
      const r = await handle(request, folderStore, '')
      res.writeHead(r.status, { 'Content-Type': 'application/json' })
      res.end(await r.text())
    })
  },
}
export default defineConfig({ plugins: [react(), localApi] })
