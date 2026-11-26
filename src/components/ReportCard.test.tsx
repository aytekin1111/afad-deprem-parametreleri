import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ReportCard from './ReportCard'

describe('ReportCard', () => {
  it('alt nota site adresini içermez', () => {
    render(
      <ReportCard title="Test Raporu">
        <div />
      </ReportCard>,
    )
    expect(
      screen.queryByText(/aytekin1111\.github\.io\/afad-deprem-parametreleri/),
    ).not.toBeInTheDocument()
  })

  it('alt nota veri kaynağını ve uyarıyı içerir', () => {
    render(
      <ReportCard title="Test Raporu">
        <div />
      </ReportCard>,
    )
    expect(screen.getByText(/Veri kaynağı: AFAD/)).toBeInTheDocument()
    expect(screen.getByText(/bilgilendirme amaçlıdır/)).toBeInTheDocument()
  })
})
