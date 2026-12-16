// web/src/home.route.tsx

import { Hono } from 'hono'
import { css, Style } from 'hono/css'
import chapters from '@src/home/outline.json'
import svgClose from '@src/svg/close.html?raw'
import { ChapterUL } from '@src/home/ChapterUL'
import svgSearch from '@src/svg/search.html?raw'
import { bindHome } from '@onewhoknows/directives/compiled'

export default new Hono().get('/', (c) => {
  const description = 'An outline about The Buddha\'s teachings'

  return c.render(
    <>
      <title>One Who Knows · Home</title>
      <Style>{style}</Style>
      <meta name="description" content={description} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content="https:/shastatrades.org" />
      <meta property="og:image" content="https://onewhoknows.org/og-home.webp" />

      <div data-directive={bindHome(chapters)} data-support-transition={false} data-is-sidenav-visible={false} data-is-visible={false} id="home">
        <button id="nav-toggle" type="button" aria-expanded="false" aria-controls="sidenav" aria-label="Toggle contents" >
          <img src="/logo.webp" />
        </button>

        <button id="search-toggle" type="button" aria-label="Search outline" data-is-input-visible={false} >
          <span dangerouslySetInnerHTML={{ __html: svgSearch }} aria-hidden="true" />
        </button>

        <input data-is-visible={false} id="search-input" />

        <button data-is-input-visible={false} id="search-input-hide" type="button" aria-label="Hide search input">
          <span dangerouslySetInnerHTML={{ __html: svgClose }} aria-hidden="true" />
        </button>

        <header id="cover-mini">
          <button data-scroll-to-top type="button">One Who Knows</button>
        </header>

        <aside id="sidenav" aria-label="Outline sections navigation">
          <header>
            <button data-scroll-to-top type="button">Outline</button>
          </header>
          <ol class="no-scrollbar">
            {chapters.map((ch) => <>
              <li key={ch.slug}>
                <a data-sidenav-anchor href={`#${ch.slug}`}>{ch.title}</a>
              </li>
            </>)}
          </ol>
        </aside>

        <div id="main" class="no-scrollbar">
          <header id="cover">
            <h1>One Who Knows</h1>
            <div class="rule" aria-hidden="true"><span class="mark"></span></div>
          </header>
          <div id="below-cover" />

          <div id="no-search-results" class="hidden">
            <div class="note yellow">
              <span class="ic" aria-hidden="true">i</span>
              <span>No search results found</span>
            </div>
          </div>

          {chapters.map((ch) => <>
            <section class="chapter" id={ch.slug} key={ch.slug}>
              <header>
                <h2>{ch.title}</h2>
                <div class="rule" aria-hidden="true"><span class="mark"></span></div>
              </header>

              <ChapterUL listItems={ch.listItems} />
            </section>
          </>)}

          <footer>
            <div class="rule" aria-hidden="true"><span class="mark"></span></div>
            <p class="mark">One Who Knows</p>
          </footer>
        </div>
      </div>
    </>
  )
})


const style = css`
  #home {
   --btn-height: 3.9rem;
   --btn-margin: 1.8rem;
   --btn-icon-height: 2.1rem;

    position: relative;
    display: flex;
    height: 100dvh;
    transition: opacity var(--slow-prop-transition), transform var(--slow-prop-transition);
    overflow: hidden;
    /* data-is-visible */
    &[data-is-visible="true"] {
      opacity: 1;
    }
    &[data-is-visible="false"] {
      opacity: 0;
      transform: translateY(-3rem);
    }
    /* data-is-sidenav-visible */
    &[data-is-sidenav-visible="true"] {
      #nav-toggle {
        left: 1.8rem;
      }

      #search-toggle {
        right: 1.8rem;
      }

      @media (min-width: 781px) {
        #cover-mini {
          left: calc(30rem + 1px);
        }
      }
    }
    &[data-is-sidenav-visible="false"] {
      #sidenav {
        margin-left: calc(-30rem - 1px); /* width + 1px right border, so nothing peeks out */
      }
      #nav-toggle {
        left: 0.93rem;

        img {
          transform: rotate(-360deg);
        }
      }
    }
    /* data-support-transition */
    &[data-support-transition="true"] {
      #nav-toggle  {
        transition: left var(--prop-transition);
      }

      #sidenav  {
        transition: margin-left var(--prop-transition);
      }
    }
    &[data-support-transition="false"] {
      #sidenav,
      #nav-toggle {
        transition: none;
      }
    }
    /* scrolled below cover */
    &[data-is-cover-past="true"] {
      #cover-mini {
        opacity: 1;
        transform: translateY(0);
      }
    }

    #nav-toggle,
    #search-toggle,
    #search-input,
    #search-input-hide,
    #cover-mini {
      position: fixed;
    }

    #nav-toggle,
    #search-toggle,
    #search-input-hide  {
      color: #ffd700;
      z-index: var(--z-top-buttons);
      top: var(--btn-margin);

      svg,
      span {
        width: var(--btn-icon-height);
        height: var(--btn-icon-height);
      }
    }

    #nav-toggle,
    #search-toggle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: var(--btn-height);
      height: var(--btn-height);
      padding: 0;
      border: none;
      outline: none;
      border-radius: 50%;
      cursor: pointer;
    }

    #nav-toggle {
      background: transparent;

      img {
        width: 6rem;
        transition: transform var(--prop-transition);
      }
    }

    #search-toggle {
      background-color: var(--green-bg-color);
      background-image: var(--green-bg-image);
    }

    #search-input {
      position: absolute;
      z-index: calc(var(--z-top-buttons) - 1);
      top: var(--btn-margin);
      right: var(--btn-margin);
      transition: var(--transition);
      outline: none;
      border: none;
      background-color: var(--green-bg-color);
      background-image: var(--green-bg-image);
      font-size: 96%;
      color: white;
      &[data-is-visible="true"] {
        opacity: 1;
        width: 27rem;
        height: var(--btn-height);
        border-radius: calc(var(--radius) * 9);
        padding: 1.5rem 4.2rem 1.5rem 4.5rem;
        pointer-events: auto;
      }
      &[data-is-visible="false"] {
        width: 0.01rem;
        height: 0.01rem;
        opacity: 0;
        pointer-events: none;
      }
      &:focus {
        box-shadow: 0 0 0 0.3rem rgb(255 215 0 / 43%);
      }
    }

    #search-input-hide {
      position: absolute;
      z-index: calc(var(--z-top-buttons) + 1);
      top: var(--btn-margin);
      right: var(--btn-margin);
      background: none;
      border: none;
      cursor: pointer;
      transition: var(--transition);
      overflow: hidden;
      padding: 0;
      &[data-is-input-visible="true"] {
        opacity: 1;
        width: var(--btn-height);
        height: var(--btn-height);

        svg {
          width: 2.1rem;
          height: 2.1rem;
        }
      }
      &[data-is-input-visible="false"] {
        width: 0.01rem;
        height: 0.01rem;
        opacity: 0;
        pointer-events: none;

        svg {
          width: 0.01rem;
          height: 0.01rem;
        }
      }
    }

    #search-toggle {
      right: 0.93rem;
      transition: var(--transition);
      &[data-is-input-visible="true"] {
        background: transparent;
        background-image: none;
        pointer-events: none;
        transform: translateX(-22.8rem);
        z-index: calc(var(--z-top-buttons) + 2);
      }
    }

    #cover-mini {
      position: absolute;
      z-index: var(--z-top-nav);
      top: 0;
      left: 0;
      right: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      height: 7.2rem;
      background-color: var(--green-bg-color);
      background-image: var(--green-bg-image);
      font-family: var(--font-family-cormorant);
      font-size: 2.4rem;
      font-weight: 500;
      opacity: 0;
      transform: translateY(-100%);
      transition: var(--transition);

      button {
        color: white;
        outline: none;
        border: none;
        font-size: 2.4rem;
        font-weight: 500;
        padding: 0;
        font-family: var(--font-family-eb);
        cursor: pointer;
        background: transparent;
      }
    }

    #sidenav {
      display: flex;
      flex-direction: column;
      flex: 0 0 auto;
      width: 30rem;
      min-height: 0;
      overflow: hidden; /* clip the <ol> scroll region */
      background-color: #f2ebda;
      border-right: 1px solid #ddd2bd;
      transition: var(--transition);

      header {
        flex: 0 0 auto;
        padding: 2.1rem 0 0 6.9rem;
        margin-bottom: var(--space-lite);

        button {
          color: var(--gold-text-color);
          text-decoration: none;
          text-transform: uppercase;
          outline: none;
          border: none;
          font-size: 120%;
          letter-spacing: 0.3rem;
          font-weight: 500;
          padding: 0;
          font-family: var(--font-family-eb);
          cursor: pointer;
        }
      }

      ol {
        /* this is the scroll region: header stays, items scroll */
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-gutter: stable;

        counter-reset: nav;
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
        margin: 0;
        padding: 0;
        list-style: none;

        li {
          counter-increment: nav;

          a {
            display: flex;
            gap: 1rem;
            padding: 0.9rem 0.9rem 0.9rem 3.3rem;
            font-size: 90%;
            line-height: 1.35;
            color: var(--text-color);
            text-decoration: none;
            border-radius: 0.3rem;
            transition: var(--fast-transition);
            &:hover {
              background-color: #e8dfc8;
            }
            &:focus-visible {
              outline: 1px solid var(--gold-text-color);
              outline-offset: 1px;
            }
            &::before {
              content: counter(nav);
              flex-shrink: 0;
              min-width: 2rem;
              color: var(--gold-text-color);
              font-variant-numeric: tabular-nums;
            }
          }
        }
      }
    }

    #main {
      flex: 1 1 auto;
      min-width: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      scroll-behavior: smooth;

      #cover {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2rem;
        padding: 10.4rem 0 7.2rem 0;
        text-align: center;
        color: #efe6d2;
        background-color: var(--green-bg-color);
        background-image: var(--green-bg-image);

        h1 {
          font-family: var(--font-family-cormorant);
          font-size: 5.7rem;
          font-weight: 500;
          line-height: 1.02;
          letter-spacing: 0.02rem;
          color: #f4ecda;
          margin: 0;

          @media(max-width: 450px) {
            font-size: 5.1rem;
          }
        }
      }

      .chapter {
        display: flex;
        flex-direction: column;
        gap: 2.4rem;
        padding: 6.4rem 3.2rem;
        scroll-margin-top: var(--space-lite);
        max-width: var(--max-width);
        margin: 0 auto;
        &:first-of-type {
          padding-top: 8rem;
        }
        &:last-of-type {
          padding-bottom: 9.6rem;
        }

        header {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.4rem;
          text-align: center;
        }

        h2 {
          font-family: var(--font-family-cormorant);
          font-size: 3rem;
          font-weight: 600;
          line-height: 1.2;
          margin: 0;
          color: var(--text-color);
        }

        ul {
          display: flex;
          flex-direction: column;
          gap: 0;
          margin: 0;
          padding: 0;
          list-style: none;

          /* indent: level 1 vs levels 2–5 */
          > li    { padding-left: 1.8rem; }
          li li   { padding-left: 1.8rem; }

          /* shared base for every depth */
          li {
            position: relative;
            z-index: var(--z-content);
            color: var(--text-color);
            &::before {
              content: "";
              position: absolute;
              z-index: var(--z-content);
              left: 0;
            }
          }

          /* odd depths (1, 3, 5) → dash */
          > li::before,
          > li > ul > li > ul > li::before,
          > li > ul > li > ul > li > ul > li > ul > li::before {
            top: 1.5rem;
            width: 0.9rem;
            height: 1px;
            background-color: var(--gold-text-color);
          }

          /* even depths (2, 4) → circle */
          > li > ul > li::before,
          > li > ul > li > ul > li > ul > li::before {
            top: 1.35rem;
            width: 0.5rem;
            height: 0.5rem;
            border-radius: 50%;
            background-color: #b5a17a;
          }

          /* spacing between nested lists at any depth */
          > li ul { padding: 0 0 0 0.51rem; }
        }
      }

      #no-search-results {
        min-height: calc(100vh - 48rem);

        .note {
          margin: var(--space-lite);
        }
      }

      footer {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.6rem;
        padding: 7.2rem 3.2rem 9.6rem;
        text-align: center;
        color: #aebbb1;
        background-color: #1c2a26;
        border-top: 2px solid var(--gold-text-color);

        .mark {
          margin: 0;
          font-size: 81%;
          letter-spacing: 0.3rem;
          text-transform: uppercase;
          color: #c9a24a;
        }
      }
    }

    @media (max-width: 780px) {
      #sidenav {
        position: fixed;
        z-index: var(--z-sidnav);
        top: 0;
        left: 0;
        height: 100dvh;
        box-shadow: 0 0 4rem rgba(0, 0, 0, 0.2);
      }
    }
  }
`
