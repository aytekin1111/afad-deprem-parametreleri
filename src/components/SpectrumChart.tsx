import type { SpectrumPoint } from '../lib/spectrum'

const W = 400
const H = 240
const PAD_L = 42
const PAD_R = 15
const PAD_T = 18
const PAD_B = 30
const PLOT_W = W - PAD_L - PAD_R
const PLOT_H = H - PAD_T - PAD_B

interface SpectrumChartProps {
  title: string
  xTicks: number[]
  yMax: number
  points: SpectrumPoint[]
  color?: string
}

export default function SpectrumChart({
  title,
  xTicks,
  yMax,
  points,
  color = '#2563eb',
}: SpectrumChartProps) {
  const maxT = Math.max(...xTicks)
  const yTicks: number[] = []
  for (let v = 0; v <= yMax + 1e-9; v += 0.25) yTicks.push(Number(v.toFixed(2)))

  const sx = (t: number) => PAD_L + (t / maxT) * PLOT_W
  const sy = (sa: number) => PAD_T + (1 - sa / yMax) * PLOT_H
  const polyline = points.map((p) => `${sx(p.t).toFixed(1)},${sy(p.sa).toFixed(1)}`).join(' ')

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <h4 className="mb-2 text-sm font-semibold text-gray-800">{title}</h4>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={title}>
        {yTicks.map((v) => (
          <g key={`y-${v}`}>
            <line
              x1={PAD_L}
              x2={W - PAD_R}
              y1={sy(v)}
              y2={sy(v)}
              stroke={v === 0 ? '#9ca3af' : '#e5e7eb'}
              strokeWidth={v === 0 ? 1.2 : 0.7}
            />
            <text x={PAD_L - 6} y={sy(v) + 3.5} textAnchor="end" fontSize="9" fill="#6b7280">
              {String(v)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <g key={`x-${t}`}>
            <line
              x1={sx(t)}
              x2={sx(t)}
              y1={PAD_T}
              y2={H - PAD_B}
              stroke={t === 0 ? '#9ca3af' : '#e5e7eb'}
              strokeWidth={t === 0 ? 1.2 : 0.7}
            />
            <text x={sx(t)} y={H - PAD_B + 14} textAnchor="middle" fontSize="9" fill="#6b7280">
              {String(t)}
            </text>
          </g>
        ))}
        <polyline points={polyline} fill="none" stroke={color} strokeWidth="2" />
        <text x={W / 2} y={H - 4} textAnchor="middle" fontSize="10" fill="#374151">
          T(s)
        </text>
        <text
          x={12}
          y={H / 2}
          textAnchor="middle"
          fontSize="10"
          fill="#374151"
          transform={`rotate(-90 12 ${H / 2})`}
        >
          SaeD(g)
        </text>
      </svg>
    </div>
  )
}
