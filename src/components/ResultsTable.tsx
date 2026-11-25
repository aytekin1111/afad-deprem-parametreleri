import type { TbdyResult } from '../types'

const LEVEL_LABELS = { DD1: 'DD-1', DD2: 'DD-2', DD3: 'DD-3', DD4: 'DD-4' } as const

type RowDef = {
  key: keyof TbdyResult
  label: string
  unit?: string
  emphasis?: boolean
}

const ROWS: RowDef[] = [
  { key: 'ss', label: 'Ss — Harita spektral ivme (kısa periyot)' },
  { key: 's1', label: 'S1 — Harita spektral ivme (1.0 s)' },
  { key: 'pga', label: 'PGA — Tepe yer ivmesi', unit: 'g' },
  { key: 'pgv', label: 'PGV — Tepe yer hızı', unit: 'cm/s' },
  { key: 'fs', label: 'Fs — Zemin katsayısı (kısa periyot)' },
  { key: 'f1', label: 'F1 — Zemin katsayısı (1.0 s)' },
  { key: 'sds', label: 'SDS — Tasarım spektral ivme (kısa periyot)', emphasis: true },
  { key: 'sd1', label: 'SD1 — Tasarım spektral ivme (1.0 s)', emphasis: true },
  { key: 'ta', label: 'TA — Köşe periyodu', unit: 's' },
  { key: 'tb', label: 'TB — Köşe periyodu', unit: 's' },
  { key: 'tl', label: 'TL — Köşe periyodu', unit: 's' },
]

const format = (v: number) => v.toFixed(3)

interface ResultsTableProps {
  results: TbdyResult[]
}

export default function ResultsTable({ results }: ResultsTableProps) {
  const byLevel = Object.fromEntries(results.map((r) => [r.level, r])) as Record<string, TbdyResult>

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-300 bg-white">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="bg-gray-100 text-gray-700">
            <th className="px-4 py-3 text-left font-semibold">Parametre</th>
            {(['DD1', 'DD2', 'DD3', 'DD4'] as const).map((level) => (
              <th key={level} className="px-4 py-3 text-right font-semibold">
                {LEVEL_LABELS[level]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr
              key={row.key}
              className={`border-t border-gray-200 ${row.emphasis ? 'bg-blue-50 font-bold text-blue-900' : 'text-gray-700'}`}
            >
              <td className="px-4 py-2 text-left">
                {row.label}
                {row.unit && <span className="ml-1 text-gray-400">({row.unit})</span>}
              </td>
              {(['DD1', 'DD2', 'DD3', 'DD4'] as const).map((level) => {
                const value = byLevel[level]?.[row.key]
                return (
                  <td key={level} className="px-4 py-2 text-right tabular-nums">
                    {typeof value === 'number' ? format(value) : '—'}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
