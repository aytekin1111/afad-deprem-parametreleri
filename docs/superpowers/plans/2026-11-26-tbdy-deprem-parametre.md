# TBDY 2018 Deprem Parametre Sitesi — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Türkiye için enlem/boylam ve zemin sınıfı girişinden TBDY 2018 tasarım spektral ivme katsayılarını (SDS, SD1 ve türevleri) hesaplayan sade bir web uygulaması.

**Architecture:** Tamamen istemci taraflı (statik) React + Vite uygulaması. AFAD TDTH ızgara verisi (`AFAD_TDTH_parametre.csv`, 14 037 satır, 0.1° çözünürlük) `public/data/` altında barındırılır; sayfa açılışında fetch edilir. Bilineer interpolasyonla hedef koordinat değerleri hesaplanır, ardından TBDY 2018 Tablo 2.1/2.2 zemin katsayıları uygulanır. Backend veya harici API yoktur.

**Tech Stack:** React 18 + Vite + TypeScript, React-Leaflet 4 (harita), Tailwind CSS 3 (stil), Vitest (test)

**Spec:** `docs/superpowers/specs/` (bu plan spec belgesi yerine geçer)

---

## Global Constraints

- TypeScript strict mode açık, `any` yasak
- Tüm hesaplamalar TBDY 2018 Bölüm 2.3'e uygun olmalı
- ZF zemin sınıfı için "Sahaya özgü analiz gerekir" mesajı gösterilmeli, hesaplama yapılmamalı
- DD-1 (T_R = 2475 yıl), DD-2 (475 yıl), DD-3 (72 yıl), DD-4 (43 yıl) — tüm düzeyler gösterilmeli
- Türkiye sınırları dışındaki koordinatlar için hata mesajı
- TL = 6.0 s (TBDY 2018 Madde 2.3.4)
- Veri dosyası: `public/data/afad_grid.csv` — MIT lisanslı, kaynak gösterilecek

## Review Focus

- **Interpolasyon sınır durumu:** Koordinat tam ızgara noktasına denk geldiğinde bölme sıfırı hatası vermemeli → `interpolate.test.ts`'de exact-match testi
- **Fs/F1 tablo dışı değer:** Ss > 1.25 veya S1 > 0.50 olduğunda tablo üst sınırı uygulanmalı → `soilFactors.test.ts`'de clamp testi
- **ZA/ZB zemin katsayısı sabit 0.8:** Tablo interpolasyonu yapmadan sabit döndürmeli → `soilFactors.test.ts`'de ZA testi
- **CSV parse hatası:** Eksik/bozuk satır olduğunda uygulama çökmemeli, hata loglanmalı → `gridLoader.test.ts`'de malformed-row testi
- **Türkiye dışı koordinat:** `lon < 25.5 || lon > 45.5 || lat < 35.5 || lat > 42.5` için kullanıcıya mesaj → `App.test.tsx`'de out-of-bounds testi

---

## Dosya Yapısı

```
tbdy-parametre/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── public/
│   └── data/
│       └── afad_grid.csv          ← AFAD TDTH ızgara verisi (MIT, ~1.4 MB)
└── src/
    ├── main.tsx
    ├── App.tsx                    ← Ana sayfa: form + harita + sonuçlar
    ├── types.ts                   ← GridRow, HazardLevel, SoilClass, TbdyResult
    ├── components/
    │   ├── CoordinateInput.tsx    ← Enlem/boylam metin alanları
    │   ├── MapPicker.tsx          ← Leaflet harita, tıklama ile koordinat seçimi
    │   ├── SoilSelector.tsx       ← ZA–ZF dropdown
    │   └── ResultsTable.tsx       ← DD-1..4 × parametre tablosu
    └── lib/
        ├── gridLoader.ts          ← CSV fetch + parse → GridRow[]
        ├── interpolate.ts         ← Bilineer interpolasyon
        ├── soilFactors.ts         ← Tablo 2.1 (Fs) ve Tablo 2.2 (F1)
        └── tbdy.ts                ← SDS, SD1, TA, TB, TL hesabı
```

---

## Task 1: Proje İskeleti

**Files:**
- Create: `tbdy-parametre/package.json`
- Create: `tbdy-parametre/vite.config.ts`
- Create: `tbdy-parametre/tsconfig.json`
- Create: `tbdy-parametre/tailwind.config.js`
- Create: `tbdy-parametre/postcss.config.js`
- Create: `tbdy-parametre/index.html`
- Create: `tbdy-parametre/src/main.tsx`
- Create: `tbdy-parametre/src/types.ts`

**Interfaces:**
- Produces:
  ```typescript
  // types.ts
  export type SoilClass = 'ZA' | 'ZB' | 'ZC' | 'ZD' | 'ZE' | 'ZF'
  export type HazardLevel = 'DD1' | 'DD2' | 'DD3' | 'DD4'
  export interface GridRow {
    lon: number; lat: number
    pga: Record<HazardLevel, number>
    ss: Record<HazardLevel, number>
    s1: Record<HazardLevel, number>
    pgv: Record<HazardLevel, number>
  }
  export interface TbdyResult {
    level: HazardLevel
    ss: number; s1: number; pga: number; pgv: number
    fs: number; f1: number
    sds: number; sd1: number
    ta: number; tb: number; tl: number
  }
  ```

- [ ] **Step 1:** `tbdy-parametre/` klasöründe `npm create vite@latest . -- --template react-ts` komutunu çalıştır

- [ ] **Step 2:** Bağımlılıkları kur:
  ```bash
  cd tbdy-parametre
  npm install react-leaflet leaflet
  npm install -D tailwindcss postcss autoprefixer @types/leaflet vitest @testing-library/react @testing-library/jest-dom jsdom
  npx tailwindcss init -p
  ```

- [ ] **Step 3:** `tsconfig.json`'da `"strict": true` ve `"types": ["vitest/globals"]` ekle

- [ ] **Step 4:** `vite.config.ts`'e Vitest yapılandırması ekle:
  ```typescript
  test: { globals: true, environment: 'jsdom', setupFiles: ['./src/test-setup.ts'] }
  ```

- [ ] **Step 5:** `src/test-setup.ts` oluştur: `import '@testing-library/jest-dom'`

- [ ] **Step 6:** `src/types.ts`'i yukarıdaki Interfaces bloğuna göre yaz

- [ ] **Step 7:** `tailwind.config.js`'de `content: ['./index.html', './src/**/*.{ts,tsx}']` ekle

- [ ] **Step 8:** `npm run dev` ile uygulamanın başladığını doğrula

- [ ] **Step 9:** Commit:
  ```bash
  git init && git add . && git commit -m "chore: vite react-ts iskeleti"
  ```

---

## Task 2: Veri Dosyası ve Grid Loader

**Files:**
- Create: `public/data/afad_grid.csv` (indirilecek)
- Create: `src/lib/gridLoader.ts`
- Test: `src/lib/gridLoader.test.ts`

**Interfaces:**
- Consumes: `GridRow` from `types.ts`
- Produces: `loadGrid(): Promise<GridRow[]>`

- [ ] **Step 1: Veriyi indir**
  ```bash
  Invoke-WebRequest -Uri "https://raw.githubusercontent.com/muhammedsural/TSC2018_Design/main/src/TSC/Resource/AFAD_TDTH_parametre.csv" -OutFile "public/data/afad_grid.csv"
  ```

- [ ] **Step 2: Failing test yaz** — `src/lib/gridLoader.test.ts`:
  ```typescript
  describe('parseGridCsv', () => {
    it('valid satırı GridRow objesine dönüştürür', () => {
      const line = '30.00,39.50,0.5,0.4,0.3,0.2,1.2,1.0,0.8,0.6,0.3,0.25,0.2,0.15,5.0,6.0,7.0,8.0'
      const row = parseGridCsvLine(line)
      expect(row).not.toBeNull()
      expect(row!.lon).toBe(30.00)
      expect(row!.lat).toBe(39.50)
      expect(row!.ss.DD1).toBe(1.2)
      expect(row!.pgv.DD4).toBe(5.0)
    })
    it('bozuk satırda null döner', () => {
      expect(parseGridCsvLine('bozuk,veri')).toBeNull()
    })
  })
  ```

- [ ] **Step 3: `npx vitest run`** ile testin FAIL ettiğini doğrula

- [ ] **Step 4: `src/lib/gridLoader.ts`'i yaz**

  `parseGridCsvLine(line: string): GridRow | null` — header satırını ve NaN içeren satırları null döndür.
  
  CSV sütun sırası: `LON, LAT, PGA-DD1, PGA-DD2, PGA-DD3, PGA-DD4, Ss-DD1, Ss-DD2, Ss-DD3, Ss-DD4, S1-DD1, S1-DD2, S1-DD3, S1-DD4, PGV-DD4, PGV-DD3, PGV-DD2, PGV-DD1`
  
  **Dikkat:** PGV sütunları ters sıradadır (DD4→DD1). Parse ederken düzelt.
  
  `loadGrid(): Promise<GridRow[]>` — `/data/afad_grid.csv` fetch et, satır satır parse et, null satırları filtrele.

- [ ] **Step 5: `npx vitest run`** ile testlerin PASS ettiğini doğrula

- [ ] **Step 6:** Commit: `git commit -m "feat: grid CSV loader"`

---

## Task 3: Bilineer İnterpolasyon

**Files:**
- Create: `src/lib/interpolate.ts`
- Test: `src/lib/interpolate.test.ts`

**Interfaces:**
- Consumes: `GridRow[]`
- Produces:
  ```typescript
  interpolateGrid(
    rows: GridRow[],
    lon: number,
    lat: number
  ): Record<HazardLevel, { ss: number; s1: number; pga: number; pgv: number }> | null
  ```

- [ ] **Step 1: Failing testler yaz** — `src/lib/interpolate.test.ts`:
  ```typescript
  const mockRows: GridRow[] = [
    makeRow(30.0, 39.0, { ss: { DD2: 1.0 } }),
    makeRow(30.1, 39.0, { ss: { DD2: 2.0 } }),
    makeRow(30.0, 39.1, { ss: { DD2: 3.0 } }),
    makeRow(30.1, 39.1, { ss: { DD2: 4.0 } }),
  ]
  it('köşe noktasında interpolasyon = köşe değeri', () => {
    const result = interpolateGrid(mockRows, 30.0, 39.0)
    expect(result!.DD2.ss).toBeCloseTo(1.0)
  })
  it('merkez noktasında interpolasyon = ortalama', () => {
    const result = interpolateGrid(mockRows, 30.05, 39.05)
    expect(result!.DD2.ss).toBeCloseTo(2.5)
  })
  it('kapsam dışı koordinat null döner', () => {
    expect(interpolateGrid(mockRows, 20.0, 39.0)).toBeNull()
  })
  ```

- [ ] **Step 2: `npx vitest run`** ile FAIL doğrula

- [ ] **Step 3: `src/lib/interpolate.ts`'i yaz**

  Yaklaşım: `rows` dizisini LON×LAT olarak düzenle. Verilen (lon, lat) için 4 komşu ızgara noktasını bul (floor/ceil). `∆lon = 0.1`, `∆lat = 0.1` sabit. Bilineer ağırlıkları hesapla: `tx = (lon - lon0) / 0.1`, `ty = (lat - lat0) / 0.1`. Her parametre için: `val = (1-tx)(1-ty)·Q00 + tx(1-ty)·Q10 + (1-tx)ty·Q01 + tx·ty·Q11`.

- [ ] **Step 4: `npx vitest run`** ile PASS doğrula

- [ ] **Step 5:** Commit: `git commit -m "feat: bilineer interpolasyon"`

---

## Task 4: Zemin Katsayıları (Tablo 2.1 / 2.2)

**Files:**
- Create: `src/lib/soilFactors.ts`
- Test: `src/lib/soilFactors.test.ts`

**Interfaces:**
- Produces:
  ```typescript
  getFs(soilClass: SoilClass, ss: number): number
  getF1(soilClass: SoilClass, s1: number): number
  ```

- [ ] **Step 1: Failing testler yaz** — `src/lib/soilFactors.test.ts`:
  ```typescript
  it('ZA için Fs = 0.8 (her Ss değerinde sabit)', () => {
    expect(getFs('ZA', 0.0)).toBe(0.8)
    expect(getFs('ZA', 2.0)).toBe(0.8)
  })
  it('ZC, Ss=0.75 için Fs = 1.2', () => {
    expect(getFs('ZC', 0.75)).toBe(1.2)
  })
  it('ZD, Ss=0.375 (ara değer) için Fs interpolasyonu', () => {
    // Ss=0.25→1.6, Ss=0.50→1.4 arası lineer: 0.5*(1.6+1.4) = 1.5
    expect(getFs('ZD', 0.375)).toBeCloseTo(1.5)
  })
  it('ZE, Ss > 1.25 için Fs = 0.9 (clamp)', () => {
    expect(getFs('ZE', 2.0)).toBe(0.9)
  })
  it('ZF için getFs hata fırlatır', () => {
    expect(() => getFs('ZF', 1.0)).toThrow()
  })
  ```

- [ ] **Step 2: `npx vitest run`** ile FAIL doğrula

- [ ] **Step 3: `src/lib/soilFactors.ts`'i yaz**

  TBDY 2018 Tablo 2.1 — Fs katsayıları (Ss kesim noktaları: 0.25, 0.50, 0.75, 1.00, 1.25):
  ```
  ZA: [0.8, 0.8, 0.8, 0.8, 0.8]
  ZB: [0.9, 0.9, 0.9, 0.9, 0.9]
  ZC: [1.3, 1.3, 1.2, 1.2, 1.2]
  ZD: [1.6, 1.4, 1.2, 1.1, 1.0]
  ZE: [2.4, 1.7, 1.3, 1.1, 0.9]
  ```

  TBDY 2018 Tablo 2.2 — F1 katsayıları (S1 kesim noktaları: 0.10, 0.20, 0.30, 0.40, 0.50):
  ```
  ZA: [0.8, 0.8, 0.8, 0.8, 0.8]
  ZB: [0.8, 0.8, 0.8, 0.8, 0.8]
  ZC: [1.5, 1.5, 1.5, 1.5, 1.5]
  ZD: [2.4, 2.2, 2.0, 1.9, 1.8]
  ZE: [4.2, 3.3, 2.8, 2.4, 2.2]
  ```

  Ara değerler için lineer interpolasyon. Sınır dışı değerlerde ilk/son tablo değeri kullan (clamp). ZF için `throw new Error('ZF requires site-specific analysis')`.

- [ ] **Step 4: `npx vitest run`** ile PASS doğrula

- [ ] **Step 5:** Commit: `git commit -m "feat: TBDY 2018 zemin katsayı tabloları"`

---

## Task 5: TBDY Parametre Hesabı

**Files:**
- Create: `src/lib/tbdy.ts`
- Test: `src/lib/tbdy.test.ts`

**Interfaces:**
- Consumes: `interpolateGrid`, `getFs`, `getF1`
- Produces:
  ```typescript
  computeTbdy(
    rawValues: Record<HazardLevel, { ss: number; s1: number; pga: number; pgv: number }>,
    soilClass: SoilClass
  ): TbdyResult[] | { error: string }
  ```

- [ ] **Step 1: Failing testler yaz** — `src/lib/tbdy.test.ts`:
  ```typescript
  it('DD2, ZC için SDS/SD1/TA/TB hesabı', () => {
    const raw = { DD2: { ss: 0.737, s1: 0.195, pga: 0.309, pgv: 18.833 } } as any
    const results = computeTbdy(raw, 'ZC') as TbdyResult[]
    const dd2 = results.find(r => r.level === 'DD2')!
    expect(dd2.fs).toBeCloseTo(1.205, 2)   // Tablo 2.1, ZC, Ss=0.737
    expect(dd2.f1).toBeCloseTo(1.5, 2)      // Tablo 2.2, ZC, sabit
    expect(dd2.sds).toBeCloseTo(0.888, 2)   // 0.737 × 1.205
    expect(dd2.sd1).toBeCloseTo(0.293, 2)   // 0.195 × 1.5
    expect(dd2.tb).toBeCloseTo(0.330, 2)    // SD1/SDS
    expect(dd2.tl).toBe(6.0)
  })
  it('ZF için error döner', () => {
    const raw = { DD2: { ss: 1.0, s1: 0.3, pga: 0.5, pgv: 20 } } as any
    const result = computeTbdy(raw, 'ZF')
    expect((result as { error: string }).error).toBeTruthy()
  })
  ```

- [ ] **Step 2: `npx vitest run`** ile FAIL doğrula

- [ ] **Step 3: `src/lib/tbdy.ts`'i yaz**

  Her `HazardLevel` için:
  - `fs = getFs(soilClass, ss)`
  - `f1 = getF1(soilClass, s1)`
  - `sds = ss * fs`
  - `sd1 = s1 * f1`
  - `ta = 0.2 * sd1 / sds`
  - `tb = sd1 / sds`
  - `tl = 6.0`
  
  ZF için `catch` bloğunda `{ error: string }` döndür.

- [ ] **Step 4: `npx vitest run`** ile PASS doğrula

- [ ] **Step 5:** Commit: `git commit -m "feat: TBDY parametre hesabı"`

---

## Task 6: Harita Bileşeni

**Files:**
- Create: `src/components/MapPicker.tsx`
- Create: `src/index.css` (Leaflet CSS import)

**Interfaces:**
- Produces: `<MapPicker onSelect={(lat, lon) => void} marker?: [number, number] />`

- [ ] **Step 1:** `src/index.css`'e ekle:
  ```css
  @import 'leaflet/dist/leaflet.css';
  @tailwind base;
  @tailwind components;
  @tailwind utilities;
  ```

- [ ] **Step 2: `src/components/MapPicker.tsx`'i yaz**

  Leaflet `MapContainer`, `TileLayer` (OpenStreetMap), `useMapEvents` hook ile tıklama. Marker seçili koordinatı gösterir. Turkey bounding box: `bounds=[[35.5, 25.5], [42.5, 45.5]]`, başlangıç merkezi `[39.0, 35.0]`, zoom `6`. Leaflet ikon düzeltmesi (`delete (L.Icon.Default.prototype as any)._getIconUrl` trick) ekle.

- [ ] **Step 3:** `npm run dev` ile haritanın render ettiğini doğrula

- [ ] **Step 4:** Commit: `git commit -m "feat: leaflet harita bileşeni"`

---

## Task 7: Form Bileşenleri

**Files:**
- Create: `src/components/CoordinateInput.tsx`
- Create: `src/components/SoilSelector.tsx`

**Interfaces:**
- `<CoordinateInput lat value lat lon value lon onChange={(lat, lon) => void} />`
- `<SoilSelector value soilClass onChange={(soil: SoilClass) => void} />`

- [ ] **Step 1: `CoordinateInput.tsx`'i yaz**

  İki number input: Enlem (35.5–42.5) ve Boylam (25.5–45.5). `step="0.0001"`. Değer değişince `onChange` çağır. Geçersiz aralıkta kırmızı border.

- [ ] **Step 2: `SoilSelector.tsx`'i yaz**

  `<select>` ile ZA–ZF seçenekleri. Her seçeneğin yanında kısa açıklama: ZA (Sağlam kaya), ZB (Az ayrışmış kaya), ZC (Çok sıkı kum/çakıl), ZD (Orta sıkı zemin), ZE (Gevşek zemin), ZF (Sahaya özgü analiz).

- [ ] **Step 3:** Commit: `git commit -m "feat: form bileşenleri"`

---

## Task 8: Sonuç Tablosu

**Files:**
- Create: `src/components/ResultsTable.tsx`

**Interfaces:**
- Consumes: `TbdyResult[]`
- `<ResultsTable results={TbdyResult[]} />`

- [ ] **Step 1: `ResultsTable.tsx`'i yaz**

  4 sütun (DD-1, DD-2, DD-3, DD-4), satırlar: Ss, S1, PGA (g), PGV (cm/s), Fs, F1, **SDS**, **SD1**, TA (s), TB (s), TL (s). SDS ve SD1 satırları kalın (font-bold). Değerler 3 ondalık basamak. Açıklamalar Türkçe.

- [ ] **Step 2:** Commit: `git commit -m "feat: sonuç tablosu"`

---

## Task 9: App.tsx — Entegrasyon

**Files:**
- Modify: `src/App.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Consumes: tüm lib fonksiyonları + tüm bileşenler

- [ ] **Step 1: Failing testler yaz** — `src/App.test.tsx`:
  ```typescript
  it('Türkiye dışı koordinat için uyarı gösterir', async () => {
    // loadGrid mock, interpolateGrid mock returning null
    render(<App />)
    // set lat=10, lon=10, click button
    // assert error message visible
  })
  ```

- [ ] **Step 2: `App.tsx`'i yaz**

  State: `lat`, `lon`, `soilClass`, `results: TbdyResult[] | null`, `error: string | null`, `loading: boolean`, `gridRows: GridRow[]`.
  
  `useEffect` ile `loadGrid()` çağır, `gridRows`'u set et.
  
  Hesapla butonu: `interpolateGrid(gridRows, lon, lat)` → null ise "Koordinat Türkiye sınırları dışında" hatası. Değilse `computeTbdy(raw, soilClass)` → error varsa göster, yoksa `ResultsTable` render et.
  
  ZF seçildiğinde otomatik hata mesajı göster.
  
  Layout: Üstte başlık + kısa açıklama. Sol: `CoordinateInput` + `SoilSelector` + Hesapla butonu. Sağ: `MapPicker`. Alt: `ResultsTable`. Kaynak notu: "Veri: AFAD TDTH (MIT lisanslı)".

- [ ] **Step 3: `npx vitest run`** ile testlerin PASS ettiğini doğrula

- [ ] **Step 4:** `npm run build` ile build'in temiz çıktığını doğrula

- [ ] **Step 5:** Commit: `git commit -m "feat: uygulama entegrasyonu"`

---

## Task 10: Son Dokunuşlar

**Files:**
- Modify: `index.html` (title, meta)
- Modify: `src/App.tsx` (responsive, loading state)

- [ ] **Step 1:** `index.html`'de title: `TBDY 2018 Deprem Parametreleri`, description meta ekle

- [ ] **Step 2:** Yükleniyor durumunda spinner göster (`loading` state), veri yüklenene kadar buton disabled

- [ ] **Step 3:** Responsive kontrol: `npm run dev` ile dar ekranda haritanın altına geçtiğini doğrula (Tailwind `flex-col md:flex-row`)

- [ ] **Step 4:** `npx vitest run` — tüm testler PASS

- [ ] **Step 5:** `npm run build` — temiz build

- [ ] **Step 6:** Final commit: `git commit -m "chore: son dokunuşlar ve build doğrulama"`
