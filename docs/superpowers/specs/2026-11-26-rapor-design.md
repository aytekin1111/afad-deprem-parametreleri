# Rapor Görünümü ve PDF Çıktısı — Tasarım

## Amaç

Mevcut TBDY 2018 parametre aracını, kullanıcının girdi değerlerini ve hesap sonuçlarını tek sayfalık, yazdırılabilir bir **rapor** olarak sunacak şekilde yeniden düzenlemek. Kullanıcı raporu "PDF İndir" ile elde edebilecek.

Bu bir düzeltmedir: mevcut 4 DD düzeylik tablo kaldırılır; yerine tek seçili DD düzeyi için açıklamalı çıktılar ve yan yana spektrum grafikleri gelir.

## Kullanıcı Girdileri

Beş alan:

1. **Rapor Başlığı** — serbest metin, PDF'in en üstünde görünür, varsayılan "Deprem Tasarım Parametreleri Raporu"
2. **Deprem Yer Hareketi Düzeyi** — DD-1 / DD-2 / DD-3 / DD-4 seçimi, varsayılan DD-2
3. **Yerel Zemin Sınıfı** — ZA–ZF, varsayılan ZC
4. **Enlem** — sayısal, 35.5–42.5
5. **Boylam** — sayısal, 25.5–45.5

Harita koordinat seçici olarak kalır (önceki sürümde onaylanmıştı); girdi alanlarıyla senkron çalışır. Kaldırılmasını isterseniz bu tasarımda kolayca çıkarılır.

## Sayfa Yapısı — 3 Bölüm

### Bölüm 1 — Kullanıcı Girdileri

Beş girdi alanı, etiketleriyle birlikte, sade bir kart içinde. Harita bu kartın yanında/altında yardımcı olarak durur.

### Bölüm 2 — Çıktılar

Seçili DD düzeyi ve koordinat/zemine ait dört değer, **alt alta** (dikey liste). Her değerin hemen altında Türkçe açıklaması:

| Değer | Açıklama |
|-------|----------|
| Ss | Kısa periyot (0.2 s) harita spektral ivme katsayısı, referans zemin Vs30=760 m/s, %5 sönüm |
| S1 | 1.0 s periyot için harita spektral ivme katsayısı |
| PGA | Tepe yer ivmesi (g) |
| PGV | Tepe yer hızı (cm/s) |

### Bölüm 3 — Tasarım Spektral İvme Katsayıları

Önce iki katsayı **alt alta** ve açıklamaları:

| Değer | Açıklama |
|-------|----------|
| SDS | Kısa periyot tasarım spektral ivme katsayısı, SDS = Ss · Fs |
| SD1 | 1.0 s periyot tasarım spektral ivme katsayısı, SD1 = S1 · F1 |

Ardından **yan yana iki grafik**:

- **Yatay Elastik Tasarım Spektrumu** — TBDY 2018 Denk. (2.2)
- **Düşey Elastik Tasarım Spektrumu** — TBDY 2018 Denk. (2.5)

Grafik eksenleri (kullanıcı tarafından belirtildi):
- **Yatay** grafik: X ekseni `T(s)` — kılcallar **0, 2, 4, 6, 8**; alan 0–8 s. T_L=6 s dalı (T > 6 s için `SD1·T_L/T²`) görünür.
- **Düşey** grafik: X ekseni `T(s)` — kılcallar **0, 1, 2, 3**; alan 0–3 s (T_LD=3 s).
- İki grafikte de Y ekseni `SaeD(g)` — kılcallar 0, 0.25, 0.5, 0.75.

Eğri SDS > 0.75 olduğunda (yüksek tehlikeli DD-1 noktaları) y-ekseni otomatik genişler; 0/0.25/0.5/0.75 kılcalları korunur. yMax = `ceil(tepe/0.25)·0.25` (grafik başına ayrı).

Yatay spektrum formülleri — TBDY 2018 Denk. (2.2):
```
0 ≤ T ≤ T_A  : (0.4 + 0.6·T/T_A)·SDS
T_A ≤ T ≤ T_B : SDS
T_B ≤ T ≤ T_L : SD1/T
T ≥ T_L      : SD1·T_L/T²
```

Düşey spektrum formülleri (resmî PDF doğrulandı):
```
T_AD = T_A / 3 , T_BD = T_B / 3 , T_LD = T_L / 2
0 ≤ T ≤ T_AD : (0.32 + 0.48·T/T_AD)·SDS
T_AD ≤ T ≤ T_BD : 0.8·SDS
T_BD ≤ T ≤ T_LD : 0.8·SDS·T_BD/T
```
T_LD = 3 s olduğundan 0–3 s aralığı tam kapsanır.

## PDF Çıktısı

Rapor kartının üstünde "PDF İndir" butonu. `html-to-image` ile rapor DOM'u rasterize edilip `jspdf` ile A4 dikey PDF olarak kaydedilir. Bu yöntem Türkçe karakterleri ve grafikleri doğru aktarır; tarayıcı yazdırma ile uğraşılmaz.

**Harita PDF'ye dahil edilmez** (kullanıcı kararı): OSM tile'ları cross-origin olduğu için rasterizasyonda boş çıkabilir. Harita ekranda Bölüm 1'de kalır; PDF yakalaması yalnızca rapor kartını hedefler, girdi değerleri metin olarak yazılır. PDF ayarları: `pixelRatio: 2`, beyaz zemin, A4'e sığdırma; buton sonuçlar oluşana kadar devre dışı.

## Teknik Kararlar (builder'ın kendi kararı olarak işaretlendi)

- Grafikler elle yazılmış inline SVG (`recharts` eklenmez) — küçük, kontrol edilebilir, rasterizasyona uygun.
- PDF: `html-to-image` + `jspdf` — Türkçe karakter ve SVG doğruluğu için.
- Mevcut `lib/` hesaplama katmanı (gridLoader, interpolate, soilFactors, tbdy) değişmez; yalnızca `computeTbdy` yerine tek DD düzeyi seçen bir sarmalayıcı eklenir.
- Eski 4 düzeyli `ResultsTable` kaldırılır; yerini yeni rapor bileşenleri alır.
- Mevcut hesaplama testleri (gridLoader/interpolate/soilFactors/tbdy/integration) korunur. Eski `ResultsTable` kaldırıldığı için `App.test.tsx`'deki 2 eski etiket assertion'ı yeni rapor etiketlerine güncellenir. Yeni grafik/PDF davranışı için ek testler yazılır.
- DD değişimi diğer girdiler gibi mevcut "Hesapla" akışını tetikler; başlık değişimi sonuçları temizlemez.
- `computeTbdy` dışa açık kalır; tek DD düzeyi için `computeTbdyLevel(raw, soilClass, level)` sarmalayıcısı eklenir.
- Sayılar mevcut `toFixed(3)` ile biçimlendirilir; Fs/F1 değerleri de gösterilebilir. ZF ve sınır dışı hataları girdi kartında kalır.

## Hedefler / Hedef Dışı / Anti-hedefler

- **Hedef:** Tek sayfada okunabilir, PDF'e çıktısı alınabilir, TBDY 2018'e uygun rapor.
- **Hedef dışı:** DTS/BYS, bina önem katsayısı, azaltılmış spektrum, deprem kaydı seçimi.
- **Anti-hedef:** AFAD'ın karmaşık arayüzüne benzer çok sekmeli/karışık bir sayfa. Sadelik korunur.

## Kısıtlar

- Tüm hesaplamalar TBDY 2018'e uygun kalmalı (6 kolonlu zemin tabloları dahil).
- ZF seçilirse hesaplama yapılmaz, "sahaya özgü analiz gerekir" mesajı gösterilir.
- Türkiye dışı koordinat reddedilir.
- Veri kaynağı ve sorumluluk uyarısı raporun altında kalır.
