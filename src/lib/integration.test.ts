import { describe, it, expect } from 'vitest'
import { parseGridCsvLine } from './gridLoader'
import { interpolateGrid } from './interpolate'
import { computeTbdy } from './tbdy'
import type { GridRow, TbdyResult } from '../types'

// Gerçek AFAD TDTH satırı: 25.55, 40.15 — DD-1 Ss=2.256, S1=0.619 (yüksek tehlikeli nokta)
const LINE =
  '25.55,40.15,0.899,0.527,0.223,0.158,2.256,1.273,0.518,0.365,0.619,0.339,0.127,0.086,8.616,12.665,32.439,57.677'

describe('CSV → interpolasyon → TBDY zinciri', () => {
  it('DD-1 ZE için 6. kolon katsayılarıyla doğru SDS/SD1 üretir', () => {
    const corner = parseGridCsvLine(LINE)!
    const neighbor = (lon: number, lat: number): GridRow => ({ ...corner, lon, lat })
    const rows = [
      corner,
      neighbor(25.65, 40.15),
      neighbor(25.55, 40.25),
      neighbor(25.65, 40.25),
    ]

    const raw = interpolateGrid(rows, 25.55, 40.15)!
    const results = computeTbdy(raw, 'ZE') as TbdyResult[]
    const dd1 = results.find((r) => r.level === 'DD1')!

    expect(dd1.ss).toBeCloseTo(2.256)
    expect(dd1.s1).toBeCloseTo(0.619)
    expect(dd1.fs).toBe(0.8)
    expect(dd1.f1).toBe(2.0)
    expect(dd1.sds).toBeCloseTo(1.805, 3)
    expect(dd1.sd1).toBeCloseTo(1.238, 3)
  })
})
