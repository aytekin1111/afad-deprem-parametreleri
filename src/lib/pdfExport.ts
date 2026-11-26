import { toPng } from 'html-to-image'
import { jsPDF } from 'jspdf'

/** Rapor kartını A4 dikey PDF olarak indirir. Harita kartın dışında bırakılmalıdır. */
export async function downloadReportPdf(node: HTMLElement, filename: string): Promise<void> {
  const dataUrl = await toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff' })

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const margin = 10

  const props = pdf.getImageProperties(dataUrl)
  const ratio = Math.min(
    (pageWidth - 2 * margin) / props.width,
    (pageHeight - 2 * margin) / props.height,
  )
  const width = props.width * ratio
  const height = props.height * ratio

  pdf.addImage(dataUrl, 'PNG', margin, margin, width, height)
  pdf.save(filename)
}
