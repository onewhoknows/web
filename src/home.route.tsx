// web/src/home.route.tsx

import { Hono } from 'hono'


export default new Hono()
  .get('/', async (c) => {
    return c.render(
      <>
        <title>One Who Knows · Home</title>
        <div>Aloha Hono!</div>
      </>
    )
  })
