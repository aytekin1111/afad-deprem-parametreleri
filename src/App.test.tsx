import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import App from './App'
import { parseGridCsvLine } from './lib/gridLoader'
import type { GridRow } from './types'

const FIXTURE_LINE =
  '35.00,39.00,0.4,0.3,0.2,0.1,1.0,0.8,0.6,0.4,0.3,0.2,0.15,0.1,5.0,6.0,7.0,8.0'
const FIXTURE_LINE_DD1 =
  '35.00,39.00,0.4,0.3,0.2,0.1,2.0,1.0,0.6,0.4,0.3,0.2,0.15,0.1,5.0,6.0,7.0,8.0'

function makeFixture(line: string = FIXTURE_LINE): GridRow[] {
  const corner = parseGridCsvLine(line)!
  const neighbor = (lon: number, lat: number): GridRow => ({ ...corner, lon, lat })
  return [corner, neighbor(35.1, 39.0), neighbor(35.0, 39.1), neighbor(35.1, 39.1)]
}

vi.mock('./components/MapPicker', () => ({
  default: () => <div data-testid="map-mock" />,
}))

vi.mock('./lib/gridLoader', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./lib/gridLoader')>()
  return { ...actual, loadGrid: vi.fn() }
})

async function setGrid(rows: GridRow[]) {
  vi.mocked(await import('./lib/gridLoader')).loadGrid.mockResolvedValueOnce(rows)
}

describe('App', () => {
  it('Türkiye dışı koordinat için uyarı gösterir', async () => {
    await setGrid([])
    render(<App />)
    const button = await screen.findByRole('button', { name: /hesapla/i })
    fireEvent.change(screen.getByLabelText('Enlem'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Boylam'), { target: { value: '10' } })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getByText(/Türkiye sınırları dışında/i)).toBeInTheDocument()
    })
  })

  it('geçerli koordinat ve ZC için rapor sonuçlarını gösterir', async () => {
    await setGrid(makeFixture())
    render(<App />)
    const button = await screen.findByRole('button', { name: /hesapla/i })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getByText('3. Tasarım Spektral İvme Katsayıları')).toBeInTheDocument()
    })
    // Varsayılan DD2: Ss=0.8 → Fs=1.2 → SDS=0.960 ; S1=0.2 → F1=1.5 → SD1=0.300
    expect(screen.getAllByText('0.960').length).toBeGreaterThan(0)
    expect(screen.getAllByText('0.300').length).toBeGreaterThan(0)
  })

  it('koordinat değişince eski sonuçları temizler', async () => {
    await setGrid(makeFixture())
    render(<App />)
    const button = await screen.findByRole('button', { name: /hesapla/i })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getByText('3. Tasarım Spektral İvme Katsayıları')).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText('Enlem'), { target: { value: '40.0' } })
    await waitFor(() => {
      expect(
        screen.queryByText('3. Tasarım Spektral İvme Katsayıları'),
      ).not.toBeInTheDocument()
    })
  })

  it('DD seçimi sonuçları yeni düzeye göre günceller', async () => {
    await setGrid(makeFixture(FIXTURE_LINE_DD1))
    render(<App />)
    const button = await screen.findByRole('button', { name: /hesapla/i })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getAllByText('1.200').length).toBeGreaterThan(0)
    })

    fireEvent.change(screen.getByLabelText('Deprem Yer Hareketi Düzeyi'), {
      target: { value: 'DD1' },
    })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getAllByText('2.400').length).toBeGreaterThan(0)
    })
  })
})
