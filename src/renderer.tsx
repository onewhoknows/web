// web/src/renderer.tsx

import { css, Style } from 'hono/css'
import { jsxRenderer } from 'hono/jsx-renderer'


export const renderer = jsxRenderer(async ({ children }) => {
  return <>
    <html>
      <head>
        <Style>{style}</Style>
        <link rel="preload" as="font" href="/eb_garamond_variable_font_weight.ttf" type="font/ttf" crossorigin="anonymous"></link>
        <link rel="preload" as="font" href="/cormorant_garamond_variable_font_weight.ttf" type="font/ttf" crossorigin="anonymous"></link>
      </head>

      <body>
        <main>{children}</main>
      </body>
    </html>
  </>
})


export const style = css`
  :root {
    --font-size: 1.86rem;
    --line-height: 1.5;
    --radius: 0.45rem;
    --space: 3rem;
    --space-lite: 1.5rem;
    --space-big: 4.5rem;
    --space-huge: 6.3rem;
    --max-width: 54rem;
    --speed: all 0.3s ease;
    --font-family-eb: "EB_Garamond", serif;
    --font-family-cormorant: "Cormorant_Garamond", serif;
    --green-bg-color: #1c2a26;
    --green-bg-image: radial-gradient(120% 95% at 50% 0%, #2f443e 0%, #16211e 72%);
  }

  html {
    font-size: 62.5%;
    scroll-behavior: smooth;

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    body {
      font-size: var(--font-size);
      margin: 0;
      font-family: var(--font-family-eb);
      line-height: 1.7;
      color: #2b2620;
      background-color: #f7f2e7;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
    }

    .no-scrollbar {
      overflow: auto;
      scrollbar-width: none; /* Firefox */
      -ms-overflow-style: none; /* IE and Edge */
    }

    .no-scrollbar::-webkit-scrollbar {
      display: none; /* Chrome, Safari, and Opera */
    }

    .rule {
      display: flex;
      align-items: center;
      gap: 1.4rem;
      width: 100%;
      max-width: 22rem;
      color: #a8842c;
      &::before,
      &::after {
        content: "";
        flex: 1;
        height: 1px;
        background-color: currentColor;
        opacity: 0.55;
      }

      .mark {
        flex-shrink: 0;
        width: 0.7rem;
        height: 0.7rem;
        transform: rotate(45deg);
        background-color: currentColor;
      }
    }
  }

  @font-face {
    font-family: EB_Garamond;
    src: url("/eb_garamond_variable_font_weight.ttf") format("truetype");
    font-weight: 100 900;
    font-style: normal;
    font-display: swap;
  }

  @font-face {
    font-family: Cormorant_Garamond;
    src: url("/cormorant_garamond_variable_font_weight.ttf") format("truetype");
    font-weight: 100 900;
    font-style: normal;
    font-display: swap;
  }
`
