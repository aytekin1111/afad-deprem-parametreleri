import { describe, it, expect, vi } from 'vitest'
import { downloadReportPdf } from './pdfExport'

const { mockToPng, mockAddImage, mockSave, mockGetImageProperties } = vi.hoisted(() => ({
  mockToPng: vi.fn(),
  mockAddImage: vi.fn(),
  mockSave: vi.fn(),
  mockGetImageProperties: vi.fn(),
}))

vi.mock('html-to-image', () => ({ toPng: mockToPng }))

vi.mock('jspdf', () => ({
  jsPDF: class {
    internal = { pageSize: { getWidth: () => 210, getHeight: () => 297 } }
    getImageProperties = mockGetImageProperties
    addImage = mockAddImage
    save = mockSave
  },
}))

describe('downloadReportPdf', () => {
  it('PNG verisini A4 PDF olarak kaydeder', async () => {
    mockToPng.mockResolvedValue('data:image/png;base64,AAA')
    mockGetImageProperties.mockReturnValue({ width: 800, height: 1000 })

    await downloadReportPdf(document.createElement('div'), 'rapor.pdf')

    expect(mockToPng).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ pixelRatio: 2, backgroundColor: '#ffffff' }),
    )
    // Ciltpayı 18 mm (sol), sağ 10 mm; görsel kalan alanda yatayda ortalanır.
    expect(mockAddImage).toHaveBeenCalledWith('data:image/png;base64,AAA', 'PNG', 18, 10, 182, 227.5)
    expect(mockSave).toHaveBeenCalledWith('rapor.pdf')
  })
})
