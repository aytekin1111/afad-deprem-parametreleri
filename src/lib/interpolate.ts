import type { GridRow, HazardLevel } from '../types'

export type RawValues = Record<HazardLevel, { ss: number; s1: number; pga: number; pgv: number }>

const LEVELS: HazardLevel[] = ['DD1', 'DD2', 'DD3', 'DD4']

function bracket(sorted: number[], value: number): [number, number] {
  for (let i = 0; i < sorted.length - 1; i++) {
    if (value <= sorted[i + 1]) return [i, i + 1]
  }
  return [sorted.length - 2, sorted.length - 1]
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** Bilinearly interpolate the four grid parameters at (lon, lat). */
export function interpolateGrid(rows: GridRow[], lon: number, lat: number): RawValues | null {
  const lons = [...new Set(rows.map((r) => r.lon))].sort((a, b) => a - b)
  const lats = [...new Set(rows.map((r) => r.lat))].sort((a, b) => a - b)
  if (lons.length < 2 || lats.length < 2) return null
  if (lon < lons[0] || lon > lons[lons.length - 1]) return null
  if (lat < lats[0] || lat > lats[lats.length - 1]) return null

  const [i0, i1] = bracket(lons, lon)
  const [j0, j1] = bracket(lats, lat)

  const rowMap = new Map<string, GridRow>()
  for (const r of rows) rowMap.set(`${r.lon},${r.lat}`, r)

  const q00 = rowMap.get(`${lons[i0]},${lats[j0]}`)
  const q10 = rowMap.get(`${lons[i1]},${lats[j0]}`)
  const q01 = rowMap.get(`${lons[i0]},${lats[j1]}`)
  const q11 = rowMap.get(`${lons[i1]},${lats[j1]}`)
  if (!q00 || !q10 || !q01 || !q11) return null

  const tx = (lon - lons[i0]) / (lons[i1] - lons[i0])
  const ty = (lat - lats[j0]) / (lats[j1] - lats[j0])

  const result = {} as RawValues
  for (const level of LEVELS) {
    const bilinear = (key: 'ss' | 's1' | 'pga' | 'pgv') =>
      lerp(
        lerp(q00[key][level], q10[key][level], tx),
        lerp(q01[key][level], q11[key][level], tx),
        ty,
      )
    result[level] = {
      ss: bilinear('ss'),
      s1: bilinear('s1'),
      pga: bilinear('pga'),
      pgv: bilinear('pgv'),
    }
  }
  return result
}
