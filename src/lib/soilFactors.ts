import type { SoilClass } from '../types'

type SiteSoil = Exclude<SoilClass, 'ZF'>

// TBDY 2018 Tablo 2.1 — Fs katsayıları
const FS_POINTS = [0.25, 0.50, 0.75, 1.00, 1.25, 1.50]
const FS_TABLE: Record<SiteSoil, number[]> = {
  ZA: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
  ZB: [0.9, 0.9, 0.9, 0.9, 0.9, 0.9],
  ZC: [1.3, 1.3, 1.2, 1.2, 1.2, 1.2],
  ZD: [1.6, 1.4, 1.2, 1.1, 1.0, 1.0],
  ZE: [2.4, 1.7, 1.3, 1.1, 0.9, 0.8],
}

// TBDY 2018 Tablo 2.2 — F1 katsayıları
const F1_POINTS = [0.10, 0.20, 0.30, 0.40, 0.50, 0.60]
const F1_TABLE: Record<SiteSoil, number[]> = {
  ZA: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
  ZB: [0.8, 0.8, 0.8, 0.8, 0.8, 0.8],
  ZC: [1.5, 1.5, 1.5, 1.5, 1.5, 1.4],
  ZD: [2.4, 2.2, 2.0, 1.9, 1.8, 1.7],
  ZE: [4.2, 3.3, 2.8, 2.4, 2.2, 2.0],
}

function assertSiteSoil(soil: SoilClass): asserts soil is SiteSoil {
  if (soil === 'ZF') throw new Error('ZF zemin sınıfı için sahaya özgü analiz gerekir')
}

function interpolate(points: number[], values: number[], x: number): number {
  if (x <= points[0]) return values[0]
  const last = points.length - 1
  if (x >= points[last]) return values[last]
  for (let i = 0; i < last; i++) {
    if (x <= points[i + 1]) {
      const t = (x - points[i]) / (points[i + 1] - points[i])
      return values[i] + (values[i + 1] - values[i]) * t
    }
  }
  return values[last]
}

/** TBDY 2018 Tablo 2.1 — kısa periyot yerel zemin etki katsayısı. */
export function getFs(soilClass: SoilClass, ss: number): number {
  assertSiteSoil(soilClass)
  return interpolate(FS_POINTS, FS_TABLE[soilClass], ss)
}

/** TBDY 2018 Tablo 2.2 — 1.0 s periyot yerel zemin etki katsayısı. */
export function getF1(soilClass: SoilClass, s1: number): number {
  assertSiteSoil(soilClass)
  return interpolate(F1_POINTS, F1_TABLE[soilClass], s1)
}
