import { describe, it, expect } from 'vitest'
import { computeTbdy } from './tbdy'
import type { RawValues } from './interpolate'
import type { TbdyResult } from '../types'

function makeRaw(dd2: { ss: number; s1: number; pga: number; pgv: number }): RawValues {
  const zeros = { ss: 0, s1: 0, pga: 0, pgv: 0 }
  return { DD1: zeros, DD2: dd2, DD3: zeros, DD4: zeros }
}

describe('computeTbdy', () => {
  it('DD2, ZC için SDS/SD1/TA/TB hesabı', () => {
    const results = computeTbdy(makeRaw({ ss: 0.737, s1: 0.195, pga: 0.309, pgv: 18.833 }), 'ZC') as TbdyResult[]
    const dd2 = results.find((r) => r.level === 'DD2')!
    expect(dd2.fs).toBeCloseTo(1.205, 2)
    expect(dd2.f1).toBeCloseTo(1.5, 2)
    expect(dd2.sds).toBeCloseTo(0.888, 2)
    expect(dd2.sd1).toBeCloseTo(0.293, 2)
    expect(dd2.ta).toBeCloseTo(0.066, 2)
    expect(dd2.tb).toBeCloseTo(0.329, 2)
    expect(dd2.tl).toBe(6.0)
  })

  it('ZF için hata mesajı döner', () => {
    const result = computeTbdy(makeRaw({ ss: 1.0, s1: 0.3, pga: 0.5, pgv: 20 }), 'ZF')
    expect((result as { error: string }).error).toBeTruthy()
  })
})
