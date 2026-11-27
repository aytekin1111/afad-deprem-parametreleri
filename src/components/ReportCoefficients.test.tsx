import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ReportCoefficients from './ReportCoefficients'
import type { TbdyResult } from '../types'

const result: TbdyResult = {
  level: 'DD2',
  ss: 0.8,
  s1: 0.2,
  pga: 0.3,
  pgv: 7,
  fs: 1.2,
  f1: 1.5,
  sds: 0.96,
  sd1: 0.3,
  ta: 0.0625,
  tb: 0.3125,
  tl: 6,
}

describe('ReportCoefficients', () => {
  it('SDS satırında Ss × Fs çarpımını gösterir', () => {
    render(<ReportCoefficients result={result} />)
    expect(screen.getByText(/0\.800\s*×\s*1\.200/)).toBeInTheDocument()
    expect(screen.getByText('0.960')).toBeInTheDocument()
  })

  it('SD1 satırında S1 × F1 çarpımını gösterir', () => {
    render(<ReportCoefficients result={result} />)
    expect(screen.getByText(/0\.200\s*×\s*1\.500/)).toBeInTheDocument()
    expect(screen.getByText('0.300')).toBeInTheDocument()
  })
})
