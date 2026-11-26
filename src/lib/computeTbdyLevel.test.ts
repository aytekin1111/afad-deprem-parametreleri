import { describe, it, expect } from 'vitest'
import { computeTbdyLevel } from './computeTbdyLevel'
import type { RawValues } from './interpolate'
import type { TbdyResult } from '../types'

function makeRaw(dd2: { ss: number; s1: number; pga: number; pgv: number }): RawValues {
  const zeros = { ss: 0, s1: 0, pga: 0, pgv: 0 }
  return { DD1: zeros, DD2: dd2, DD3: zeros, DD4: zeros }
}

const raw = makeRaw({ ss: 0.737, s1: 0.195, pga: 0.309, pgv: 18.833 })

describe('computeTbdyLevel', () => {
  it('DD2, ZC için tek sonuç döner', () => {
    const r = computeTbdyLevel(raw, 'ZC', 'DD2') as TbdyResult
    expect(r.level).toBe('DD2')
    expect(r.sds).toBeCloseTo(0.888, 2)
    expect(r.sd1).toBeCloseTo(0.293, 2)
  })

  it('ZF için hata döner', () => {
    expect('error' in computeTbdyLevel(raw, 'ZF', 'DD2')).toBe(true)
  })
})
