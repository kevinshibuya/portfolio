import { test, expect, type Page } from '@playwright/test'
import { collectErrors } from './helpers/site'

/**
 * The paint's cost and behaviour, held exactly: call counts and invariants, no
 * timing budget. A red here means the code changed, never that the machine was
 * busy. These tests count draw calls, so the perf group runs alone, on one
 * worker, before the rest of the suite (playwright.config.ts, scripts/e2e.sh).
 *
 * Every test fails on a console error or a page error: an error inside the
 * paint's frame loop leaves the canvas and its attributes in place, so only
 * the error itself shows it.
 */

// 11, so the wait keeps the old `> 10` liveness bar exactly (ADR 0007).
const LIVENESS_FRAMES = 11
const LIVENESS_TIMEOUT_MS = 15_000

interface PerfCounters {
  drawCalls: number
  uniformUploads: number
  frames: number
  resizes: number
  rafLoopStarts: number
}
type PerfStore = Record<string, PerfCounters>

// The paint caps devicePixelRatio at 1.5 (paint.ts DPR_CAP).
const DPR_CAP = 1.5

const readCounters = (page: Page): Promise<PerfStore> =>
  page.evaluate(() => (window as unknown as { __PERF_GL__: PerfStore }).__PERF_GL__)

// Settle = loader gone, hero rise finished, hero canvas mounted.
const settle = async (page: Page, query = ''): Promise<void> => {
  await page.goto(query ? `/?${query}` : '/')
  await page.waitForFunction(() => document.body.dataset.loaderState === 'done')
  await page.waitForSelector('[data-entrance="settled"]')
  await page.waitForSelector('[data-canvas="fluid-waves"]')
}

test('CLS is zero across loader handoff and section enters', async ({ page }) => {
  const errors = collectErrors(page)
  // exposeBinding MUST be registered before goto so the injected binding
  // is available when the PerformanceObserver fires inside evaluate.
  let cls = 0
  await page.exposeBinding('__report_cls', (_, value: number) => { cls += value })

  await page.goto('/')

  await page.evaluate(() => {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries() as PerformanceEntry[]) {
        const layoutEntry = e as PerformanceEntry & { value: number; hadRecentInput: boolean }
        if (!layoutEntry.hadRecentInput) {
          // @ts-expect-error injected
          window.__report_cls(layoutEntry.value)
        }
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })

  await page.waitForFunction(() => document.body.dataset.loaderState === 'done')
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' as ScrollBehavior }))
  // The sections below the first screen arrive with the entrance and lengthen
  // the page, so follow it down to the closing and wait for the closing's
  // paint to draw: its frame loop then runs inside the window.
  await page.locator('#contact').scrollIntoViewIfNeeded()
  await page.waitForSelector('[data-canvas="fluid-waves-closing"][data-painted="true"]', { timeout: 15_000 })
  // window: CLS is measured across this interval
  await page.waitForTimeout(500)

  expect(cls).toBeLessThan(0.001)
  expect(errors).toEqual([])
})

test('hero GL work is exactly one draw + one uniform upload per frame, from one loop', async ({ page }) => {
  const errors = collectErrors(page)
  await settle(page, 'perf-counters')
  await page.waitForTimeout(400) // window: past mount-time setup draws

  const a = await readCounters(page)
  expect(a['fluid-waves']).toBeDefined()
  // Liveness by waiting for frames, not by counting them over a wall-clock
  // second: the count starved under a loaded suite (#11).
  await page.waitForFunction(
    (target) =>
      (window as unknown as { __PERF_GL__: Record<string, { frames: number }> }).__PERF_GL__['fluid-waves']
        .frames >= target,
    a['fluid-waves'].frames + LIVENESS_FRAMES,
    { timeout: LIVENESS_TIMEOUT_MS },
  )
  const b = await readCounters(page)

  const h1 = a['fluid-waves']
  const h2 = b['fluid-waves']

  // Uploads and draws at setup and at resize are counted by design, so the
  // per-frame claim only holds over a resize-free window. The viewport is
  // fixed, so the window is resize-free; assert it rather than assume it.
  expect(h2.resizes - h1.resizes, 'fixed viewport: window is resize-free').toBe(0)

  const frames = h2.frames - h1.frames
  expect(frames, 'rAF loop is running').toBeGreaterThanOrEqual(LIVENESS_FRAMES)

  // Each frame draws once and uploads one uniform, the time.
  expect(h2.drawCalls - h1.drawCalls, 'one draw per frame').toBe(frames)
  expect(h2.uniformUploads - h1.uniformUploads, 'one uniform upload per frame').toBe(frames)

  // rafLoopStarts counts real loop starts (rafId null -> id), not start()
  // calls. A resume after an off-screen pause starts a new loop, so "exactly
  // one" holds only on a load whose hero never left the view; this test never
  // scrolls. The ratios above cannot see a duplicate loop driving the same
  // drawFrame, since both counts would scale together; this does.
  expect(h2.rafLoopStarts, 'exactly one rAF loop ever started for the hero canvas').toBe(1)
  expect(errors).toEqual([])
})

test('hero canvas pauses off-screen: zero frames while paused', async ({ page }) => {
  const errors = collectErrors(page)
  await settle(page, 'perf-counters')
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' as ScrollBehavior }))

  // An attribute wait with a generous timeout: if data-paused never appears,
  // that is an app defect surfacing, not a budget miss.
  await page.waitForSelector('[data-canvas="fluid-waves"][data-paused="true"]', { timeout: 15_000 })

  const before = (await readCounters(page))['fluid-waves']
  // window: absence check: a paused canvas must draw nothing
  await page.waitForTimeout(500)
  const after = (await readCounters(page))['fluid-waves']
  expect(after.frames - before.frames, 'a paused canvas must draw nothing').toBe(0)
  expect(errors).toEqual([])
})

test('reduced motion: static frame, no loop, at most three startup draws', async ({ page }) => {
  const errors = collectErrors(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await settle(page, 'perf-counters')
  await page.waitForSelector('[data-canvas="fluid-waves"][data-static="true"]')
  await page.waitForTimeout(500) // window: let the startup draws land before sampling

  const before = (await readCounters(page))['fluid-waves']
  // window: absence check: the frame count must stay frozen
  await page.waitForTimeout(1000)
  const after = (await readCounters(page))['fluid-waves']

  expect(after.frames - before.frames, 'no loop: frame count is frozen after settle').toBe(0)
  expect(after.rafLoopStarts, 'reduced motion never starts a loop').toBe(0)
  // The code may draw a few startup frames (a resize while it holds the
  // grant, the grant's own start(), a redraw for a window that appears), so
  // `frames === 1` is not an invariant. The budget is the ceiling plus the
  // stability window above.
  expect(after.frames, 'at most three startup draws under reduced motion').toBeLessThanOrEqual(3)
  expect(after.frames, 'at least one static frame is drawn').toBeGreaterThanOrEqual(1)
  expect(errors).toEqual([])
})

test.describe('at a device scale factor of 2', () => {
  // The cap applies only above 1.5. Desktop Chrome runs at 1, where
  // min(dpr, 1.5) is dpr and a missing cap would go unseen, so this test alone
  // runs at 2. The four counting tests above keep the setup they were written
  // for.
  test.use({ deviceScaleFactor: 2 })

  // Both paint canvases size their backing store as round(clientWidth · min(dpr, 1.5)).
  test('paint canvas backing stores match the capped-DPR contract exactly', async ({ page }) => {
    const errors = collectErrors(page)
    await settle(page)
    // The closing's canvas mounts only once the block is near.
    await page.locator('#contact').scrollIntoViewIfNeeded()
    await page.waitForSelector('[data-canvas="fluid-waves-closing"]')
    await page.waitForTimeout(300) // window: let any resize() settle before sampling

    const measured = await page.evaluate((cap: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, cap)
      return {
        devicePixelRatio: window.devicePixelRatio,
        canvases: [...document.querySelectorAll<HTMLCanvasElement>('canvas[data-canvas]')].map((c) => ({
          id: c.dataset.canvas ?? '(unnamed)',
          width: c.width,
          height: c.height,
          expectedWidth: Math.max(1, Math.round(c.clientWidth * dpr)),
          expectedHeight: Math.max(1, Math.round(c.clientHeight * dpr)),
        })),
      }
    }, DPR_CAP)

    expect(measured.devicePixelRatio, 'the page runs above the cap').toBe(2)
    // Both canvases must exist: a shorter list would make every assertion below
    // vacuously true for the missing one.
    expect(measured.canvases.map((m) => m.id).sort()).toEqual(['fluid-waves', 'fluid-waves-closing'])
    for (const m of measured.canvases) {
      expect(m.width, `${m.id} backing store width`).toBe(m.expectedWidth)
      expect(m.height, `${m.id} backing store height`).toBe(m.expectedHeight)
    }
    expect(errors).toEqual([])
  })
})
