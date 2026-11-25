import { describe, it, expect } from 'vitest'
import { interpolateGrid } from './interpolate'
import type { GridRow } from '../types'

function makeRow(lon: number, lat: number, ssDD2: number): GridRow {
  const zeros = () => ({ DD1: 0, DD2: 0, DD3: 0, DD4: 0 })
  return {
    lon,
    lat,
    pga: zeros(),
    ss: { DD1: 0, DD2: ssDD2, DD3: 0, DD4: 0 },
    s1: zeros(),
    pgv: zeros(),
  }
}

const rows: GridRow[] = [
  makeRow(30.0, 39.0, 1.0),
  makeRow(30.1, 39.0, 2.0),
  makeRow(30.0, 39.1, 3.0),
  makeRow(30.1, 39.1, 4.0),
]

describe('interpolateGrid', () => {
  it('köşe noktasında interpolasyon köşe değerini verir', () => {
    const result = interpolateGrid(rows, 30.0, 39.0)
    expect(result).not.toBeNull()
    expect(result!.DD2.ss).toBeCloseTo(1.0)
  })

  it('merkez noktasında interpolasyon ortalamayı verir', () => {
    const result = interpolateGrid(rows, 30.05, 39.05)
    expect(result).not.toBeNull()
    expect(result!.DD2.ss).toBeCloseTo(2.5)
  })

  it('kapsam dışı koordinatta null döner', () => {
    expect(interpolateGrid(rows, 20.0, 39.0)).toBeNull()
  })
})
