import { describe, it, expect } from 'vitest'
import { interactives, typeCounts } from '../../../src/data/archive'

describe('interactives', () => {
  it('every newsroom piece is an outside link with a parsed date', () => {
    // Relations, never the census: the count moves with every published piece.
    expect(interactives.length).toBeGreaterThan(0)
    for (const item of interactives) {
      expect(item.link).toMatch(/^https?:\/\//)
      expect(item.publicationDate).toMatch(/^\d{2}\/\d{2}\/\d{4}$/)
      expect(item.sortDate).toBeGreaterThan(0)
      expect(item.title.length).toBeGreaterThan(0)
      expect(item.editorial.length).toBeGreaterThan(0)
    }
  })

  it('sorts newest first and derives the year and day from the date, in UTC', () => {
    for (let i = 1; i < interactives.length; i++) {
      expect(interactives[i - 1].sortDate).toBeGreaterThanOrEqual(interactives[i].sortDate)
    }
    for (const item of interactives) {
      const [dd, mm, yyyy] = item.publicationDate.split('/')
      expect(item.year).toBe(new Date(item.sortDate).getUTCFullYear())
      expect(item.year).toBe(Number(yyyy))
      expect(item.day).toBe(`${dd}.${mm}`)
    }
  })
})

describe('typeCounts', () => {
  it('lists the types most frequent first, the order the all work page shows them in', () => {
    for (let i = 1; i < typeCounts.length; i++) {
      expect(typeCounts[i - 1].count).toBeGreaterThanOrEqual(typeCounts[i].count)
    }
  })
})
