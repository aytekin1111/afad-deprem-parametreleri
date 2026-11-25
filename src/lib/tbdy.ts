import type { HazardLevel, SoilClass, TbdyResult } from '../types'
import type { RawValues } from './interpolate'
import { getFs, getF1 } from './soilFactors'

const LEVELS: HazardLevel[] = ['DD1', 'DD2', 'DD3', 'DD4']

/** TBDY 2018 Madde 2.3 — tasarım spektral ivme katsayıları ve köşe periyotları. */
export function computeTbdy(
  raw: RawValues,
  soilClass: SoilClass,
): TbdyResult[] | { error: string } {
  try {
    return LEVELS.map((level) => {
      const v = raw[level]
      const fs = getFs(soilClass, v.ss)
      const f1 = getF1(soilClass, v.s1)
      const sds = v.ss * fs
      const sd1 = v.s1 * f1
      return {
        level,
        ss: v.ss,
        s1: v.s1,
        pga: v.pga,
        pgv: v.pgv,
        fs,
        f1,
        sds,
        sd1,
        ta: (0.2 * sd1) / sds,
        tb: sd1 / sds,
        tl: 6.0,
      }
    })
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Hesaplama hatası' }
  }
}
