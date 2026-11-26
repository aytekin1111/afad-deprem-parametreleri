import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'

/** Rapor kartını A4 dikey PDF olarak indirir. Harita kartın dışında bırakılmalıdır. */
export async function downloadReportPdf(node: HTMLElement, filename: string): Promise<void> {
  const dataUrl = await toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff' })

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const gutter = 18 // sol ciltpayı
  const margin = 10 // üst, alt ve sağ kenar boşlukları
  const availableWidth = pageWidth - gutter - margin
  const availableHeight = pageHeight - 2 * margin

  const props = pdf.getImageProperties(dataUrl)
  const ratio = Math.min(availableWidth / props.width, availableHeight / props.height)
  const width = props.width * ratio
  const height = props.height * ratio
  const x = gutter + (availableWidth - width) / 2

  pdf.addImage(dataUrl, 'PNG', x, margin, width, height)
  pdf.save(filename)
}
