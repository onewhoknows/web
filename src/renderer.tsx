// web/src/renderer.tsx

import { css, Style } from 'hono/css'
import { jsxRenderer } from 'hono/jsx-renderer'
import { Script } from 'vite-ssr-components/hono'


export const renderer = jsxRenderer(async ({ children }) => {
  return <>
    <html>
      <head>
        <Style>{style}</Style>
        <meta charset="UTF-8" />
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#F9FBF9" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
        <link rel="preload" as="font" href="/eb_garamond_variable_font_weight.ttf" type="font/ttf" crossorigin="anonymous"></link>
        <link rel="preload" as="font" href="/cormorant_garamond_variable_font_weight.ttf" type="font/ttf" crossorigin="anonymous"></link>
        <Script src='/src/lib/run-directives.ts' />
      </head>

      <body>
        <main>{children}</main>
      </body>
    </html>
  </>
})


export const style = css`
  :root {
    --radius: 0.45rem;
    --line-height: 1.5;
    --font-size: 1.86rem;
    --text-color: #0e1212;
    --gold-text-color: #ca7b08;

    --space: 3rem;
    --space-lite: 1.5rem;
    --space-big: 4.5rem;
    --space-huge: 6.3rem;

    --easing: ease-in-out;
    --duration-fast: 120ms;
    --duration-normal: 300ms;
    --duration-slow: 600ms;
    --fast-transition: all var(--duration-fast) var(--easing);
    --transition: all var(--duration-normal) var(--easing);
    --prop-transition: var(--duration-normal) var(--easing);
    --fast-prop-transition: var(--duration-fast) var(--easing);
    --slow-prop-transition: var(--duration-slow) var(--easing);

    --max-width: 57rem;
    --speed: all 0.3s ease;
    --font-family-eb: "EB_Garamond", serif;
    --font-family-cormorant: "Cormorant_Garamond", serif;
    --green-bg-color: #1c2a26;
    --green-bg-image: radial-gradient(120% 95% at 50% 0%, #2f443e 0%, #16211e 72%);

    --z-top-buttons: 4;
    --z-sidnav: 3;
    --z-top-nav: 2;
    --z-content: 1;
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
      color: var(--gold-text-color);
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

  mark {
    background-color: #ffd700;
    color: #1c2a26;
    border-radius: 0.2rem;
    padding: 0 .1rem
  }

  .note {
    /* Neutral default */
    --note-ink: #4d5665;
    --note-bg: #f4f6fa;
    --note-line: #dde2ea;
    --note-accent: #8a93a3;
    --note-icon-bg: #8a93a3;
    --note-icon-ink: #ffffff;

    display: flex;
    align-items: flex-start;
    gap: 0.9rem;
    margin: var(--space-lite) 0;
    padding: 1.1rem 1.3rem;
    font-size: 93%;
    color: var(--note-ink);
    background: var(--note-bg);
    border: 0.1rem solid var(--note-line);
    border-left-width: 0.4rem;
    border-left-color: var(--note-accent);
    border-radius: 0.8rem;
    &.yellow {
      --note-ink: #7a4a06;
      --note-bg: #fff7ea;
      --note-line: #f0d9a8;
      --note-accent: #b45309;
      --note-icon-bg: #b45309;
    }
    &.red {
      --note-ink: #7a1a14;
      --note-bg: #fdf2f1;
      --note-line: #f0c9c6;
      --note-accent: #b3261e;
      --note-icon-bg: #b3261e;
    }
    &.blue {
      --note-ink: #123a63;
      --note-bg: #eef5fd;
      --note-line: #c3daf2;
      --note-accent: #1d6fb8;
      --note-icon-bg: #1d6fb8;
    }

    & > .ic {
      display: flex;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      width: 1.8rem;
      height: 1.8rem;
      margin-top: 0.45rem;
      border-radius: 50%;
      background: var(--note-icon-bg);
      color: var(--note-icon-ink);
      font-size: 1.1rem;
      font-weight: 700;
      line-height: 1;
    }
  }

  .hidden {
    display: none;
  }

  @font-face {
    font-family: EB_Garamond;
    src: url("/eb_garamond_variable_font_weight.ttf") format("truetype");
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }

  @font-face {
    font-family: Cormorant_Garamond;
    src: url("/cormorant_garamond_variable_font_weight.ttf") format("truetype");
    font-weight: 100 900;
    font-style: normal;
    font-display: block;
  }
`
