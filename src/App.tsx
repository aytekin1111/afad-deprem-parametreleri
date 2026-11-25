import { useEffect, useState } from 'react'
import CoordinateInput from './components/CoordinateInput'
import SoilSelector from './components/SoilSelector'
import MapPicker from './components/MapPicker'
import ResultsTable from './components/ResultsTable'
import { loadGrid } from './lib/gridLoader'
import { interpolateGrid } from './lib/interpolate'
import { computeTbdy } from './lib/tbdy'
import type { GridRow, SoilClass, TbdyResult } from './types'

const TURKEY = { minLat: 35.5, maxLat: 42.5, minLon: 25.5, maxLon: 45.5 }

export default function App() {
  const [lat, setLat] = useState(39.0)
  const [lon, setLon] = useState(35.0)
  const [soilClass, setSoilClass] = useState<SoilClass>('ZC')
  const [gridRows, setGridRows] = useState<GridRow[]>([])
  const [results, setResults] = useState<TbdyResult[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadGrid()
      .then(setGridRows)
      .catch(() => setError('Deprem tehlike verisi yüklenemedi. Sayfayı yenileyin.'))
      .finally(() => setLoading(false))
  }, [])

  function handleInputChange(nextLat: number, nextLon: number) {
    setLat(nextLat)
    setLon(nextLon)
    setResults(null)
    setError(null)
  }

  function handleSoilChange(nextSoil: SoilClass) {
    setSoilClass(nextSoil)
    setResults(null)
    setError(null)
  }

  function handleCalculate() {
    setError(null)
    setResults(null)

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

    const computed = computeTbdy(raw, soilClass)
    if ('error' in computed) setError(computed.error)
    else setResults(computed)
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">TBDY 2018 Deprem Parametreleri</h1>
          <p className="mt-1 text-sm text-gray-600">
            Konum ve zemin sınıfı seçin; tasarım spektral ivme katsayılarını görün.
          </p>
        </header>

        <div className="mb-6 flex flex-col gap-6 md:flex-row">
          <section className="w-full space-y-4 rounded-lg border border-gray-300 bg-white p-4 md:w-80 md:shrink-0">
            <CoordinateInput lat={lat} lon={lon} onChange={handleInputChange} />
            <SoilSelector soilClass={soilClass} onChange={handleSoilChange} />
            <button
              onClick={handleCalculate}
              disabled={loading}
              className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {loading ? 'Veri yükleniyor…' : 'Hesapla'}
            </button>
            {error && (
              <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
          </section>

          <section className="w-full">
            <MapPicker onSelect={handleInputChange} marker={[lat, lon]} />
            <p className="mt-1 text-xs text-gray-500">Haritaya tıklayarak da konum seçebilirsiniz.</p>
          </section>
        </div>

        {results && <ResultsTable results={results} />}

        <footer className="mt-6 text-xs text-gray-500">
          Veri kaynağı: AFAD Türkiye Deprem Tehlike Haritası (TDTH), 2018 — MIT lisanslı{' '}
          <a
            className="underline hover:text-gray-700"
            href="https://github.com/muhammedsural/TSC2018_Design"
            target="_blank"
            rel="noreferrer"
          >
            kaynak
          </a>
          . Sonuçlar bilgilendirme amaçlıdır; mühendislik tasarımı için TBDY 2018 ve yetkili veriler esas alınmalıdır.
        </footer>
      </div>
    </main>
  )
}
