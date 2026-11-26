const CACHE_KEY = 'afad_grid_csv_v1'

/** Tarayıcıda saklanan CSV metnini okur. Kullanılamıyorsa null döner. */
export function readCachedCsv(): string | null {
  try {
    return localStorage.getItem(CACHE_KEY)
  } catch {
    return null
  }
}

/** CSV metnini tarayıcıya kaydeder. Kota/erişim hatası durumunda sessizce atlanır. */
export function writeCachedCsv(text: string): void {
  try {
    localStorage.setItem(CACHE_KEY, text)
  } catch {
    // Özel mod veya kota aşımı: veri her açılışta yeniden indirilir.
  }
}
