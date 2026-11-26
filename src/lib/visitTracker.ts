const KEY = 'aytekin1111-afad-deprem-parametreleri'
const BASE = 'https://countapi.mileshilliard.com/api/v1'
const PRODUCTION_HOST = 'aytekin1111.github.io'

/** Toplam açılış sayısını okumak için kullanılabilecek adres. */
export function visitCountUrl(): string {
  return `${BASE}/get/${KEY}`
}

/**
 * Gerçek sitede bir sayfa açılışını sayar. Geliştirme ortamında ve testlerde
 * istek gönderilmez; sayaç servisi kapalıysa hata yutulur.
 */
export async function trackVisit(hostname: string = window.location.hostname): Promise<void> {
  if (hostname !== PRODUCTION_HOST) return
  try {
    await fetch(`${BASE}/hit/${KEY}`, { mode: 'no-cors', keepalive: true })
  } catch {
    // Sayaç servisi erişilemezse site normal çalışmaya devam eder.
  }
}
