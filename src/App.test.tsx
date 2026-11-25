import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import App from './App'

vi.mock('./components/MapPicker', () => ({
  default: () => <div data-testid="map-mock" />,
}))

vi.mock('./lib/gridLoader', () => ({
  loadGrid: vi.fn().mockResolvedValue([]),
  parseGridCsvLine: vi.fn(),
}))

describe('App', () => {
  it('Türkiye dışı koordinat için uyarı gösterir', async () => {
    render(<App />)
    const button = await screen.findByRole('button', { name: /hesapla/i })
    fireEvent.change(screen.getByLabelText('Enlem'), { target: { value: '10' } })
    fireEvent.change(screen.getByLabelText('Boylam'), { target: { value: '10' } })
    fireEvent.click(button)
    await waitFor(() => {
      expect(screen.getByText(/Türkiye sınırları dışında/i)).toBeInTheDocument()
    })
  })
})
