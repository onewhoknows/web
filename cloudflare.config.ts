// web/cloudflare.config.ts

import { triggers, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'web',
    compatibilityDate: '2026-12-07',
    entrypoint,
    triggers: [
      triggers.fetch({
        "pattern": "onewhoknows.org/*",
        "zone": "f49bdf2342d9069262d4884514c3e8b2"
      }),
      triggers.fetch({
        "pattern": "www.onewhoknows.org/*",
        "zone": "f49bdf2342d9069262d4884514c3e8b2"
      }),
    ],
    env: {
      // Declare bindings here with `import { bindings, defineConfig } from 'cf/config'`.
      // No options are needed for local development:
      // MY_KV: bindings.kv(),
      // MY_DB: bindings.d1(),
      // MY_BUCKET: bindings.r2(),
      // MY_VAR: bindings.text('my-variable'),
    }
  }
})
