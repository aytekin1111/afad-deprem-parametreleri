# Çalışma Kaydı — AFAD Deprem Parametreleri

Proje: `H:\yztuzak\tbdy-parametre`
GitHub: https://github.com/aytekin1111/afad-deprem-parametreleri
Site: https://aytekin1111.github.io/afad-deprem-parametreleri/

Bu dosya, projenin başlangıcından bugüne kadar yapılan tüm çalışmanın kronolojik kaydıdır.
Detaylı tasarım ve uygulama planları `docs/superpowers/` altındadır. Kesin değişiklik geçmişi
`git log` ile de okunabilir.

---

## Genel Bakış

Türkiye için TBDY 2018 deprem tasarım parametrelerini üreten, tamamen statik bir web uygulaması.
Kullanıcı enlem/boylam, deprem yer hareketi düzeyi (DD-1…DD-4) ve yerel zemin sınıfı (ZA–ZF)
girer; uygulama AFAD Türkiye Deprem Tehlike Haritası ızgara verisinden Ss, S1, PGA, PGV
değerlerini okur, TBDY 2018 Tablo 2.1/2.2 ile Fs/F1 katsayılarını uygular ve SDS, SD1, TA, TB,
TL ile yatay/düşey elastik tasarım spektrumlarını üretir. Sonuç tek sayfalık rapor olarak
görüntülenir ve A4 PDF olarak indirilebilir.

**Veri:** AFAD TDTH ızgara CSV'si, 14.037 satır, 0.1° çözünürlük, 1.52 MB. Kaynak:
`muhammedsural/TSC2018_Design` (MIT). Uygulamaya gömülüdür; AFAD sunucusuna bağımlı değildir.

**Teknoloji:** React + Vite + TypeScript (strict), Tailwind CSS v4, React-Leaflet, Vitest,
html-to-image, jspdf. Backend yok.

---

## Faz 1 — Temel Uygulama (26 Kasım 2026, 01:21–01:34)

| Saat | Commit | İş |
|---|---|---|
| 01:21 | `15eccae` | Vite + React + TS iskeleti, Tailwind v4, Vitest |
| 01:22 | `6b088df` | AFAD TDTH CSV indirildi; grid loader ve PGV sütun terslemesi düzeltildi |
| 01:22 | `c132dab` | Bilineer interpolasyon |
| 01:23 | `96d30e0` | TBDY 2018 zemin katsayı tabloları (Fs / F1) |
| 01:24 | `263111d` | SDS, SD1, TA, TB, TL hesabı |
| 01:24 | `1cf075f` | Leaflet harita bileşeni |
| 01:25 | `1c8f969` | Koordinat ve zemin sınıfı form bileşenleri |
| 01:25 | `3784ee4` | 4 DD düzeyli sonuç tablosu |
| 01:27 | `bee901f` | Uygulama entegrasyonu |
| 01:28 | `f17a9db` | Son dokunuşlar ve build doğrulama |
| 01:34 | `b085b3a` | **Kritik düzeltme:** zemin tablolarına 6. kolon eklendi |

**Kritik düzeltme ayrıntısı:** İlk uygulamada Tablo 2.1/2.2'nin 6. kolonu (Ss ≥ 1.50,
S1 ≥ 0.60) eksikti. Resmî TBDY 2018 PDF'i doğrulandı; yüksek tehlikeli noktalarda SDS yaklaşık
%12 hatalı hesaplanıyordu. 6. kolon eklendi (ZE Fs=0.8, ZC/ZD/ZE F1=1.4/1.7/2.0). Ayrıca girdi
değişince eski sonuçların görünür kalması sorunu ve eksik happy-path testi giderildi.
Bağımsız kod incelemesi bu hatayı yakaladı.

**Doğrulama:** 23/23 test, build temiz.

---

## Faz 2 — Rapor Görünümü ve PDF (26 Kasım 2026, 11:37–11:44)

Kullanıcı talebi: 5 girdi (Rapor Başlığı, DD düzeyi, zemin sınıfı, enlem, boylam) ve 3 bölümlü
rapor. 2. bölümde Ss/S1/PGA/PGV alt alta ve açıklamalı; 3. bölümde SDS/SD1 alt alta ve
açıklamalı, altında yan yana yatay/düşey spektrum grafikleri; PDF çıktısı.

| Saat | Commit | İş |
|---|---|---|
| 11:37 | `2d59a6d` | Tek DD düzeyi sarmalayıcısı, html-to-image + jspdf bağımlılıkları |
| 11:38 | `256e681` | TBDY Denk. (2.2), (2.5), (2.6) spektrum fonksiyonları |
| 11:39 | `753978e` | Inline SVG spektrum grafiği bileşeni |
| 11:40 | `48a2a11` | 3 bölümlü rapor bileşenleri (girdiler, çıktılar, katsayılar, kart) |
| 11:41 | `2015dba` | PDF indirme yardımcısı |
| 11:44 | `e1d633d` | App entegrasyonu, eski 4 düzeyli tablonun kaldırılması |

**Kullanıcı kararları:** yatay grafik x ekseni 0/2/4/6/8 s, düşey 0/1/2/3 s; y ekseni
0/0.25/0.5/0.75 ve SDS > 0.75 olduğunda otomatik genişleme; PDF'de harita olmayacak.

**Bağımsız final review:** Critical/Important bulgu yok, 4 minor öneri (ertelendi).

**Doğrulama:** 38/38 test, build temiz.

---

## Faz 3 — GitHub ve Görsel Düzeltmeler (26 Kasım 2026, 12:05–12:17)

| Saat | Commit | İş |
|---|---|---|
| 12:05 | `4c5220c` | PDF ciltpayı (sol 18 mm, yatayda ortalanma), alt nota, GitHub Pages altyapısı |
| 12:17 | `4b7643e` | Kırmızı sismograf favicon, gök mavisi grafik ızgarası, nota sadeleştirme |

- GitHub repo açıldı: `aytekin1111/afad-deprem-parametreleri` (public)
- GitHub Pages etkinleştirildi; kaynak: GitHub Actions
- `.github/workflows/deploy.yml`: push → test → build → Pages deploy
- Vite base path `/afad-deprem-parametreleri/`, `public/.nojekyll`
- Favicon: beyaz zemin üzerinde kırmızı zigzag (sismograf izi)
- Alt notadan site adresi kaldırıldı

**Doğrulama:** 41/41 test, deploy başarılı, site ve favicon HTTP 200.

---

## Faz 4 — Trafik, Önbellek ve Ziyaret Sayacı (26–27 Kasım 2026)

| Saat | Commit | İş |
|---|---|---|
| 23:55 | `4c4c1e0` | AFAD CSV tarayıcı önbelleği (tekrar açılışta indirme yok) |
| 00:52 | `5cbb85a` | Görünmez ziyaret sayacı |

**Trafik analizi:** GitHub Pages yumuşak sınırı 100 GB/ay. Ölçülen gerçek indirme boyutları
(gzip): CSV 506 KB, ana JS 249 KB, CSS 10 KB, HTML 430 B → ilk açılış ~765 KB. Bu, aylık
yaklaşık 130 bin ilk açılışa karşılık gelir.

**CSV önbelleği:** Veri ilk açılışta `localStorage` anahtarı `afad_grid_csv_v1` altına kaydedilir;
sonraki açılışlarda ağ isteği yapılmaz. Özel mod/kota hatasında sessizce fetch'e dönülür.
Tekrar açılış trafiği ~765 KB'dan ~260 KB'a düşer.

**Ziyaret sayacı:** Yalnızca `aytekin1111.github.io` adresinde, sayfa açılışında bir kez,
görünmez bir `fetch` isteği gönderilir. Çerez yok, profil yok. Servis:
`countapi.mileshilliard.com`. Sayaç okuma adresi:
https://countapi.mileshilliard.com/api/v1/get/aytekin1111-afad-deprem-parametreleri

**Doğrulama:** 47/47 test, build temiz, her değişiklikten sonra GitHub Actions deploy başarılı.

---

## Faz 5 — Çarpım Gösterimi (27 Kasım 2026)

SDS ve SD1 satırlarında artık çarpım açıkça görünüyor: `SDS = Ss × Fs = Sonuç` ve
`SD1 = S1 × F1 = Sonuç`. Böylece zemin katsayılarının sonuca etkisi raporda doğrudan okunabiliyor.
3 yeni test eklendi; toplam 49/49 test geçiyor. Değişiklik hem yerel projeye hem yayındaki siteye
uygulandı.

---

## Alınan Kararlar ve Gerekçeleri

- **Tailwind v3 yerine v4:** npm en yeni sürümü kurdu; CSS-first config ve Vite plugin kullanıldı,
  `tailwind.config.js`/`postcss.config.js` gerekmedi.
- **6 kolonlu zemin tabloları:** Plan'da 5 kolon ve clamp değeri 0.9 yazıyordu; resmî yönetmelik
  6 kolon tanımlıyor. "TBDY 2018 uyumluluğu" kısıtı geçerli sayıldı, plan detayı geçersiz.
- **Repo adı:** Kullanıcı seçenekte `tbdy-deprem-parametreleri`'i seçti ancak site URL'ini
  `afad-deprem-parametreleri` olarak yazdı. URL ile tutarlılık için ikinci isim kullanıldı.
- **Grafikler için harici kütüphane yok:** Inline SVG yeterli ve PDF rasterizasyonuna uygun.
- **PDF'de harita yok:** OSM tile'ları cross-origin olduğu için rasterizasyonda boş çıkabilir.
- **localStorage (IndexedDB yerine):** 1.52 MB veri için yeterli,test edilebilir, ek bağımlılık yok.
- **Ücretsiz sayaç servisi:** Kayıt gerektirmeyen, çerezsiz bir counter API seçildi. Daha detaylı
  analiz istenirse GoatCounter'a kayıt gerekecek.

---

## Bilinen Kısıtlar / Ertelenenler

- ZF zemin sınıfı için hesaplama yapılmaz; "sahaya özgü analiz gerekir" mesajı gösterilir.
- Türkiye sınırları dışındaki koordinatlar reddedilir; ızgara deniz noktalarında veri yok.
- GitHub Pages için SLA yok; 100 GB/ay yumuşak sınır aşılırsa 429 veya hizmet kesintisi olabilir.
- Workflow'ta Node 20 kullanımına dair GitHub uyarısı var; işlemler başarıyla tamamlanıyor.
- Sayaç sayfa açılışını sayar; benzersiz ziyaretçi ayrımı yapmaz.
- Bağımsız incelemeden kalan minor öneriler: ölü TLD dalı, PDF testinde kök doğrulaması,
  başlık değişimi testi, grafik polyline rengi testi.

---

## Çalıştırma

```bash
cd H:\yztuzak\tbdy-parametre
npm install
npm run dev
```

Test ve derleme:

```bash
npx vitest run --pool=threads
npm run build
```

> Not: Bu ortamda Vitest'in varsayılan forks havuzu worker başlatamadığında `--pool=threads`
> kullanılır. GitHub Actions workflow'unda da aynı komut kullanılır.

---

## Dosya Haritası (özet)

| Yol | Görev |
|---|---|
| `src/lib/gridLoader.ts` | CSV indirme/önbellek/parse |
| `src/lib/gridCache.ts` | localStorage önbelleği |
| `src/lib/interpolate.ts` | Bilineer interpolasyon |
| `src/lib/soilFactors.ts` | TBDY Tablo 2.1 / 2.2 |
| `src/lib/tbdy.ts` | SDS/SD1/TA/TB/TL hesabı |
| `src/lib/computeTbdyLevel.ts` | Tek DD düzeyi sarmalayıcısı |
| `src/lib/spectrum.ts` | Yatay/düşey spektrum eğrileri |
| `src/lib/pdfExport.ts` | A4 PDF üretimi |
| `src/lib/visitTracker.ts` | Görünmez ziyaret sayacı |
| `src/components/MapPicker.tsx` | Leaflet harita |
| `src/components/Report*.tsx` | 3 bölümlü rapor ve grafikler |
| `public/data/afad_grid.csv` | Gömülü AFAD TDTH verisi |
| `.github/workflows/deploy.yml` | GitHub Pages dağıtımı |
| `docs/superpowers/` | Tasarım belgesi ve uygulama planları |
