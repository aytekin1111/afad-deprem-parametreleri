import type { SoilClass } from '../types'

const SOIL_OPTIONS: { value: SoilClass; label: string }[] = [
  { value: 'ZA', label: 'ZA — Sağlam kaya' },
  { value: 'ZB', label: 'ZB — Az ayrışmış kaya' },
  { value: 'ZC', label: 'ZC — Çok sıkı kum / çakıl' },
  { value: 'ZD', label: 'ZD — Orta sıkı zemin' },
  { value: 'ZE', label: 'ZE — Gevşek zemin' },
  { value: 'ZF', label: 'ZF — Sahaya özgü analiz gerekir' },
]

interface SoilSelectorProps {
  soilClass: SoilClass
  onChange: (soil: SoilClass) => void
}

export default function SoilSelector({ soilClass, onChange }: SoilSelectorProps) {
  return (
    <div>
      <label htmlFor="soil" className="mb-1 block text-sm font-medium text-gray-700">
        Zemin Sınıfı
      </label>
      <select
        id="soil"
        value={soilClass}
        onChange={(e) => onChange(e.target.value as SoilClass)}
        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
        aria-label="Zemin sınıfı"
      >
        {SOIL_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
