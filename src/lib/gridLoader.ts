import type { GridRow } from '../types'
import { readCachedCsv, writeCachedCsv } from './gridCache'

/** Parse one CSV data line into a GridRow. Returns null for header/malformed lines. */
export function parseGridCsvLine(line: string): GridRow | null {
  const parts = line.trim().split(',')
  if (parts.length < 18) return null

  const nums = parts.map(Number)
  if (nums.some((n) => !Number.isFinite(n))) return null

  // Column order: LON, LAT, PGA-DD1..4, Ss-DD1..4, S1-DD1..4, PGV-DD4..DD1
  return {
    lon: nums[0],
    lat: nums[1],
    pga: { DD1: nums[2], DD2: nums[3], DD3: nums[4], DD4: nums[5] },
    ss: { DD1: nums[6], DD2: nums[7], DD3: nums[8], DD4: nums[9] },
    s1: { DD1: nums[10], DD2: nums[11], DD3: nums[12], DD4: nums[13] },
    pgv: { DD4: nums[14], DD3: nums[15], DD2: nums[16], DD1: nums[17] },
  }
}

function parseCsv(text: string): GridRow[] {
  const rows: GridRow[] = []
  for (const line of text.split('\n')) {
    const row = parseGridCsvLine(line)
    if (row) rows.push(row)
  }
  return rows
}

/**
 * AFAD TDTH ızgara CSV'sini ilk açılışta indirip tarayıcıya kaydeder.
 * Sonraki açılışlarda ağ isteği yapmadan önbellekten okur.
 */
export async function loadGrid(): Promise<GridRow[]> {
  const cached = readCachedCsv()
  if (cached) return parseCsv(cached)

  const response = await fetch(`${import.meta.env.BASE_URL}data/afad_grid.csv`)
  if (!response.ok) throw new Error(`CSV yüklenemedi: ${response.status}`)

  const text = await response.text()
  writeCachedCsv(text)
  return parseCsv(text)
}
