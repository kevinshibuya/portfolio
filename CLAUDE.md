# Portfolio, Claude instructions

Kevin Shibuya's portfolio, live at kevinshibuya.com: a bilingual EN/PT React single-page site, version 4. Routes: `/`, `/all-work` (every project and the newsroom interactives), `/projects/:slug` (the projects in `src/data/projects.ts`); any other path renders the not-found view.
React 19, TypeScript strict, Vite 6, Tailwind v4 in CSS `@theme`, npm. Motion is CSS, the Web Animations API and view transitions; the paint is one shader in raw WebGL.
A project is called a project here; "case study" is reader-facing copy only. `GLOSSARY.md` names everything else.

## Branches and deploy (read before any merge)

**A push or merge to `main` deploys production**, through Cloudflare Workers Builds connected to this repository. There is no `.github/workflows` directory, and its absence is not evidence that nothing ships: "no CI, so merging is safe" caused the incident in `docs/releases.md`.

- **Every merge into `main` is a production release** and needs Kevin's go-ahead for that release.
- `staging` is Kevin's test bed before a release and `ai-staging` is where agents land work. Neither deploys, and both run far ahead of `main` by design.
- Work goes feature branch, then PR into `ai-staging`. Merging an approved, GREEN PR there needs no permission.
- The merge hook guards `staging` and `main`. Each merge into either needs Kevin's say-so for that one command, prefixed `ALLOW_MAIN_MERGE=1`, and a say-so for `staging` never carries to `main`.
- `.claude/settings.json` denies `npm run deploy`, `npx wrangler deploy` and `wrangler deploy` to Claude sessions: each ships production with no merge.
- When a merge's real scope differs from what was asked, such as a "merge my feature" that would promote 153 commits, stop and confirm.
- A change to these rules merges into `ai-staging` and reaches `main` with the next release.
- Never roll back by deleting work from `staging` or `ai-staging`.

**Rollback:**

1. The commit to put back is the first parent of the release merge. After `git fetch origin`, check that `git log -1 origin/main` is that merge, read the target with `git rev-parse origin/main^1`, then run `ALLOW_MAIN_MERGE=1 git push --force-with-lease=main:<current tip> origin <target>:main`.
2. Cloudflare rebuilds from the push on its own within a few minutes. No manual deploy is needed.
3. Verify production from the outside, after a rollback and after any other change to `main`, since nothing monitors it:
   `curl -s https://kevinshibuya.com/ | grep -oE 'theme-color" content="[^"]*"'`
   Version 4 serves `#0B0E14`; `#F6F9FC` is the site before the redesign.

## The site

**Design.** Two solid grounds, cream and black, and the paint of the first screen. Orange, the paint's body colour, is the one accent: arrows, marks and the paint, never a surface and never text at rest. A dark section (`data-theme="dark"`) swaps the same tokens. The frame, a hard black rectangle with the capture inset on a mat, is the shape the site is built from. The tokens and their reasoning are the TOKENS block of `src/index.css`; the shader's colours are `src/utils/palette.ts`.

| Surface | Files |
| --- | --- |
| Loader, painted by `index.html` at first byte, and the entrance gate | `index.html`, `src/main.tsx`, `src/context/MotionContext.tsx` |
| Hero: the name rising over the paint | `src/components/sections/Hero.tsx`, `src/hooks/useEntered.ts` |
| The paint: one shader, at most one WebGL context drawing at a time; paint windows copy it into 2D canvases; a stand-in where WebGL is missing | `src/components/canvas/` |
| About, Selected work, the dark section of other projects and jobs | `src/components/sections/` |
| Closing, header, page change | `src/components/layout/` |
| History: each entry keeps its scroll position | `src/utils/scrollMemory.ts`, `src/hooks/useScrollMemory.ts` |
| All work | `src/pages/AllWork.tsx` |
| Project page, wide or narrow by `useWide` at 861 px | `src/pages/ProjectDetail.tsx`, `src/data/media.ts`, `src/data/galleries.ts` |
| Shared parts | `src/components/ui/` |

**Motion.** A direct load holds for about two seconds: `MotionContext`'s `entranceDone` resolves when the loader hands over, and the hero, the header, Lenis and the home sections below the first screen wait on it. Scroll-following motion subscribes to the one loop in `src/utils/frame.ts`.

**Hooks the tests read.** `body[data-loader-state="done"]` once the loader has gone; `section.hero[data-entrance="settled"]` once the rise has landed; on a paint canvas, `data-canvas` (`fluid-waves`, `fluid-waves-closing`), `data-paused`, `data-painted` and `data-static`. The one perf URL hook is `?perf-counters`, which exposes the paint's GL counters (`paint.ts`).

## Verification

- **Typecheck with `npx tsc -b`.** A bare `npx tsc --noEmit` passes code that does not compile, because the root `tsconfig.json` holds only project references. Tests are not typechecked.
- **The set:** `npx tsc -b`, `npm run lint`, then `npm test`, the unit tests and the browser suite. `.claude/gate` holds that last line.
- **One browser command, `npm run test:e2e`.** It builds once and serves on `E2E_PORT`, 4173 when unset, freeing that port only, so two sessions can run on two ports. The perf tests in `perf-budget.spec.ts` run first, alone, on one worker; the other specs then run on as many workers as `HEAVY_BROWSER` says, one when unset.
- **A bare `npx playwright test` reuses whatever server holds the port** and can test a stale build.
- **A runtime error inside a canvas is invisible to DOM assertions.** Every browser spec fails on any console or page error (`collectErrors` in `tests/e2e/helpers/site.ts`), and that catches it.
- **A rendered surface also needs a headless browser smoke:** it loads, the root renders, zero console errors.
- **Browser tests load `src/` modules Node cannot,** such as `src/data/media.ts` with its JSON, through `loadSrc` in the same helper file.
- **The suite runs Chromium only.** Three loader and page-change behaviours exist only in WebKit, so a change to either is checked by hand on Playwright's WebKit with an iPhone profile.

## Content rules

- **Bilingual from the first commit.** Every reader-facing string exists in `en` and `pt`: UI strings in `src/i18n/locales/`, content as `{ en, pt }` pairs. Embed titles are Portuguese only, and the loader's two corner labels are English only. ADR 0001.
- **Every animation honours `prefers-reduced-motion`.** The REDUCED MOTION block in `src/index.css` puts everything where it ends.
- **A palette or token change ships with a recomputed AA audit** of every affected pair in `docs/contrast.md`, recomputed as a unit. A change to the paint's colours or the hero's type re-measures the hero.
- **A project's name is set as written:** its title element carries `.as-written` (`WorkRow` takes `asWritten`). Everything else in the display sizes stays lowercase.
- **`·` in reader-facing prose,** never a spaced em dash. Date ranges, code comments and quoted wordmarks are exempt.
- **The search data in the page head mirrors the project data.** The JSON-LD in `index.html` follows `src/data/projects.ts`, and `tests/unit/seo/jsonld-projects.test.ts` asserts it.
- **Job titles in `src/data/workExperience.ts` are facts** and are not rewritten.
- **The CV kept outside the repository is canonical for personal facts.**

## NO

- **Cards or bento.** Open typographic rows and frames. Rounded pills and chips survive where already used, on filters and tags.
- **Router access anywhere in `src/components/canvas/`.** `FluidWaves.tsx` reads `.hero-zone` layout on purpose, so the dissolve band is never a hardcoded svh ratio.

## Where things live

| What | Where |
| --- | --- |
| Design system | the block comments in `src/index.css` |
| Names | `GLOSSARY.md` |
| Decisions | `docs/adr/` |
| AA contrast | `docs/contrast.md` |
| Releases, rollbacks, the incident | `docs/releases.md` |
| Records of retired systems | `docs/superpowers/archive/` |
| Pending work | GitHub issues |
| Content data and types | `src/data/`, `src/types/content.ts` |
| Captures and recordings | `public/media/<slug>/`, listed in `src/data/media.json`; the scripts that film them live outside this repository |
