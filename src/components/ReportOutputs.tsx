import type { TbdyResult } from '../types'

interface OutputItem {
  label: string
  value: number
  description: string
}

interface ReportOutputsProps {
  result: TbdyResult
}

export default function ReportOutputs({ result }: ReportOutputsProps) {
  const items: OutputItem[] = [
    {
      label: 'Ss',
      value: result.ss,
      description:
        'Kısa periyot (0.2 s) harita spektral ivme katsayısı. Referans zemin Vs30 = 760 m/s ve %5 sönüm için tanımlanmıştır.',
    },
    {
      label: 'S1',
      value: result.s1,
      description: '1.0 saniye periyot için harita spektral ivme katsayısı (boyutsuz).',
    },
    {
      label: 'PGA',
      value: result.pga,
      description: 'Tepe yer ivmesi. Yer hareketinin en büyük ivme değeri, yerçekimi ivmesi (g) cinsindendir.',
    },
    {
      label: 'PGV',
      value: result.pgv,
      description: 'Tepe yer hızı. Yer hareketinin en büyük hız değeri, cm/s cinsindendir.',
    },
  ]

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-gray-800">2. Çıktılar</h2>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-gray-900">{item.label}</span>
              <span className="text-base font-bold tabular-nums text-blue-700">
                {item.value.toFixed(3)}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-gray-600">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
