interface CoordinateInputProps {
  lat: number
  lon: number
  onChange: (lat: number, lon: number) => void
}

const inRange = (v: number, min: number, max: number) => v >= min && v <= max

export default function CoordinateInput({ lat, lon, onChange }: CoordinateInputProps) {
  const latValid = inRange(lat, 35.5, 42.5)
  const lonValid = inRange(lon, 25.5, 45.5)

  const inputClass = (valid: boolean) =>
    `w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 ${
      valid
        ? 'border-gray-300 focus:border-blue-500 focus:ring-blue-200'
        : 'border-red-500 focus:border-red-500 focus:ring-red-200'
    }`

  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label htmlFor="lat" className="mb-1 block text-sm font-medium text-gray-700">
          Enlem
        </label>
        <input
          id="lat"
          type="number"
          step="0.0001"
          min={35.5}
          max={42.5}
          value={Number.isFinite(lat) ? lat : ''}
          onChange={(e) => onChange(Number(e.target.value), lon)}
          className={inputClass(latValid)}
          aria-label="Enlem"
        />
      </div>
      <div>
        <label htmlFor="lon" className="mb-1 block text-sm font-medium text-gray-700">
          Boylam
        </label>
        <input
          id="lon"
          type="number"
          step="0.0001"
          min={25.5}
          max={45.5}
          value={Number.isFinite(lon) ? lon : ''}
          onChange={(e) => onChange(lat, Number(e.target.value))}
          className={inputClass(lonValid)}
          aria-label="Boylam"
        />
      </div>
    </div>
  )
}
