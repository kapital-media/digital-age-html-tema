# Digital Age haber sitesi — HTML şablon tasarım promptu

> Aşağıdaki metnin tamamını tasarım yapacak uygulamaya yapıştırın.

---

## Görev

**digitalage.com.tr** için yeni bir tema tasarla ve statik **HTML/CSS/JS şablonu** olarak kodla. Site, Türkçe yayın yapan bir dijital teknoloji, kültür ve iş dünyası haber sitesi. Şu an WordPress'te Salient child teması ile çalışıyor.

Bu şablon daha sonra **WordPress temasına dönüştürülecek**. Bu yüzden her parça tekrar kullanılabilir bir bileşen olmalı ve WordPress şablon hiyerarşisine birebir oturmalı (bkz. "WordPress'e hazırlık").

Tasarıma başlamadan önce **ui-ux-pro-max** skill'ini kullan:

1. Tasarım sistemi:
   `search.py "tech news magazine editorial dark minimal" --design-system -p "Digital Age News" --density 6 --motion 3 --variance 5`
2. Ayrı ayrı alan aramaları:
   - `"news homepage hero editorial" --domain landing`
   - `"article reading typography long-form" --domain ux`
   - `"sticky header mobile navigation" --domain ux`
   - `"ad slot layout shift reserve space" --domain ux`
   - `"contrast dark mode text" --domain ux`
3. Stack aramaları: `--stack html-tailwind`.

Skill'den gelen önerileri aşağıdaki **marka kuralları** ile birleştir. Çakışma olursa **marka kuralları kazanır**. Teslim etmeden önce skill'in Pre-Delivery Checklist'ini uygula.

---

## Marka ve tasarım dili

Kardeş sitemiz **Digital Age Tech Summit** etkinlik sitesinin görsel dilini taşıyacak; Vercel Ship'ten esinlenen bir dil. Haber sitesi o siteyi **anımsatmalı**, ama haber okumaya göre **yeniden konumlandırılmalı**. Etkinlik sitesinin yerleşimi kopyalanmamalı: o dev başlıklarla akan bir tanıtım sayfası, bu ise yoğun ve taranabilir bir yayın.

### Renkler (CSS değişkenleri — aynen kullan)

```css
:root {
  --bg: #000000;          /* zemin: saf siyah */
  --panel: #0a0a0a;       /* kart/panel zemini */
  --fg: #ededed;          /* ana metin */
  --muted: #a1a1a1;       /* ikincil metin (siyah üzerinde 7.9:1) */
  --subtle: #7d7d7d;      /* tarih, meta (5.0:1) */
  --line: #262626;        /* hairline çizgiler */
  --line-strong: #3a3a3a; /* vurgulu çizgi, input kenarı */
  --brand: #6633ff;       /* marka moru (logo) */
  --brand-fg: #ffffff;
  --brand-text: #a58bff;  /* siyah üzerinde mor metin/link (7.4:1) */
  --invert-bg: #f2f2f2;   /* ters (açık) bölümler */
  --invert-fg: #0a0a0a;
  --gutter: clamp(16px, 4vw, 56px);
  --frame: 1440px;
}
```

- Varsayılan tema **koyu**.
- **Açık tema** da tasarla (header'da geçiş düğmesi). Açık temada zemin `--invert-bg`, metin `--invert-fg`. Morun açık zemin üzerindeki metin tonu da en az 4.5:1 kontrast sağlamalı.
- Mor yalnızca vurgu için kullanılacak: kategori etiketi, aktif menü, birincil buton, odak halkası, okuma ilerleme çubuğu. Büyük mor yüzey kullanma; en fazla bülten kutusunda bulanık bir mor ışık lekesi (blur 110px, %25 opaklık).

### Yazı tipleri (hepsi Türkçe karakter destekler, latin-ext)

| Rol | Font | Kullanım |
|---|---|---|
| Gövde / başlık | **Geist Sans** | Haber başlıkları (500–600, letter-spacing -0.02/-0.03em), gövde metni |
| Etiket | **Geist Mono**, BÜYÜK HARF | Kategori etiketleri, tarih/saat, "ÇOK OKUNANLAR" gibi bölüm üstlükleri. 12–13px, letter-spacing 0.02em |
| Vitrin | **Geist Pixel Square** | **Yalnızca** çok seçili yerlerde: bölüm başlıkları ("Gündem", "Yazarlar"), logo yanındaki sloganlar, 404. Haber başlıklarında **asla** kullanma (okunabilirlik) |
| Uzun okuma (opsiyonel) | **Geist Serif** | Makale gövdesi için alternatif; tasarımda sans/serif iki varyantı göster |

- Fontlar siteden servis edilecek (npm `geist` paketi veya woff2). Google Fonts CDN kullanma.
- Makale gövdesi: 18–19px, satır yüksekliği 1.7, satır uzunluğu en fazla 68ch.

### İmza öğeler (etkinlik sitesinden taşınacak)

1. **Hairline grid:** 1px `--line` çizgilerle bölünen ızgaralar. Kartlar arasında boşluk yerine çizgi; komşu kenarlar üst üste biner (`margin: 0 -1px -1px 0`).
2. **"+" köşe işaretleri:** öne çıkan kutuların (manşet ana haber, bülten, reklam alanı çerçevesi) köşelerinde 11×11px ince artı işaretleri.
3. **Mono etiketler:** `TEKNOLOJİ · 03.12.2026 · 4 DK` biçiminde, nokta ayraçlı meta satırı.
4. **Butonlar:** köşesiz (radius 0), 44px yükseklik, mono BÜYÜK HARF, 1px kenar. Hover'da kenar `--fg` olur ve sağ ok 3px kayar. Birincil buton mor dolgulu.
5. **Hareket:** sade. Kaydırınca hafif yukarı kayarak beliren bloklar (opacity + 12px translate, 400ms); görsellerde hover'da 1.03 ölçek. `prefers-reduced-motion` desteği zorunlu. Carousel/otomatik kayan öğe **yok**.
6. Köşeler keskin. Gölge yok; derinlik çizgi ve kontrastla verilir.

---

## Referans siteler (yalnızca YAPI için, görünüş kopyalanmayacak)

- **digitalage.com.tr (mevcut site):**
  - menü: Teknoloji, Kültür, İş Dünyası, Etkinlikler, Yazarlar;
  - alt kategoriler: Uygulama & Yazılım, Cihazlar, Reklam & Pazarlama, AI, Sosyal Medya, Bilim, Film, Gündem, Global;
  - kartlarda: görsel, kategori, tarih, başlık, özet, yazar;
  - makalede: kaynak satırı ("Kaynak: TechCrunch"), paylaş, sonraki yazı;
  - footer'da Kapital Media grubu bağlantıları (aşağıda).
- **shiftdelete.net (eşdeğer yapı):**
  - "Haber Akışı" (saat + başlık + kategori, numaralı);
  - "Çok okunanlar" (son 3 gün, numaralı);
  - bülten kaydı ("Günün teknolojisi, sabah 08.00'de");
  - video bloğu;
  - makalede yapay zekâ özeti kutusu, etiketler, "Sıradaki haber", "İlgili haberler", yorumlar;
  - koyu/açık tema düğmesi.
- **mediacat.com (manşet yapısı):**
  - manşet: **solda büyük ana haber, sağda küçük haberler alt alta**; carousel yok;
  - metin listesi "Çok okunanlar" (1–5);
  - "Yazarlar" şeridi (küçük fotoğraf + ad + son yazı);
  - e-bülten kutusu.

---

## Sayfalar (her biri ayrı HTML dosyası, gerçekçi Türkçe içerikle)

### 1. `index.html` — Anasayfa (yukarıdan aşağı)

1. **Üst şerit (ince):**
   - sol: tarih (`ÇARŞAMBA · 03 ARALIK 2026`);
   - orta: kayan olmayan tek satır "SON DAKİKA" etiketi + başlık;
   - sağ: sosyal ikonlar.
2. **Header (yapışkan, kaydırınca 56px'e küçülür):**
   - logo (Digital Age, beyaz);
   - ana menü (Teknoloji, Kültür, İş Dünyası, Etkinlikler, Yazarlar);
   - Teknoloji'de mega menü: alt kategoriler + 3 son haber;
   - arama (tam ekran katman);
   - tema düğmesi;
   - "Bülten" butonu;
   - mobilde hamburger → tam ekran menü.
3. **Manşet (CAROUSEL YOK):** 12 kolonluk ızgara, hairline ile bölünmüş.
   - **Sol 7–8 kolon:** ana haber.
     - Büyük görsel (16:9; mobilde 4:3).
     - Üstünde/altında mor mono kategori etiketi.
     - Geist Sans 40–48px başlık, 2 satır özet, yazar + tarih + okuma süresi.
     - Kutunun köşelerinde "+" işaretleri.
   - **Sağ 4–5 kolon:** **4 küçük haber**, alt alta, aralarında 1px çizgi.
     - Her biri: solda 4:3 küçük görsel (120–140px), sağda kategori etiketi, 2–3 satır başlık, tarih.
   - **Mobil:** ana haber üstte, küçükler altında liste.
   - **Altında:** 4 kolonluk ikinci sıra manşet kartları (görsel + etiket + başlık).
4. **Haber Akışı + Çok Okunanlar (iki kolon):**
   - **Sol (8 kolon) — "Son Haberler":** 6–8 öğe, yatay kart (görsel solda, başlık + özet + meta sağda); "Tüm haberler" butonu.
   - **Sağ (4 kolon, yapışkan):**
     - "Haber Akışı": saat (mono) + başlık, 8 öğe;
     - altında "Çok Okunanlar": büyük Pixel font numaralar 01–05 + başlık, Son 24 saat / Son 7 gün sekmeli;
     - altında 300×250 reklam alanı.
5. **Kategori blokları:** Teknoloji, İş Dünyası, Kültür; her biri farklı bir düzende ki tekdüze olmasın.
   - **A:** 1 büyük + 3 küçük.
   - **B:** 4'lü eşit hairline ızgara.
   - **C:** yatay kaydırılabilir şerit (mobil) / 5'li ızgara (masaüstü).
   - Her blok başlığında: mono üstlük, Pixel font bölüm başlığı, sağda "Tümü →".
6. **Yazarlar şeridi:**
   - 4–6 köşe yazarı: kare siyah-beyaz portre (hover'da renklenir), ad, son yazının başlığı;
   - "Tüm yazarlar".
7. **Video / Röportaj bloğu:**
   - ters (açık zemin) bölüm: 1 büyük video kapağı + 3 küçük;
   - oynatma ikonu, süre etiketi (mono).
8. **Etkinlikler bandı:**
   - Kapital etkinlikleri (Digital Age Tech Summit, Brandweek Istanbul, CMO Sempozyum, Polaris Summit, Festz): tarih (mono), ad, "Detay →";
   - hairline ızgara, köşelerde "+" işaretleri. Etkinlik sitesine görsel köprü burası.
9. **Bülten kutusu:**
   - "Günün teknolojisi her sabah e-postanızda";
   - e-posta input'u + mor buton, KVKK onay metni;
   - köşe "+" işaretleri, mor ışık lekesi.
10. **Footer:**
    - logo + kısa tanım;
    - Kapital Media grup bağlantıları (sütunlar):
      - BASILI YAYINLAR;
      - DİJİTAL YAYINLAR: MediaCat, Digital Age, The Cat Report…;
      - ETKİNLİKLER;
      - ÖDÜL PROGRAMLARI: Felis, Polaris Awards, CMO Awards, Lovemarks…;
      - EĞİTİM VE KARİYER;
      - TOPLULUKLARIMIZ;
    - alt satır: Hakkımızda, İletişim, Künye, Yayın İlkeleri, Veri Politikası, Çerez Politikası; sosyal ikonlar; © Kapital Media.

### 2. `category.html` — Kategori arşivi (ör. Teknoloji)

- Sayfa başlığı: mono "KATEGORİ" + Pixel font büyük ad + açıklama.
- Alt kategori sekmeleri (Uygulama & Yazılım, Cihazlar, AI…).
- Üstte 1 büyük + 2 orta öne çıkan.
- Altında liste/ızgara geçiş düğmesi.
- Haber listesi (12 öğe).
- Sağda yapışkan sidebar: Çok Okunanlar + reklam.
- Numaralı sayfalama (mono, köşesiz kutular).

### 3. `single.html` — Haber detay

- Breadcrumb.
- Kategori etiketi.
- Başlık: Geist Sans 44–56px.
- Spot (özet, 22px, `--muted`).
- Meta satırı: yazar avatarı + ad, tarih/saat, güncellenme, okuma süresi.
- Paylaş: X, LinkedIn, WhatsApp, Facebook, bağlantıyı kopyala.
- Kapak görseli + altyazı + kaynak.
- **"Bu haberin özeti"** katlanabilir kutu (3 madde, hairline çerçeve, "+" köşeler).
- Gövde:
  - h2/h3, alıntı (sol mor çizgi);
  - görsel + altyazı, gömülü video/tweet alanı;
  - liste, tablo;
  - metin içi "İlgili haber" kartı;
  - içerik içi reklam alanı.
- Kaynak satırı.
- Etiketler (mono, kenarlı çipler).
- Yazar kutusu (fotoğraf, bio, diğer yazıları).
- "Sıradaki haber" kartı.
- "İlgili haberler" (3–6).
- Yorumlar (WordPress yorum formu düzeninde).
- Sağda yapışkan sidebar (masaüstü).
- Üstte ince **mor okuma ilerleme çubuğu**.

### 4. `author.html` — Yazar sayfası

- Büyük portre, ad, unvan, bio, sosyal bağlantılar, yazı sayısı.
- Yazı listesi + sayfalama.

### 5. `authors.html` — Yazarlar listesi

- Hairline ızgara yazar kartları.

### 6. `search.html` — Arama sonuçları

- Arama kutusu, sonuç sayısı, filtreler (kategori, tarih), liste, boş sonuç durumu.

### 7. `page.html` — Statik sayfa

- Künye / Hakkımızda: dar okuma sütunu, Pixel font başlık.

### 8. `404.html`

- Dev Pixel font "404", arama kutusu, son haberler.

### 9. `components.html` — Bileşen kataloğu (zorunlu)

Bütün bileşenler tek sayfada, varyantlarıyla, koyu ve açık temada:

- butonlar;
- kategori etiketi;
- kart tipleri (büyük, orta, yatay, metin-only, numaralı);
- meta satırı;
- form öğeleri;
- sayfalama;
- breadcrumb;
- etiket çipi;
- reklam alanları;
- bülten kutusu;
- yazar kartı;
- video kartı;
- uyarı/boş durum.

---

## Reklam alanları (yerleşimi kaydırmayacak şekilde, sabit boyutlu)

- 970×250 / 728×90 header altı (mobilde 320×100).
- 300×250 ve 300×600 sidebar (yapışkan).
- İçerik içi 336×280 (2. ve 5. paragraftan sonra).
- Mobil alt yapışkan 320×50.

Her alan:

- "REKLAM" mono etiketli;
- `--line` kenarlı;
- boşken bile yer kaplar (CLS < 0.1);
- `<div class="ad-slot" data-slot="…">` biçiminde, sonradan Google Ad Manager etiketi konacak.

---

## WordPress'e hazırlık (kodlama kuralları)

- **Dosya ↔ şablon eşlemesi:**

  | HTML dosyası | WordPress şablonu |
  |---|---|
  | `index.html` | `front-page.php` |
  | `category.html` | `category.php` |
  | `single.html` | `single.php` |
  | `author.html` | `author.php` |
  | `search.html` | `search.php` |
  | `page.html` | `page.php` |
  | `404.html` | `404.php` |

- Header/footer/sidebar ve her kart **ayrı parça** olsun (`partials/card-lead.html`, `partials/card-row.html`… → `template-parts/`). Her bileşenin başına bir yorum satırı ekle: hangi WP fonksiyonuna karşılık geldiği (ör. `<!-- the_title() -->`, `<!-- the_post_thumbnail('card-16x9') -->`).
- Sınıf adları: BEM veya sabit önekli yardımcılar (`da-card`, `da-card--lead`). Tailwind kullanılırsa derlenmiş tek CSS dosyası teslim et; CDN script'i kullanma.
- JavaScript: bağımlılıksız vanilla JS, tek dosya; jQuery yok. Gereken davranışlar:
  - tema geçişi (localStorage + `prefers-color-scheme`);
  - yapışkan header;
  - mega menü;
  - mobil menü;
  - arama katmanı;
  - Çok Okunanlar sekmeleri;
  - okuma ilerleme çubuğu;
  - özet aç/kapa;
  - bağlantı kopyala.
- Görseller:
  - `srcset` + `sizes`, `loading="lazy"` (manşet ana görseli hariç: `fetchpriority="high"`);
  - sabit en-boy oranı (`aspect-ratio`) → CLS yok;
  - oranlar: 16:9 (manşet), 4:3 (liste), 1:1 (yazar).
- WP menü/widget yapılarına uygun işaretleme:
  - `<nav>` + `<ul class="menu">`;
  - `.current-menu-item` aktif durumu;
  - `.widget` sidebar blokları;
  - yorum listesi `ol.comment-list`;
  - sayfalama `.page-numbers`.
- Gutenberg içerik stilleri: makale gövdesinde `.wp-block-image`, `.wp-block-quote`, `.wp-block-embed`, `.wp-block-table`, `.alignwide`, `.alignfull` stilleri hazır olsun.
- SEO/erişilebilirlik:
  - anlamsal etiketler (`header`, `main`, `article`, `aside`, `time datetime`);
  - her sayfada tek h1;
  - "İçeriğe geç" bağlantısı;
  - görünür odak halkası (`--brand-text`);
  - klavyeyle tüm menüler kullanılabilir;
  - dokunma hedefleri ≥ 44px;
  - kontrast ≥ 4.5:1;
  - `lang="tr"`.
- Performans: kritik CSS küçük; font `font-display: swap`, sadece Geist Sans + Mono preload; Pixel font yalnızca kullanıldığı sayfada.

---

## Responsive kırılımlar

| Genişlik | Düzen |
|---|---|
| ≥1280px | 12 kolon; sidebar 4 kolon |
| 1024–1279px | sidebar daralır |
| 768–1023px | sidebar içeriğin altına iner; manşet sağ kolonu 2×2 ızgara olur |
| <768px | tek kolon; kategori şeritleri yatay kaydırılır; header 56px; alt yapışkan reklam |

---

## Yapma

- Carousel, slider, otomatik dönen manşet, emoji ikon, gradient butonlar, yuvarlak köşeli "SaaS kartı" görünümü yok.
- Haber başlıklarında Pixel font yok.
- ShiftDelete veya MediaCat'in logosu, renkleri, görselleri yok; onlardan yalnızca bilgi mimarisi alınıyor.
- Lorem ipsum yok.

## Örnek içerik

Örnek içerikleri **https://digitalage.com.tr/** sitesinden al (anasayfa, kategori sayfaları, haber detayları, /yazarlar/):

- gerçek haber başlıkları, spotlar ve makale gövdeleri (single.html için 1–2 tam makale);
- kategori ve alt kategori adları, yazar adları ve unvanları;
- tarihler, "Kaynak: …" satırları;
- footer'daki Kapital Media grup bağlantıları.

Görseller: siteden alınan görselleri yalnızca yer tutucu olarak kullan, kendi dosyalarına göm. Şablon teslim edilirken görseller nötr yer tutucuyla değiştirilebilecek şekilde tek klasörde (`assets/img/sample/`) dursun.

## Teslim

1. Tüm HTML sayfaları + `partials/`, `assets/css/`, `assets/js/`, `assets/fonts/`.
2. `components.html` bileşen kataloğu.
3. `README.md`: tasarım token'ları, bileşen listesi, her HTML dosyasının WordPress şablon karşılığı, kart → `template-parts` eşlemesi, görsel boyutları (`add_image_size` önerileri), menü konumları (`primary`, `footer-*`), widget alanları (`sidebar-home`, `sidebar-single`), reklam alanı kimlikleri.
4. Her sayfanın koyu ve açık tema, masaüstü ve mobil ekran görüntüsü.
