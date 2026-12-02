import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { sttProxy } from './server/sttProxy'

export default defineConfig(({ mode }) => {
  // Empty prefix loads every var for the server only; client code still sees VITE_* vars alone.
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), sttProxy(env)],
    server: { port: 5173, open: true },
  }
})
