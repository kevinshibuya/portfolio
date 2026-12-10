import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { MotionProvider } from '../../src/context/MotionContext'
import { PageChangeProvider } from '../../src/components/layout/PageChange'
import { WorkRow } from '../../src/components/ui/WorkRow'

function wrap(ui: ReactElement): ReturnType<typeof render> {
  return render(
    <MemoryRouter>
      <MotionProvider>
        <PageChangeProvider>{ui}</PageChangeProvider>
      </MotionProvider>
    </MemoryRouter>,
  )
}

describe('WorkRow', () => {
  it('an outside address opens in a new tab without an opener', () => {
    wrap(<WorkRow href="https://example.com/x" title="outside" mark="out" />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'))
    expect(link).toHaveAttribute('rel', expect.stringContaining('noreferrer'))
  })

  it('a mailto address stays in the tab', () => {
    wrap(<WorkRow href="mailto:someone@example.com" title="someone@example.com" />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', 'mailto:someone@example.com')
    expect(link).not.toHaveAttribute('target')
  })
})
