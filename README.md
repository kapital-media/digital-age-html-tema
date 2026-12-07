# Digital Age — haber teması (statik HTML şablonu)

digitalage.com.tr için yeni temanın HTML/CSS/JS şablonu. Onaydan sonra WordPress temasına dönüştürülecek; dosyalar, parçalar ve sınıflar WordPress şablon hiyerarşisine birebir oturacak şekilde kuruldu.

- Görsel dil: kardeş site **Digital Age Tech Summit**'ten (siyah zemin, hairline ızgara, "+" köşe işaretleri, Geist Pixel vitrin başlıkları, mor vurgu). Haber okumaya göre yoğunlaştırıldı.
- Bilgi mimarisi: digitalage.com.tr (menü, kategoriler, kaynak satırı, Kapital Media footer'ı), shiftdelete.net (Çok Okunanlar, bülten, AI özeti, tema düğmesi), mediacat.com (carousel'siz manşet: solda büyük, sağda küçükler; yazarlar şeridi). Bu sitelerin logo, renk ve görselleri **kullanılmadı**.
- İçerik: başlıklar, spotlar, tam makale gövdesi, kategori sayıları, yazar adları ve unvanları, Hakkımızda/Künye metni ve footer bağlantıları digitalage.com.tr'den (WP REST API ve sayfalar) 03.12.2026'da alındı.

## Hızlı başlangıç

```bash
python3 -m http.server 8765        # proje kökünde
open http://127.0.0.1:8765/index.html

node tools/build.mjs               # partials/ veya tools/data.json değişince sayfaları yeniden üretir
```

Kökteki `*.html` dosyaları **üretilmiş çıktıdır**. Değişikliği `partials/`, `assets/` ya da `tools/build.mjs` üzerinde yapıp derleyin.

## Dosya yapısı

```
index.html category.html single.html author.html authors.html
search.html page.html page-blank.html 404.html components.html     ← üretilmiş sayfalar
partials/            ← tekrar kullanılabilir parçalar (→ template-parts/)
assets/css/main.css  ← tek CSS dosyası (token'lar + bileşenler), Tailwind/CDN yok
assets/js/main.js    ← tek, bağımlılıksız vanilla JS (jQuery yok)
assets/fonts/        ← Geist Sans, Mono, Pixel Square, Serif (woff2, npm `geist` 1.9.2, OFL)
assets/img/brand/    ← Digital Age logosu
assets/img/brands/   ← footer grup markası logoları (beyaz, şeffaf PNG)
assets/img/sample/   ← örnek görseller (yalnızca yer tutucu; tek klasörde, kolayca değiştirilir)
tools/build.mjs      ← parçaları içerikle birleştiren derleyici
tools/data.json      ← digitalage.com.tr'den alınan örnek içerik
screenshots/         ← her sayfa × koyu/açık × masaüstü (1440)/mobil (390), tam sayfa
```

## Tasarım token'ları

| Token | Koyu (varsayılan) | Açık | Not |
|---|---|---|---|
| `--bg` | `#000000` | `#f2f2f2` | açık = `--invert-bg` |
| `--panel` | `#0a0a0a` | `#ffffff` | kart/panel |
| `--fg` | `#ededed` | `#0a0a0a` | açık = `--invert-fg` |
| `--muted` | `#a1a1a1` (7.9:1) | `#4d4d4d` (7.5:1) | ikincil metin |
| `--subtle` | `#7d7d7d` (5.0:1) | `#636363` (5.3:1) | tarih, meta |
| `--line` | `#262626` | `#d9d9d9` | hairline |
| `--line-strong` | `#3a3a3a` | `#b3b3b3` | input kenarı |
| `--brand` | `#6633ff` | `#6633ff` | dolgu: buton, etiket, çubuk |
| `--brand-text` | `#a58bff` (7.4:1) | `#5b2ee0` (6.5:1) | mor metin, link, odak halkası |
| `--gutter` | `clamp(16px, 4vw, 56px)` | | |
| `--frame` | `1440px` | | |

- Tema `<html data-theme="dark|light">` ile seçilir. `<head>` içindeki satır içi betik, ilk boyamadan önce `localStorage('da-theme')` ya da `prefers-color-scheme` değerini uygular (titreme yok).
- `[data-theme]` iç içe de çalışır: bileşen kataloğundaki koyu/açık paneller bu yolla gösteriliyor. `.da-invert` (video bloğu) temanın tersini alır.
- Yazı tipleri: Geist Sans (başlık/gövde, 500–600, −0.02/−0.03em) · Geist Mono BÜYÜK HARF 12–13px (etiket, tarih, üstlük) · Geist Pixel Square (yalnızca bölüm başlıkları, logo sloganı, sıra numaraları, 404; haber başlıklarında hiç yok) · Geist Serif (makalede "Aa" düğmesiyle seçilen uzun okuma varyantı).
- Yalnızca Sans + Mono preload edilir. Pixel ve Serif `@font-face` ile tanımlı; tarayıcı onları ancak sayfada kullanılırlarsa indirir. Hepsinde `font-display: swap`.
- Makale gövdesi: 18–19px, satır yüksekliği 1.7, en fazla 68ch.
- Hareket: kaydırınca beliren bloklar (opacity + 12px, 400ms), görsellerde hover'da 1.03 ölçek. `prefers-reduced-motion` desteklenir. Carousel ya da otomatik kayan öğe yok.

## İmza öğeler (CSS)

| Öğe | Sınıf |
|---|---|
| Hairline ızgara (boşluk yerine 1px çizgi, `margin: 0 -1px -1px 0`) | `.da-hl .da-hl--2…6` |
| "+" köşe işaretleri (11×11, tek pseudo-element, 4 mask katmanı, renk `--fg`) | `.da-corners` |
| Mono meta satırı (`TEKNOLOJİ · 03.12.2026 · 4 DK`) | `.da-meta` |
| Köşesiz 44px buton, hover'da ok 3px kayar | `.da-btn`, `.da-btn--primary`, `--ghost`, `--sm`, `--icon` |
| Bölüm başlığı (mono üstlük + Pixel başlık + Tümü →) | `partials/section-head.html` |

## Sayfa → WordPress şablonu

| HTML | WordPress | Not |
|---|---|---|
| `index.html` | `front-page.php` | manşet + altında 4'lü sıra, billboard, haber ızgarası (3'lü, 9 haber, "Tüm haberler") + sağda kenar çubuğu (Haftanın öne çıkanları, 300×250, Yazarlardan), kategori blokları A/B/C, Digital Age Tech (hafif mor tonlu zemin: öne çıkan + zaman çizelgesi, kategori ID 27151), video, etkinlikler, yazarlar, bülten |
| `category.html` | `category.php` | alt kategori sekmeleri, 1+2 öne çıkan, liste/ızgara geçişi, sayfalama |
| `single.html` | `single.php` | okuma çubuğu, AI özeti, Gutenberg blokları, kaynak, etiketler, yazar kutusu, sıradaki, ilgili (yorum yok) |
| `author.html` | `author.php` | profil + yazı listesi |
| `authors.html` | `page-yazarlar.php` | sayfa şablonu; `get_users()` |
| `search.html` | `search.php` | filtreler, sonuç sayısı, boş durum |
| `page.html` | `page.php` | dar sütun (Hakkımızda/Künye) |
| `page-blank.html` | `page-templates/template-blank.php` | boş sayfa şablonu: kenar çubuksuz, tam genişlik; içerik blok düzenleyiciden (Sayfa → Şablon → "Boş sayfa") |
| `404.html` | `404.php` | |
| `components.html` | — | bileşen kataloğu (stil rehberi) |
| `partials/header.html` | `header.php` | `<head>`, üst şerit, header, mega menü, arama katmanı, mobil menü |
| `partials/footer.html` | `footer.php` | Kapital Media grup markaları (logo karoları, tam genişlik), yasal menü, en altta sosyal medya bağlantıları, mobil yapışkan reklam |

## Kart → `template-parts` eşlemesi

Her parça dosyasının ilk satırı karşılığını, iç yorumları ise WP fonksiyonlarını yazar (`the_title()`, `the_post_thumbnail('da-16x9')` …). Üretilmiş sayfalarda yalnızca `PARÇA` yorumları kalır.

| Parça | template-part | Kullanım |
|---|---|---|
| `card-lead.html` | `template-parts/card-lead.php` | manşet ana haber, kategori öne çıkan |
| `card-side.html` | `template-parts/card-side.php` | manşet sağ kolon (küçük görsel solda) |
| `card-grid.html` | `template-parts/card-grid.php` | orta kart (ızgaralar, ilgili haberler, mega menü) |
| `widget-latest.html` | `template-parts/widget-latest.php` | Son eklenenler widget'ı (makale kenar çubuğu) |
| `widget-authors.html` | `template-parts/widget-authors.php` | Yazarlardan widget'ı (portre + son yazı) |
| `card-row.html` | `template-parts/card-row.php` | yatay kart (Son Haberler, arşiv, arama, yazar) |
| `card-rank.html` | `template-parts/card-rank.php` | numaralı (Haftanın öne çıkanları) |
| `card-feature.html` | `template-parts/card-feature.php` | kategori bloğu A |
| `card-video.html` | `template-parts/card-video.php` | video kartı (`--lg`, `--sm`) |
| `card-author.html` | `template-parts/card-author.php` | yazar kartı |
| `section-head.html` | `template-parts/section-head.php` | bölüm başlığı |
| `newsletter.html` | `template-parts/newsletter.php` | bülten kutusu |
| `ad-slot.html` | `template-parts/ad-slot.php` | reklam alanı |
| `widget-most-read.html` | `template-parts/widget-most-read.php` | Haftanın öne çıkan haberleri (son 7 günün en çok okunanları, sekmesiz) |
| `breadcrumb.html` | `template-parts/breadcrumb.php` | Yoast/Rank Math çıktısı bu sınıflarla sarılabilir |
| `pagination.html` | `the_posts_pagination()` | `.navigation.pagination .nav-links .page-numbers` birebir |

## Görsel boyutları (`add_image_size` önerisi)

Tüm görseller `srcset` + `sizes` ile ve sabit `aspect-ratio` kutusunda (CLS yok). Manşet görseli `fetchpriority="high"` alır ve `<link rel="preload">` ile önden yüklenir; diğerleri `loading="lazy"`.

```php
add_image_size( 'da-16x9-xl', 1440, 810, true );  // manşet, makale kapağı
add_image_size( 'da-16x9',     960, 540, true );  // orta kart, video
add_image_size( 'da-16x9-sm',  480, 270, true );  // liste/yatay kart, mega menü
add_image_size( 'da-4x3-sm',   480, 360, true );  // yalnızca manşet sağ kolon (4 haber)
// Diğer tüm haber görselleri 16:9; kare yalnızca yazar portresi.
add_image_size( 'da-1x1',      400, 400, true );  // yazar portresi
add_image_size( 'da-1x1-sm',   160, 160, true );
```

## Menü konumları

```php
register_nav_menus( [
  'primary'           => 'Ana menü (Teknoloji mega menülü)',
  'category-sub'      => 'Kategori alt sekmeleri',
  'footer-basili'     => 'Footer · Basılı yayınlar',
  'footer-dijital'    => 'Footer · Dijital yayınlar',
  'footer-etkinlik'   => 'Footer · Etkinlikler',
  'footer-odul'       => 'Footer · Ödül programları',
  'footer-egitim'     => 'Footer · Eğitim ve kariyer',
  'footer-topluluk'   => 'Footer · Topluluklarımız',
  'footer-temsil'     => 'Footer · Temsilcilikler',
  'footer-legal'      => 'Footer · Kurumsal (Hakkımızda, İletişim, Künye…)',
] );
```

İşaretleme WP çıktısıyla aynı: `<nav>` + `<ul class="menu">`, `li.menu-item`, `.menu-item-has-children`, `.current-menu-item` / `.current-menu-ancestor`, `ul.sub-menu`. Mega menü için bir `Walker_Nav_Menu` (`DA_Mega_Walker`) gerekecek; `.da-subtoggle` düğmesi ve `.da-mega` paneli bu walker'dan basılır.

İki tür alt menü var: **Teknoloji** mega menü (`.da-mega`: alt kategoriler + son haberler), **Kültür** klasik açılır menü (`ul.sub-menu.da-dropdown`; 2. seviye aşağı, 3. seviye yana açılır — örnekte Etkinlikler › Brand Week Istanbul / Digital Age Tech Summit / Sardis Ödülleri). Açılır menü WP'nin standart iç içe `ul.sub-menu` çıktısıyla çalışır; walker yalnızca ilk seviyeye `.da-subtoggle` düğmesini ve `.da-dropdown` sınıfını ekler. Mobilde ikisi de iç içe `<details>` listeleri olur.

### Footer markaları

Footer'daki grup markaları metin değil logo karosu (`ul.da-brands > li > a > img`). Logolar digitalage.com.tr'nin footer'ından alındı (`cdn.digitalage.com.tr/uploads/2024/08/`), kırpılıp `assets/img/brands/` altına 96px yüksekliğe indirildi. Hepsi şeffaf zeminde beyaz/gri; açık temada CSS `filter: invert(1)` ile koyulaşır, ayrı açık sürüm gerekmez. WP'de her grup bir menü konumu; logo, menü öğesinin özel alanından (ör. ACF `da_brand_logo`) ya da öğe sınıfından gelir, `alt` = menü öğesi adı. MediaCat Dergisi ve MediaCat Kitapları logoları kaynakta düşük çözünürlüklü (58×12, 52×14); SVG ya da 2× PNG gelirse değiştirilmeli.

## Widget alanları

| Kimlik | Nerede | Varsayılan içerik |
|---|---|---|
| `sidebar-home` | anasayfa sağ (haber ızgarasının yanında) | Haftanın öne çıkanları, Yazarlardan (yazarların son yazıları), 300×250 (reklam açılınca) |
| `sidebar-archive` | kategori/yazar/arama | Haftanın öne çıkanları, 300×600 |
| `sidebar-single` | makale sağ | Haftanın öne çıkanları, Yazarlardan, en altta yapışkan Son eklenenler (5, okunan yazı hariç); reklam açılınca 300×250 ve yapışkan 300×600 |

Her blok `<section class="widget">` içinde; başlık `.da-widget-title`.

## Reklam alanları

**Aç / kapa**
- Kalıcı ayar `tools/ads.json` dosyasındadır, sonra `node tools/build.mjs` çalıştırılır.
  - `enabled`: varsayılan açık ya da kapalı.
  - `placements`: alan alan açar/kapatır. `false` olan alan sayfaya hiç basılmaz.
- Anlık deneme için adrese şunlardan biri eklenir: `?reklam=kapat`, `?reklam=ac`, `?reklam=sifirla`.
  - Seçim yalnızca o tarayıcıda saklanır (localStorage `da-ads`).
  - Aynı düğmeler `components.html` → Reklam alanları bölümünde de var.
- Teknik olarak: `<html data-ads="on|off">`. `off` iken tüm `.da-ad` sarmalayıcıları gizlenir.

**Boyutlar (IAB standardı)**
Her slotun `data-bp` özelliği hangi ekranda görüneceğini belirler: d ≥1280, t 768–1279, m <768.

| Alan (anahtar) | Masaüstü | Tablet | Mobil |
|---|---|---|---|
| `header` (anasayfa, manşet üstü) | 728×90 | 728×90 | 320×100 |
| `home_billboard` (manşet altı 4'lü sıra ile haber ızgarası arası, ayrı bant) | 970×250 | 728×90 | 300×250 |
| `home_mid` (Digital Age Tech öncesi) | 728×90 | 728×90 | 300×250 |
| `home_side` (Yazarlardan altı) | 300×250 | 300×250 | 300×250 |
| `cat_band` (kategori, öne çıkanlar altı) | 728×90 | 728×90 | 320×100 |
| `cat_side` (yapışkan) | 300×600 | 300×600 | — |
| `archive_side` (yazar / arama) | 300×250 | 300×250 | 300×250 |
| `single_side_top` | 300×250 | 300×250 | 300×250 |
| `single_side_sticky` (yapışkan) | 300×600 | 300×600 | — |
| `single_incontent` (tek alan, 2. paragraf sonrası) | 728×90 | 728×90 / 468×60* | 320×100 |
| `mobile_sticky` (kapatılabilir) | — | — | 320×50 |

\* `single_incontent` ekrana göre değil sütun genişliğine göre seçilir (container query): sütun 728px ve üstündeyse 728×90, 468–727px arasında 468×60, daha darsa 320×100.

**Makale içi e-bülten:** 5. paragraftan sonra (yazının ortası) küçük, açıklamasız bülten kutusu (`.da-nl-inline`: başlık, e-posta satırı, KVKK onayı) gelir. Reklam değildir; reklam aç/kapa onu etkilemez. WP'de `the_content` filtresiyle eklenir.

**Advertorial**
- Ücretli içerik kartlarında görselin sol üst köşesinde "Advertorial" etiketi görünür; kartın sınıfı `.da-card--adv` olur.
- Hangi haberin etiketleneceği `tools/ads.json` → `advertorial` altında sıra numarasıyla belirlenir (1'den başlar; sayı ya da dizi; 0 = yok):
  - `hero_side`: manşet sağ kolon, şu an 2. haber.
  - `hero_row`: manşet altı 4'lü sıra, şu an 1. haber.
  - `home_grid`: haber ızgarası (kenar çubuğunun solu), şu an 3. haber.
- Reklam aç/kapa bu etiketi etkilemez; advertorial içerik olduğu için yerinde kalır.
- WP: yazıya `advertorial` etiketi ya da `_da_advertorial` meta alanı verilir. Kart parçaları bu bilgiye bakarak etiketi basar. İstenirse bu yazılar o sıralara sabitlenir.

**Diğer notlar**
- Slotlar sabit boyutludur; boşken de yer kaplar (CLS < 0.1).
- Google Ad Manager etiketi `<div class="ad-slot" data-slot="…">` içine konur.
- Makalede reklam açıkken "Son eklenenler" artık yapışmaz; yapışan blok 300×600 olur.

**WordPress karşılığı**
- Özelleştir → Reklamlar paneli:
  - `da_ads_enabled` ana anahtar.
  - Her alan için bir aç/kapa kutusu ve bir reklam kodu alanı.
- `da_ad('header')` yardımcı fonksiyonu kapalı alan için boş döner.

## Bileşen kataloğu (`components.html`)

Anasayfa blokları (`heroBlock`, `latestList`, `techBlock`, `bizBlock`, `cultureBlock`, `datsBlock`) ve widget'lar (`mostRead`, `latestWidget`, `authorsWidget`) `tools/build.mjs` içinde tek yerde tanımlı; anasayfa, makale sayfası ve bileşen kataloğu aynı fonksiyonları çağırır. Bir blok değişince katalog da kendiliğinden güncellenir. Yeni bir bileşen ya da blok eklendiğinde kataloğa da bir bölüm eklenir.

## JavaScript davranışları (`assets/js/main.js`)

Tema geçişi (localStorage + `prefers-color-scheme`) · yapışkan header (kaydırınca 56px) · mega menü (fare, `Enter/Space`, `↓`, `Esc`) · mobil menü ve arama katmanı (tam ekran, odak tuzağı, `Esc`, `/` kısayolu) · okuma ilerleme çubuğu · özet aç/kapa · bağlantı kopyala (Clipboard API + yedek) · kaydırınca beliren bloklar · liste/ızgara geçişi · Sans/Serif okuma · yapışkan reklamı kapat · bülten formu doğrulaması.

Yalnızca statik önizleme için: `search.html?s=…` listeyi istemci tarafında süzer. WordPress'te bu iş `search.php` sorgusuna geçer, o blok silinebilir.

## Gutenberg içerik stilleri

`.entry-content` içinde hazır: `.wp-block-image`, `.wp-block-quote` (sol mor çizgi), `.wp-block-pullquote`, `.wp-block-embed` (16:9), `.wp-block-table` (+ `.is-style-stripes`), `.wp-block-list`, `.wp-block-separator`, `.wp-block-code`, `.alignwide`, `.alignfull`, `.alignleft/right/center`, `figcaption`/`.wp-element-caption`.

## Erişilebilirlik ve kalite kontrolü

- `lang="tr"`, her sayfada tek `h1`, "İçeriğe geç" bağlantısı, anlamsal etiketler (`header`, `main`, `article`, `aside`, `nav`, `time datetime`).
- Görünür odak halkası (`--brand-text`), bütün menüler klavyeyle kullanılabilir, dokunma hedefleri ≥ 44px, kontrast ≥ 4.5:1 (yukarıdaki tablo).
- Kontrol betiği 9 sayfanın her birinde, iki temada, 1440 ve 390 genişlikte şunları doğruladı: yatay taşma yok, konsol hatası yok, eksik `alt` yok, tek `h1` var. (Bileşen kataloğundaki 970/728 reklam örnekleri mobilde kendi kaydırma kutusunun içinde kalır.)
- ui-ux-pro-max önerileri marka kurallarıyla birleştirildi; çakışmalarda (önerilen Exo/Roboto Mono ve mavi vurgu) marka kuralları uygulandı. Hareket (12px, 350–400ms), satır uzunluğu, CLS ve kontrast önerileri alındı.

## Örnek içerik hakkında notlar

- Görseller `assets/img/sample/` altında (WebP, 480/960/1440). Yalnızca yer tutucudur.
- **Gerçek olmayan alanlar** (WP'de veriden gelecek): video süreleri, Haftanın öne çıkanları sıralaması, AI özetinin 3 maddesi (makale metninden derlendi), Berna Gün'ün bio cümlesi, etkinliklerde "Tarih yakında" yazanlar (yalnızca Digital Age Tech Summit 11–12 Mayıs 2027 ve Brand Week Istanbul 4–6 Kasım 2026 kaynakta doğrulandı).
- Berna Gün'ün sitede fotoğrafı yok. `get_avatar()` yedeği olarak Pixel font monogram (`.da-monogram`, `.da-profile__portrait`) gösterildi.
- Makaledeki alıntı, liste ve tablo, aynı haberin metnindeki bilgilerden Gutenberg bloklarını göstermek için kuruldu. Gömülü video alanı bir yer tutucudur.
- Sosyal hesap URL'leri tahmindir; yayından önce doğrulanmalı.
