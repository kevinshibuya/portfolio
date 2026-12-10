import { test, expect } from '@playwright/test'
import { SLUGS, collectErrors, open } from './helpers/site'

// Every route mounts, renders its one h1 and stays console-clean (ADR 0013).
// Home and all work run on both projects. The project pages share one
// template, so they run once each, on the phone project, where the narrow form
// is the one a visitor most often meets: the `@phone` tag, which the desktop
// project leaves out (playwright.config.ts).
for (const route of ['/', '/all-work']) {
  test(`${route} loads with an h1 and no errors`, async ({ page }) => {
    const errors = collectErrors(page)
    await open(page, route)
    await expect(page.locator('#root h1').first()).toBeVisible()
    expect(errors).toEqual([])
  })
}

for (const slug of SLUGS) {
  test(`/projects/${slug} loads with an h1 and no errors`, { tag: '@phone' }, async ({ page }) => {
    const errors = collectErrors(page)
    await open(page, `/projects/${slug}`)
    await expect(page.locator('#root h1').first()).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('an unknown project slug shows the not-found view and no errors', async ({ page }) => {
  const errors = collectErrors(page)
  await open(page, '/projects/not-a-project')
  await expect(page.locator('main.notfound h1')).toHaveText('project not found')
  expect(errors).toEqual([])
})
