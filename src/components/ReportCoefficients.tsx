import SpectrumChart from './SpectrumChart'
import { spectrumSeries, verticalSeries, spectrumYMax } from '../lib/spectrum'
import type { TbdyResult } from '../types'

interface ReportCoefficientsProps {
  result: TbdyResult
}

export default function ReportCoefficients({ result }: ReportCoefficientsProps) {
  const horizontalPoints = spectrumSeries(result, 8)
  const verticalPoints = verticalSeries(result, 3)
  const horizontalYMax = spectrumYMax(horizontalPoints)
  const verticalYMax = spectrumYMax(verticalPoints)

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="mb-3 text-base font-semibold text-gray-800">
        3. Tasarım Spektral İvme Katsayıları
      </h2>

      <div className="space-y-3">
        <div className="border-b border-gray-100 pb-3">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-gray-900">SDS</span>
            <span className="text-sm tabular-nums text-gray-600">
              {result.ss.toFixed(3)} × {result.fs.toFixed(3)} ={' '}
              <strong className="text-base font-bold text-blue-700">
                {result.sds.toFixed(3)}
              </strong>
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            Kısa periyot tasarım spektral ivme katsayısı. SDS = Ss · Fs bağıntısı ile yerel zemin
            etkisi dikkate alınarak elde edilir (TBDY 2018, Denk. 2.1).
          </p>
        </div>
        <div className="border-b border-gray-100 pb-3">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-semibold text-gray-900">SD1</span>
            <span className="text-sm tabular-nums text-gray-600">
              {result.s1.toFixed(3)} × {result.f1.toFixed(3)} ={' '}
              <strong className="text-base font-bold text-blue-700">
                {result.sd1.toFixed(3)}
              </strong>
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            1.0 saniye periyot için tasarım spektral ivme katsayısı. SD1 = S1 · F1 bağıntısı ile
            hesaplanır (TBDY 2018, Denk. 2.1).
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <SpectrumChart
          title="Yatay Elastik Tasarım Spektrumu"
          xTicks={[0, 2, 4, 6, 8]}
          yMax={horizontalYMax}
          points={horizontalPoints}
          color="#2563eb"
        />
        <SpectrumChart
          title="Düşey Elastik Tasarım Spektrumu"
          xTicks={[0, 1, 2, 3]}
          yMax={verticalYMax}
          points={verticalPoints}
          color="#dc2626"
        />
      </div>
    </section>
  )
}
