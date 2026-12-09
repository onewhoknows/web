// web/src/renderer.tsx

import { jsxRenderer } from 'hono/jsx-renderer'


export const renderer = jsxRenderer(async ({ children }) => {
  return <>
    <html>
      <head></head>

      <body>
        <main>{children}</main>
      </body>
    </html>
  </>
})
