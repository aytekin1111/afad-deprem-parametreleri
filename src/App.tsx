import { useEffect, useRef, useState } from 'react'
import MapPicker from './components/MapPicker'
import ReportCard from './components/ReportCard'
import ReportInputs from './components/ReportInputs'
import ReportOutputs from './components/ReportOutputs'
import ReportCoefficients from './components/ReportCoefficients'
import { loadGrid } from './lib/gridLoader'
import { interpolateGrid } from './lib/interpolate'
import { computeTbdyLevel } from './lib/computeTbdyLevel'
import { downloadReportPdf } from './lib/pdfExport'
import { trackVisit } from './lib/visitTracker'
import type { GridRow, HazardLevel, SoilClass, TbdyResult } from './types'

const TURKEY = { minLat: 35.5, maxLat: 42.5, minLon: 25.5, maxLon: 45.5 }
const DEFAULT_TITLE = 'Deprem Tasarım Parametreleri Raporu'

export default function App() {
  const [title, setTitle] = useState(DEFAULT_TITLE)
  const [ddLevel, setDdLevel] = useState<HazardLevel>('DD2')
  const [lat, setLat] = useState(39.0)
  const [lon, setLon] = useState(35.0)
  const [soilClass, setSoilClass] = useState<SoilClass>('ZC')
  const [gridRows, setGridRows] = useState<GridRow[]>([])
  const [result, setResult] = useState<TbdyResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pdfBusy, setPdfBusy] = useState(false)
  const reportRef = useRef<HTMLDivElement>(null)
  const visitTracked = useRef(false)

  useEffect(() => {
    if (visitTracked.current) return
    visitTracked.current = true
    void trackVisit()
  }, [])

  useEffect(() => {
    loadGrid()
      .then(setGridRows)
      .catch(() => setError('Deprem tehlike verisi yüklenemedi. Sayfayı yenileyin.'))
      .finally(() => setLoading(false))
  }, [])

  function clearResult() {
    setResult(null)
    setError(null)
  }

  function handleCoordinateChange(nextLat: number, nextLon: number) {
    setLat(nextLat)
    setLon(nextLon)
    clearResult()
  }

  function handleSoilChange(nextSoil: SoilClass) {
    setSoilClass(nextSoil)
    clearResult()
  }

  function handleDdChange(nextLevel: HazardLevel) {
    setDdLevel(nextLevel)
    clearResult()
  }

  function handleCalculate() {
    clearResult()

    if (lat < TURKEY.minLat || lat > TURKEY.maxLat || lon < TURKEY.minLon || lon > TURKEY.maxLon) {
      setError('Koordinat Türkiye sınırları dışında.')
      return
    }
    if (soilClass === 'ZF') {
      setError('ZF zemin sınıfı için sahaya özgü analiz gerekir.')
      return
    }
    if (gridRows.length === 0) {
      setError('Veri henüz yüklenmedi. Lütfen bekleyin.')
      return
    }

    const raw = interpolateGrid(gridRows, lon, lat)
    if (!raw) {
      setError('Bu koordinat için veri bulunamadı.')
      return
    }

    const computed = computeTbdyLevel(raw, soilClass, ddLevel)
    if ('error' in computed) setError(computed.error)
    else setResult(computed)
  }

  async function handlePdf() {
    if (!reportRef.current) return
    setPdfBusy(true)
    try {
      await downloadReportPdf(reportRef.current, `${title.trim() || 'rapor'}.pdf`)
    } catch {
      setError('PDF oluşturulamadı. Lütfen tekrar deneyin.')
    } finally {
      setPdfBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">TBDY 2018 Deprem Parametreleri</h1>
              <p className="mt-1 text-sm text-gray-600">
                Konum, deprem düzeyi ve zemin sınıfına göre tasarım raporu oluşturun.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCalculate}
                disabled={loading}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {loading ? 'Veri yükleniyor…' : 'Hesapla'}
              </button>
              <button
                onClick={handlePdf}
                disabled={!result || pdfBusy}
                className="rounded-md bg-gray-800 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-900 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {pdfBusy ? 'PDF hazırlanıyor…' : 'PDF İndir'}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
        </header>

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside>
            <MapPicker onSelect={handleCoordinateChange} marker={[lat, lon]} />
            <p className="mt-1 text-xs text-gray-500">Haritaya tıklayarak da konum seçebilirsiniz.</p>
          </aside>

          <ReportCard ref={reportRef} title={title}>
            <ReportInputs
              title={title}
              ddLevel={ddLevel}
              soilClass={soilClass}
              lat={lat}
              lon={lon}
              onTitleChange={setTitle}
              onDdChange={handleDdChange}
              onSoilChange={handleSoilChange}
              onCoordinateChange={handleCoordinateChange}
            />
            {result && (
              <>
                <ReportOutputs result={result} />
                <ReportCoefficients result={result} />
              </>
            )}
          </ReportCard>
        </div>
      </div>
    </main>
  )
}
