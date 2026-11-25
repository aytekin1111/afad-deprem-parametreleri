import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import App from './App'
import { parseGridCsvLine } from './lib/gridLoader'
import type { GridRow } from './types'

const FIXTURE_LINE =
  '35.00,39.00,0.4,0.3,0.2,0.1,1.0,0.8,0.6,0.4,0.3,0.2,0.15,0.1,5.0,6.0,7.0,8.0'

function makeFixture(): GridRow[] {
  const corner = parseGridCsvLine(FIXTURE_LINE)!
  const neighbor = (lon: number, lat: number): GridRow => ({ ...corner, lon, lat })
  return [
    corner,
    neighbor(35.1, 39.0),
    neighbor(35.0, 39.1),
    neighbor(35.1, 39.1),
  ]
}

vi.mock('./components/MapPicker', () => ({
  default: () => <div data-testid="map-mock" />,
}))

vi.mock('./lib/gridLoader', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./lib/gridLoader')>()
  return { ...actual, loadGrid: vi.fn() }
})

describe('App', () => {
  it('Türkiye dışı koordinat için uyarı gösterir', async () => {
    vi.mocked(await import('./lib/gridLoader')).loadGrid.mockResolvedValueOnce([])
    render(<App />)
    const button = await screen.findByRole('button', { name: /hesapla/i })
    fireEvent.change(screen.getByLabelText('Enlem'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Boylam'), { target: { value: '10' } })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getByText(/Türkiye sınırları dışında/i)).toBeInTheDocument()
    })
  })

  it('geçerli koordinat ve ZC için hesap sonuçlarını tabloda gösterir', async () => {
    vi.mocked(await import('./lib/gridLoader')).loadGrid.mockResolvedValueOnce(makeFixture())
    render(<App />)
    const button = await screen.findByRole('button', { name: /hesapla/i })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getByText('SDS — Tasarım spektral ivme (kısa periyot)')).toBeInTheDocument()
    })
    // ZC: Ss=1.0 → Fs=1.2 → SDS=1.200 ; S1=0.3 → F1=1.5 → SD1=0.450
    expect(screen.getAllByText('1.200').length).toBeGreaterThan(0)
    expect(screen.getAllByText('0.450').length).toBeGreaterThan(0)
  })

  it('koordinat değişince eski sonuçları temizler', async () => {
    vi.mocked(await import('./lib/gridLoader')).loadGrid.mockResolvedValueOnce(makeFixture())
    render(<App />)
    const button = await screen.findByRole('button', { name: /hesapla/i })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getByText('SDS — Tasarım spektral ivme (kısa periyot)')).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText('Enlem'), { target: { value: '40.0' } })
    await waitFor(() => {
      expect(
        screen.queryByText('SDS — Tasarım spektral ivme (kısa periyot)'),
      ).not.toBeInTheDocument()
    })
  })
})
