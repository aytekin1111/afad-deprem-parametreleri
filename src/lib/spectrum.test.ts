import { describe, it, expect } from 'vitest'
import { horizontalSa, verticalSa, spectrumYMax } from './spectrum'
import type { TbdyResult } from '../types'

const r: TbdyResult = {
  level: 'DD2',
  ss: 1,
  s1: 0.5,
  pga: 0.4,
  pgv: 20,
  fs: 1,
  f1: 1,
  sds: 1,
  sd1: 0.5,
  ta: 0.1,
  tb: 0.5,
  tl: 6,
}

describe('horizontalSa — TBDY 2018 Denk. (2.2)', () => {
  it('T=0 için 0.4·SDS döner', () => {
    expect(horizontalSa(r, 0)).toBeCloseTo(0.4)
  })
  it('T=TL için SD1/TL döner', () => {
    expect(horizontalSa(r, 6)).toBeCloseTo(0.08333, 3)
  })
  it('T=8 için SD1·TL/T² döner', () => {
    expect(horizontalSa(r, 8)).toBeCloseTo(0.046875, 4)
  })
})

describe('verticalSa — TBDY 2018 Denk. (2.5)–(2.6)', () => {
  it('T=0 için 0.32·SDS döner', () => {
    expect(verticalSa(r, 0)).toBeCloseTo(0.32)
  })
  it('T=TAD için 0.8·SDS döner', () => {
    expect(verticalSa(r, r.ta / 3)).toBeCloseTo(0.8)
  })
  it('T=TBD için 0.8·SDS döner', () => {
    expect(verticalSa(r, r.tb / 3)).toBeCloseTo(0.8)
  })
  it('T=3 için 0.8·SDS·TBD/3 döner', () => {
    expect(verticalSa(r, 3)).toBeCloseTo(0.0444, 3)
  })
})

describe('spectrumYMax', () => {
  it('tepe 1.8 için 2.0 döner', () => {
    expect(spectrumYMax([{ t: 0, sa: 1.8 }])).toBe(2.0)
  })
  it('tepe 0.5 için en az 0.75 döner', () => {
    expect(spectrumYMax([{ t: 0, sa: 0.5 }])).toBe(0.75)
  })
})
