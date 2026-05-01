import { defineConfig } from 'vite'
import { resolve } from 'path'

// Library build: outputs dist/voicefill.js (ESM) and dist/voicefill.umd.cjs (UMD)
export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'VoiceFill',
      fileName: 'voicefill',
      formats: ['es', 'umd'],
    },
  },
})
