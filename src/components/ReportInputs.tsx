import CoordinateInput from './CoordinateInput'
import SoilSelector from './SoilSelector'
import type { HazardLevel, SoilClass } from '../types'

const DD_OPTIONS: { value: HazardLevel; label: string }[] = [
  { value: 'DD1', label: 'DD-1 — 2475 yıl (50 yılda %2)' },
  { value: 'DD2', label: 'DD-2 — 475 yıl (50 yılda %10)' },
  { value: 'DD3', label: 'DD-3 — 72 yıl (50 yılda %50)' },
  { value: 'DD4', label: 'DD-4 — 43 yıl (50 yılda %68)' },
]

interface ReportInputsProps {
  title: string
  ddLevel: HazardLevel
  soilClass: SoilClass
  lat: number
  lon: number
  onTitleChange: (value: string) => void
  onDdChange: (value: HazardLevel) => void
  onSoilChange: (value: SoilClass) => void
  onCoordinateChange: (lat: number, lon: number) => void
}

export default function ReportInputs({
  title,
  ddLevel,
  soilClass,
  lat,
  lon,
  onTitleChange,
  onDdChange,
  onSoilChange,
  onCoordinateChange,
}: ReportInputsProps) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-gray-800">1. Kullanıcı Girdileri</h2>
      <div className="space-y-3">
        <div>
          <label htmlFor="report-title" className="mb-1 block text-sm font-medium text-gray-700">
            Rapor Başlığı
          </label>
          <input
            id="report-title"
            aria-label="Rapor Başlığı"
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
        </div>
        <div>
          <label htmlFor="dd-level" className="mb-1 block text-sm font-medium text-gray-700">
            Deprem Yer Hareketi Düzeyi
          </label>
          <select
            id="dd-level"
            aria-label="Deprem Yer Hareketi Düzeyi"
            value={ddLevel}
            onChange={(e) => onDdChange(e.target.value as HazardLevel)}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          >
            {DD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <SoilSelector soilClass={soilClass} onChange={onSoilChange} />
        <CoordinateInput lat={lat} lon={lon} onChange={onCoordinateChange} />
      </div>
    </section>
  )
}
