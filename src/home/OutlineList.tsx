// web/src/home/OutlineList.tsx

import type { FC } from 'hono/jsx'
import type { OutlineItem } from '@src/home/parseOutline'


export const OutlineList = (({ items }) => {
  return <>
    <ul>
      {items.map((item, i) => (
        <li key={i}>
          {item.text}
          {item.children.length > 0 && <OutlineList items={item.children} />}
        </li>
      ))}
    </ul>
  </>
}) satisfies FC<{ items: OutlineItem[] }>
