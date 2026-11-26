import type { TbdyResult } from '../types'

export interface SpectrumPoint {
  t: number
  sa: number
}

/** TBDY 2018 Denk. (2.2) — yatay elastik tasarım ivme spektrumu. */
export function horizontalSa(r: TbdyResult, t: number): number {
  if (t <= 0) return 0.4 * r.sds
  if (t <= r.ta) return (0.4 + 0.6 * (t / r.ta)) * r.sds
  if (t <= r.tb) return r.sds
  if (t <= r.tl) return r.sd1 / t
  return (r.sd1 * r.tl) / (t * t)
}

/** TBDY 2018 Denk. (2.5)–(2.6) — düşey elastik tasarım ivme spektrumu. */
export function verticalSa(r: TbdyResult, t: number): number {
  const tad = r.ta / 3
  const tbd = r.tb / 3
  const tld = r.tl / 2
  if (t <= 0) return 0.32 * r.sds
  if (t <= tad) return (0.32 + 0.48 * (t / tad)) * r.sds
  if (t <= tbd) return 0.8 * r.sds
  if (t <= tld) return (0.8 * r.sds * tbd) / t
  return (0.8 * r.sds * tbd) / t
}

/** Grafik için eşit aralıklı örnek noktalar üretir. */
export function spectrumSeries(r: TbdyResult, maxT: number): SpectrumPoint[] {
  const steps = 160
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i * maxT) / steps
    return { t, sa: horizontalSa(r, t) }
  })
}

/** Düşey spektrum için eşit aralıklı örnek noktalar üretir. */
export function verticalSeries(r: TbdyResult, maxT: number): SpectrumPoint[] {
  const steps = 160
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i * maxT) / steps
    return { t, sa: verticalSa(r, t) }
  })
}

/** 0.25 katlarına yuvarlanmış y-ekseni üst sınırı (en az 0.75). */
export function spectrumYMax(points: SpectrumPoint[]): number {
  const peak = points.reduce((max, p) => Math.max(max, p.sa), 0)
  return Math.max(0.75, Math.ceil(peak / 0.25) * 0.25)
}
