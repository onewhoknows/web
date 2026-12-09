// web/vite.config.ts

import path from 'path'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'url'
import { cloudflare } from '@cloudflare/vite-plugin'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [cloudflare()],
  build: {
    minify: true
  },
  resolve: {
    alias: {
      '@src': path.resolve(__dirname, 'src'),
    },
  },
})
