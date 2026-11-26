import type { HazardLevel, SoilClass, TbdyResult } from '../types'
import type { RawValues } from './interpolate'
import { computeTbdy } from './tbdy'

/** Tek deprem düzeyi için TBDY 2018 sonucu döndürür. */
export function computeTbdyLevel(
  raw: RawValues,
  soilClass: SoilClass,
  level: HazardLevel,
): TbdyResult | { error: string } {
  const results = computeTbdy(raw, soilClass)
  if ('error' in results) return results
  return results.find((r) => r.level === level) ?? { error: `Sonuç bulunamadı: ${level}` }
}
