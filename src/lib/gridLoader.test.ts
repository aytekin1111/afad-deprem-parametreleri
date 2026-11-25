import { describe, it, expect } from 'vitest'
import { parseGridCsvLine } from './gridLoader'

describe('parseGridCsvLine', () => {
  it('valid satırı GridRow objesine dönüştürür', () => {
    const line = '30.00,39.50,0.5,0.4,0.3,0.2,1.2,1.0,0.8,0.6,0.3,0.25,0.2,0.15,5.0,6.0,7.0,8.0'
    const row = parseGridCsvLine(line)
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
