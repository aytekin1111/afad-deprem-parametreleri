import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import SpectrumChart from './SpectrumChart'

describe('SpectrumChart', () => {
  it('eksen etiketlerini ve x kılcallarını gösterir', () => {
    render(
      <SpectrumChart
        title="Yatay"
        xTicks={[0, 2, 4, 6, 8]}
        yMax={0.75}
        points={[{ t: 0, sa: 0.4 }]}
      />,
    )
    expect(screen.getByText('Yatay')).toBeInTheDocument()
    expect(screen.getByText('T(s)')).toBeInTheDocument()
    expect(screen.getByText('SaeD(g)')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  it('yMax genişlediğinde 0.75 kılcalını korumaya devam eder', () => {
    render(
      <SpectrumChart
        title="Düşey"
        xTicks={[0, 1, 2, 3]}
        yMax={2.0}
        points={[{ t: 0, sa: 1.8 }]}
      />,
    )
    expect(screen.getByText('0.75')).toBeInTheDocument()
    expect(screen.getAllByText('2').length).toBeGreaterThanOrEqual(1)
  })
})
