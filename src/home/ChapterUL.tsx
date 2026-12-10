// web/src/home/ChapterUL.tsx

import type { FC } from 'hono/jsx'
import type { ChapterListItem } from '@src/home/home.types'


export const ChapterUL = (({ listItems }) => {
  return <>
    <ul>
      {listItems.map((listItem, i) => (
        <li key={i}>
          {listItem.text}
          {listItem.children.length > 0 && <ChapterUL listItems={listItem.children} />}
        </li>
      ))}
    </ul>
  </>
}) satisfies FC<{ listItems: ChapterListItem[] }>
