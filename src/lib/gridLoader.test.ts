import { describe, it, expect, afterEach, vi } from 'vitest'
import { parseGridCsvLine, loadGrid } from './gridLoader'

const VALID_LINE =
  '30.00,39.50,0.5,0.4,0.3,0.2,1.2,1.0,0.8,0.6,0.3,0.25,0.2,0.15,5.0,6.0,7.0,8.0'
const CACHE_KEY = 'afad_grid_csv_v1'
const CSV_TEXT = `LON,LAT,PGA-DD1,...\n${VALID_LINE}`

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('parseGridCsvLine', () => {
  it('valid satırı GridRow objesine dönüştürür', () => {
    const row = parseGridCsvLine(VALID_LINE)
    expect(row).not.toBeNull()
    expect(row!.lon).toBe(30.00)
    expect(row!.lat).toBe(39.50)
    expect(row!.pga.DD1).toBe(0.5)
    expect(row!.ss.DD1).toBe(1.2)
    expect(row!.s1.DD4).toBe(0.15)
    expect(row!.pgv.DD4).toBe(5.0)
    expect(row!.pgv.DD1).toBe(8.0)
  })

  it('bozuk satırda null döner', () => {
    expect(parseGridCsvLine('bozuk,veri')).toBeNull()
  })

  it('header satırında null döner', () => {
    expect(parseGridCsvLine('LON,LAT,PGA-DD1,...')).toBeNull()
  })
})

describe('loadGrid önbelleği', () => {
  it('önbellekte CSV varsa fetch yapmaz', async () => {
    localStorage.setItem(CACHE_KEY, CSV_TEXT)
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    const rows = await loadGrid()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(rows).toHaveLength(1)
    expect(rows[0].ss.DD1).toBe(1.2)
  })

  it('önbellek boşsa indirip kaydeder', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, text: async () => CSV_TEXT })
    vi.stubGlobal('fetch', fetchMock)

    const rows = await loadGrid()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem(CACHE_KEY)).toBe(CSV_TEXT)
    expect(rows).toHaveLength(1)
  })
})
