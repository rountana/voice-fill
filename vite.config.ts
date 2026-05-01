import { defineConfig } from 'vite'
import { resolve } from 'path'

// Dev server: serves demo/ with the SDK imported directly from src/
export default defineConfig({
  root: 'demo',
  resolve: {
    alias: {
      voicefill: resolve(__dirname, 'src/index.ts'),
    },
  },
  server: {
    port: 5173,
  },
})
