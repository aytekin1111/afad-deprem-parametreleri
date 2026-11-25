import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet'
import iconUrl from 'leaflet/dist/images/marker-icon.png'
import iconShadowUrl from 'leaflet/dist/images/marker-shadow.png'

L.Icon.Default.mergeOptions({ iconUrl, shadowUrl: iconShadowUrl })

const TURKEY_CENTER: [number, number] = [39.0, 35.0]

function ClickHandler({ onSelect }: { onSelect: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

interface MapPickerProps {
  onSelect: (lat: number, lon: number) => void
  marker?: [number, number]
}

export default function MapPicker({ onSelect, marker }: MapPickerProps) {
  useEffect(() => {
    // Leaflet needs a layout recalculation when mounted in a flex container.
    const timer = setTimeout(() => window.dispatchEvent(new Event('resize')), 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="h-[420px] w-full overflow-hidden rounded-lg border border-gray-300">
      <MapContainer
        center={TURKEY_CENTER}
        zoom={6}
        minZoom={5}
        maxZoom={12}
        maxBounds={[[35.5, 25.5], [42.5, 45.5]]}
        scrollWheelZoom={true}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onSelect={onSelect} />
        {marker && <Marker position={marker} />}
      </MapContainer>
    </div>
  )
}
