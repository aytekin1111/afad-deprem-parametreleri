import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ReportCard from './ReportCard'

describe('ReportCard', () => {
  it('alt nota site adresini içerir', () => {
    render(
      <ReportCard title="Test Raporu">
        <div />
      </ReportCard>,
    )
    expect(screen.getByText(/aytekin1111\.github\.io\/afad-deprem-parametreleri/)).toBeInTheDocument()
  })
})
