export type SoilClass = 'ZA' | 'ZB' | 'ZC' | 'ZD' | 'ZE' | 'ZF'
export type HazardLevel = 'DD1' | 'DD2' | 'DD3' | 'DD4'

export interface GridRow {
  lon: number
  lat: number
  pga: Record<HazardLevel, number>
  ss: Record<HazardLevel, number>
  s1: Record<HazardLevel, number>
  pgv: Record<HazardLevel, number>
}

export interface TbdyResult {
  level: HazardLevel
  ss: number
  s1: number
  pga: number
  pgv: number
  fs: number
  f1: number
  sds: number
  sd1: number
  ta: number
  tb: number
  tl: number
}
