// web/src/index.tsx

import { Hono } from 'hono'
import home from '@src/home/home.route'
import { renderer } from '@src/renderer'

const app = new Hono()
  .use(renderer)
  .route('/', home)

export default app

export type AppType = typeof app
