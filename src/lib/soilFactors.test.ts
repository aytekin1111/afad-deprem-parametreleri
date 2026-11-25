import { describe, it, expect } from 'vitest'
import { getFs, getF1 } from './soilFactors'

describe('getFs — TBDY 2018 Tablo 2.1', () => {
  it('ZA için Fs her Ss değerinde 0.8', () => {
    expect(getFs('ZA', 0.0)).toBe(0.8)
    expect(getFs('ZA', 2.0)).toBe(0.8)
  })

  it('ZC, Ss=0.75 için Fs = 1.2', () => {
    expect(getFs('ZC', 0.75)).toBe(1.2)
  })

  it('ZD, Ss=0.375 (ara değer) için lineer interpolasyon', () => {
    expect(getFs('ZD', 0.375)).toBeCloseTo(1.5)
  })

  it('ZE, Ss >= 1.50 için Fs = 0.8 (6. kolon)', () => {
    expect(getFs('ZE', 2.0)).toBe(0.8)
    expect(getFs('ZE', 1.50)).toBe(0.8)
  })

  it('1.25–1.50 bandında lineer interpolasyon', () => {
    // ZE: 1.25→0.9, 1.50→0.8 → 1.375 için 0.85
    expect(getFs('ZE', 1.375)).toBeCloseTo(0.85)
  })

  it('ZF için hata fırlatır', () => {
    expect(() => getFs('ZF', 1.0)).toThrow()
  })
})

describe('getF1 — TBDY 2018 Tablo 2.2', () => {
  it('ZA için F1 her S1 değerinde 0.8', () => {
    expect(getF1('ZA', 0.1)).toBe(0.8)
    expect(getF1('ZA', 0.5)).toBe(0.8)
  })

  it('ZC için F1 her S1 değerinde 1.5', () => {
    expect(getF1('ZC', 0.3)).toBe(1.5)
  })

  it('ZD, S1=0.15 (ara değer) için lineer interpolasyon', () => {
    // 0.10→2.4, 0.20→2.2 → 0.15 için 2.3
    expect(getF1('ZD', 0.15)).toBeCloseTo(2.3)
  })

  it('S1 >= 0.60 için 6. kolon değerleri', () => {
    expect(getF1('ZC', 0.8)).toBe(1.4)
    expect(getF1('ZD', 0.8)).toBe(1.7)
    expect(getF1('ZE', 0.8)).toBe(2.0)
  })

  it('0.50–0.60 bandında lineer interpolasyon', () => {
    // ZE: 0.50→2.2, 0.60→2.0 → 0.55 için 2.1
    expect(getF1('ZE', 0.55)).toBeCloseTo(2.1)
  })
})
