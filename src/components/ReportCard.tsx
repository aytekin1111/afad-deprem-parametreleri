import { forwardRef, type ReactNode } from 'react'

interface ReportCardProps {
  title: string
  children: ReactNode
}

const ReportCard = forwardRef<HTMLDivElement, ReportCardProps>(function ReportCard(
  { title, children },
  ref,
) {
  return (
    <div ref={ref} className="space-y-4 rounded-lg bg-white p-5 shadow-sm">
      <div className="border-b-2 border-blue-600 pb-3">
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        <p className="mt-1 text-xs text-gray-500">TBDY 2018 — Deprem Tasarım Parametreleri Raporu</p>
      </div>
      {children}
      <p className="border-t border-gray-200 pt-3 text-[11px] leading-relaxed text-gray-500">
        Site: https://aytekin1111.github.io/afad-deprem-parametreleri/ — Veri kaynağı: AFAD
        Türkiye Deprem Tehlike Haritası (TDTH), 2018. Sonuçlar bilgilendirme amaçlıdır; mühendislik
        tasarımı için TBDY 2018 ve yetkili veriler esas alınmalıdır.
      </p>
    </div>
  )
})

export default ReportCard
