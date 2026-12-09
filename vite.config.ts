// web/vite.config.ts

import path from 'path'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'url'
import ssrPlugin from 'vite-ssr-components/plugin'
import { cloudflare } from '@cloudflare/vite-plugin'
import directivesPlugin from '@onewhoknows/directives/plugin'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [cloudflare(), ssrPlugin(), directivesPlugin()],
  build: {
    minify: true
  },
  resolve: {
    alias: {
      '@src': path.resolve(__dirname, 'src'),
      '@onewhoknows/directives/compiled': path.resolve(__dirname, '.directives/index'),
    },
  },
})
