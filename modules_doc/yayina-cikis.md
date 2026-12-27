# Yayına Çıkış Rehberi — Android + iOS, adım adım

Bu dosya **senin yapacağın** işleri sırayla anlatır. Kod ve yapılandırma
tarafı hazır; aşağıdaki adımların çoğu hesap, panel, Play Console ve App
Store Connect işi — kodla yapılamayan, yapılmaması gereken şeyler.

Son güncelleme: 2026-12-27 (**1.0.2**) · Hedef: **Android + iOS**.

Bu dosya eski `yayina-cikis-android.md` ile `expo-ios-build.md`'nin
birleşimidir; ikisinin yerine geçer.

### Nasıl okunur

| Bölüm | Kapsam | Platform |
|---|---|---|
| §0 | Kod tarafında hazır olanlar ve tarihçe | Android (iOS'unki §12.1) |
| §1 | Sunucu (API), göçler, `.env`, yasal sayfalar, panel | **Ortak — önce burası** |
| §2 | Depoyu commit etme | Ortak |
| §3 | Sürüm numaraları | Ortak (iki platform aynı `version`) |
| §4 – §11 | Yerel derleme, imza, Play Console, beyanlar, yükleme, kontrol, hatalar | **Android** |
| §12 | EAS ile bulutta derleme, App Store Connect, TestFlight, inceleme | **iOS** |

İki platform **ayrı yoldan** derlenir:

| | Android | iOS |
|---|---|---|
| Nerede derlenir | Bu makinede (Gradle, `npm run build:android`) | Expo bulutunda (**EAS Build**, `mcsajans` hesabı) |
| Neden | Keystore ve doğrulama betiği yerelde; EAS gerekmiyor | Windows'ta Xcode yok; iOS yalnızca macOS'ta derlenir |
| Sürüm kodu | `versionCode` — `app.json`'da **elle** | `buildNumber` — EAS **kendisi artırır** (`autoIncrement`) |
| API adresi nereden | `scripts/build-release.sh` (§6) | `eas.json` → `build.production.env` (§12.6) |
| Mağaza | Google Play Console | App Store Connect + TestFlight |

Ortak kural: **mağaza metinleri, ekran görüntüleri ve beyanlar iki
platformda aynı konumlandırmayı taşır** — "günlük bebek bakım rutini ve aile
planlama günlüğü"; sağlık/tıbbi çağrışım yok (`AGENTS.md`,
`modules_doc/yayinhatasi.md`).

---

## 0. Hazır olanlar (kod tarafı)

### 1.0.2 (27 Aralık 2026)

| Konu | Durum |
|------|-------|
| `app.json` → `version` **1.0.2**, `versionCode` **7**, iOS `buildNumber` 2 | ✅ |
| Bildirim sesleri küçültüldü; Android'de pakete tek kopya girer (`soundAssets.android.ts`) | ✅ |
| `bildirim4.mp3` pakete girmiyor (hiçbir olaya bağlı değil) | ✅ |
| R8 küçültme açık (`enableMinifyInReleaseBuilds`) | ✅ |
| **iOS yapılandırması tamamlandı** — ayrıntı §12.1 | ✅ |
| **Reklam (Android + iOS)** — AdMob yeni hesap (`pub-5141136687577171`), iki platformun App ID'si `app.json`'da, ATT metni tanımlı; ayrıntı §13 | ✅ |

### 1.0.1 — sağlık özellikleri kaldırıldı (11 Aralık 2026)

1.0.0 Play'de "kurumsal hesap zorunluluğu" ile reddedildi (§8.6). 1.0.1'de
uygulama kişisel hesapla **"günlük bebek bakım rutini ve aile planlama"**
uygulaması olarak yeniden konumlandı. Gerekçe ve envanter:
`modules_doc/yayinhatasi.md`; teknik ayrıntı: `TEKNIK_DOKUMAN.md` §0.1.

| Konu | Durum |
|------|-------|
| Aşı, ilaç ve gelişim modülleri uygulamadan, API'den ve veritabanından **silindi** (göç `030`) | ✅ |
| Bebek profilinden kan grubu, prematüre/gebelik haftası, baş çevresi, doğum kilosu/boyu kalktı; bezde pişik/krem, ek gıdada "alerjik" tepki, görev ve hatırlatıcılarda ilaç/aşı/doktor türleri kalktı | ✅ |
| Eski sürümün cihazda bıraktığı aşı bildirimleri ve `vaccines_v2` kanalı açılışta silinir (`legacyCleanup.ts`) | ✅ |
| Yeni **Takip Sistemi** (`trackers`, göç `031` + `032`) | ✅ |
| Uygulama içi **hesap silme** (Ayarlar > Veriler > "Hesabımı sil") + web sayfası `/hesap-silme` | ✅ |
| Yasal metinler yenilendi, onay sürümü 3 (göç `033`, kaynak `sozlesmeler.md`) | ✅ |
| Tanıtım sitesi (`src/site/index.html`) metinleri temizlendi | ✅ (görseller hâlâ eski — §7.3) |
| `app.json` → `version` **1.0.1**, `versionCode` **5**, iOS `buildNumber` 2 | ✅ |
| Sunucuya dağıtım + göçler 030 → 033 | ⏳ **senin işin, §1** |
| Play Console formları, mağaza metni ve ekran görüntüleri | ⏳ **senin işin, §7–§8** |

### 1.0.0 dönemi (26 Kasım 2026)

| Konu | Durum |
|------|-------|
| `app.json` — paket adı `com.bebiqa.app` | ✅ |
| Uyarlanabilir ikon (ön plan / arka plan / monokrom, 1024×1024) | ✅ |
| İzinler (bildirim, kesin alarm, takvim, fotoğraf, titreşim, boot) | ✅ |
| AdMob App ID (`app.json` → plugin) | ✅ |
| R8 / ProGuard kuralı (Room + WorkManager çökmesi) | ✅ |
| Release imzalama eklentisi (`plugins/withReleaseSigning.js`) | ✅ |
| Doğrulamalı derleme betiği (`npm run build:android`) | ✅ |
| Yükleme anahtarı `C:\keystores\bebiqa-upload.jks` + `~/.gradle/gradle.properties` | ✅ |
| Uygulama sürümü artık `app.json`'dan okunuyor (`expo-constants`) | ✅ (bu turda) |
| Panelde "test kimlikleri açık" uyarısı | ✅ (bu turda) |
| `npx expo-doctor` → 20/20 | ✅ |
| `tsc` + `expo lint` + testler | ✅ |
| versionCode 4 (1.0.0) — bkz. §3 | ✅ (26 Kasım) |
| **Gereksiz hassas izinler kaldırıldı** (`blockedPermissions`) | ✅ (26 Kasım) |
| Play Billing kütüphanesi paketin içinde (`expo-iap`) | ✅ (26 Kasım) |
| Reklamsızlık özelliği **uykuda** gelir (`page_enabled = 0`) | ✅ (26 Kasım) |
| İmzalı `.aab` derlendi ve doğrulandı | ✅ (26 Kasım) |
| Sürüm APK'sı cihazda açıldı — R8 çökmesi yok | ✅ (26 Kasım) |

**Kod tarafında senden beklenen bir şey yok.** Aşağısı tamamen operasyon.

### Bu turda değişenler (26 Kasım 2026)

**İzinler temizlendi.** Üretim manifestine kullanılmayan dört hassas izin
sızıyordu; `app.json` → `android.blockedPermissions` ile kaldırıldı:

| İzin | Nereden geliyordu | Neden kaldırıldı |
|---|---|---|
| `RECORD_AUDIO` | `expo-audio` | Uygulama ses **kaydetmiyor**, yalnızca çalıyor. Kalsaydı mağaza kaydında "Mikrofon" görünürdü — bebek takip uygulamasında en ürkütücü satır. |
| `SYSTEM_ALERT_WINDOW` | React Native şablonu | Yalnızca geliştirme katmanı için. "Diğer uygulamaların üzerinde göster" izni kullanıcıya gösterilir ve açıklaması yoktur. |
| `WRITE_EXTERNAL_STORAGE` | `expo-image-picker` | Fotoğraf yalnızca **okunuyor**. |
| `READ_MEDIA_IMAGES` | **bizim `app.json`'umuz** — hiçbir kütüphane istemiyordu | Play'in "Fotoğraf ve video izinleri" beyan formunu tetikledi; bkz. aşağısı. |

`CAMERA` **kaldırılmadı**: bebek profil fotoğrafı için kamera gerçekten
açılıyor (`BabyForm.tsx`). `MODIFY_AUDIO_SETTINGS` de duruyor — ses modunu
ayarlayan çağrıyı kırabilir ve kullanıcıya görünmeyen bir izin.

#### `READ_MEDIA_IMAGES` neden gitti (`versionCode` 4)

Play, `versionCode` 3'ü incelerken **"Fotoğraf ve video izinleri"** beyan
formunu açtı: *"Uygulamanız aşağıdaki beyan edilmemiş fotoğraf ve video
izinlerini kullanıyor: android.permission.READ_MEDIA_IMAGES."*

Forma gerekçe yazmak **yanlış cevaptı**. Politika şunu söylüyor: sistemin
fotoğraf seçicisi işini görüyorsa geniş kapsamlı erişim beyan edemezsin —
ve bizde zaten görüyor. Üç kanıt:

- `expo-image-picker`'ın kendi `AndroidManifest.xml`'i `READ_MEDIA_IMAGES`
  **istemiyor**; yalnızca `READ/WRITE_EXTERNAL_STORAGE`'ı
  `maxSdkVersion="32"` ile tanımlıyor.
- `ImageLibraryContract.kt`, Android sistem fotoğraf seçicisini
  (`ActivityResultContracts.PickVisualMedia`) kullanıyor.
- `ImagePickerModule.kt` → `getMediaLibraryPermissions()`, Android 13+'ta
  **boş dizi** döndürüyor: izin hiç istenmiyor, çağrı doğrudan `granted`
  çözülüyor.

Yani izni manifeste **biz** koymuştuk ve hiçbir işe yaramıyordu. Android
12 ve altında seçici eski depolama izinlerini kullanıyor, onları da
kütüphane zaten tanımlıyor — kaldırmanın işlevsel etkisi sıfır.

Sonuç: formu doldurmak yerine izni kaldırıp yeni paket yüklenir.

**Ama beyan kendiliğinden kapanmıyor.** `vc4` yüklendikten sonra da
*"Fotoğraf ve video izinlerine erişmek isteyen tüm geliştiricilerin…"*
hatası durmaya devam etti. Sebep: beyan **uygulama düzeyinde** bir kayıt ve
izni isteyen eski paketler (`vc1`–`vc3`) Play tarafında duruyor. Temizleme
sırası:

1. **Taslak sürümü sil** → kapalı teste yeni sürüm oluştur → yalnızca `vc4`
   yükle. Hata çoğu zaman burada düşüyor; taslak, içindeki eski paketle
   hesaplanmış durumu taşıyor.
2. Düşmezse: başka parkurlarda (özellikle **Dahili test**) `vc1`–`vc3`
   içeren yayında sürüm var mı bak. Varsa `vc4`'ü oraya da gönder
   ("Kitaplıktan ekle" ile aynı paket seçilir) ya da sürümü durdur.
3. **Politika ve programlar → Uygulama içeriği → Fotoğraf ve video
   izinleri** ekranında durumun "gerekli değil"e döndüğünü doğrula.

Serbest metin kutusuna gerekçe **yazma**: uygulama sistem seçicisini
kullanıyor, geniş erişim beyanı gerçeğe aykırı olur ve ret sebebidir.

Paketin gerçekten temiz olduğunu şöyle doğrularsın:

```bash
# 0 bekleniyor
unzip -p dist/bebiqa-1.0.0-vc4.aab base/manifest/AndroidManifest.xml | grep -c READ_MEDIA
```

**Play Billing artık pakette.** `expo-iap` eklendiği için `.aab` içinde
`com.android.vending.BILLING` izni ve faturalandırma kütüphanesi var. Ürün
henüz satılmıyor; kütüphanenin pakette olması tek başına bir beyan
gerektirmiyor.

**Reklamsızlık özelliği uykuda çıkıyor.** `subscription_settings.page_enabled`
varsayılanı `0`; o yüzden hesap panelindeki "Reklamları Kaldır" satırı
**görünmüyor**. Panelden elle hak verilen kullanıcıda satır yine çıkar
(kendi durumunu görebilmeli). Play ürünü oluşturulup doğrulama yazıldığında
satır `/admin/purchases` ekranından açılacak — yeni sürüm gerekmiyor.
Ayrıntı: `modules_doc/reklam-kaldirma.md`.

---

## 1. Sunucu (API) — önce burası

Mobil sürüm canlı API'ye bağlanacak (`https://www.bebiqa.app` — **`www`
şart**: çıplak alan adı 301 ile yönlendiriyor ve yönlendirmede POST gövdesi
düşüyor; GET'ler çalışır, giriş çalışmaz).

**1.0.1 için sıra önemli:** önce sunucu kodu ve göçler, **sonra** yeni paket.
Yeni uygulama `/trackers` ve `DELETE /auth/me` uçlarını çağırıyor; eski
sunucuda bunlar 404 döner. Tersine, yeni sunucu eski (1.0.0) uygulamaya da
zarar vermez: silinen uçlar 404 döner, uygulama o modülü "yok" sayar.

### 1.1 Göçleri uygula — **030 → 031 → 032 → 033**

> **Önce tam yedek. Zorunlu.** `030_remove_health_features.sql` tabloları
> `DROP` ediyor ve sütun düşürüyor; MySQL'de DDL geri alınamaz. Yedeksiz
> çalıştırırsan aşı/ilaç/gelişim kayıtlarına bir daha ulaşılamaz.
>
> ```bash
> mysqldump --single-transaction --routines --triggers \
>   -u <kullanıcı> -p <veritabanı> > backups/pre-1.0.1-$(date +%Y%m%d-%H%M).sql
> ```
>
> Dosyanın boyutunu kontrol et (0 bayt değil) ve sunucunun dışına da kopyala.

Yedekten önce canlıda ne silineceğine bir bak (yayında olmadığımız için test
verisi beklenir; gerçek kullanıcı verisi çıkarsa dur ve karar ver —
`yayinhatasi.md` §6.9-3):

```sql
SELECT (SELECT COUNT(*) FROM baby_vaccines)       AS asi,
       (SELECT COUNT(*) FROM medications)         AS ilac,
       (SELECT COUNT(*) FROM growth_measurements) AS olcum;
```

Sonra sunucuda, proje klasöründe:

```bash
npm run migrate
```

Beklenen sırayla "uygulanıyor … tamam":

| Göç | Ne yapar |
|---|---|
| `030_remove_health_features.sql` | Aşı/ilaç/gelişim tablolarını ve modül satırlarını siler; bebek, bez, ek gıda, görev, hatırlatıcı, bildirim ve denetim izi tablolarındaki sağlık alan/değerlerini kaldırır; `v_timeline` görünümünü yeniler |
| `031_trackers.sql` | `trackers` + `tracker_items` tabloları, `modules` satırı (`trackers`, açık), `activity_log.entity`'ye `tracker` |
| `032_tracker_icon_library.sql` | `trackers.icon` → `VARCHAR(64)` (ikon kütüphane adı) |
| `033_legal_texts_1_0_1.sql` | 5 yasal sayfayı yazar (§1.3) ve iki onayın sürümünü **3**'e çıkarır |

Hepsi yeniden çalıştırılabilir; yarıda kalan bir çalıştırma ikinci denemede
kaldığı yerden devam eder.

Doğrulama:

```bash
curl -s https://www.bebiqa.app/api/v1/modules | grep -o '"trackers"'      # 1 satır
curl -s -o /dev/null -w '%{http_code}\n' https://www.bebiqa.app/hesap-silme  # 200
```

Panelde `/admin/modules` listesinde aşı/ilaç/gelişim **yok**, "Takip
Sistemi" **var**; pano "Takip sistemi / Takip öğesi" sayılarını gösteriyor.

#### 1.0.0 öncesi notlar (tarihçe)

1.0.0 hazırlığında 023–027 göçleri canlıda uygulanmamıştı; aşağıdaki iki not
o dönemden. `npm run migrate` eksik olan her göçü sırayla uygular, ayrıca
bir şey yapman gerekmez.

> **Panelde "Reklamlar → Kaydet" hata verdiyse sebebi de bu.** Sütunlar
> olmayınca `UPDATE ad_settings SET banner_enabled = ? …` cümlesi
> "Unknown column" ile düşüyordu; ekranda ham bir JSON hatası çıkıyordu.
> İki tarafı da düzelttim: kayıt artık var olan sütunları yazıp eksikleri
> **adıyla** bildiriyor ("Kısmen kaydedildi … `npm run migrate` çalıştır"),
> panel hataları da JSON yerine HTML sayfa olarak görünüyor. Yine de asıl
> çözüm göçleri uygulamak — eksik alanlar uygulanana kadar kaydedilmez.

> **023 bir kez hata verdiyse normal.** Canlı veritabanı `utf8mb3` ("utf8")
> karakter setinde; 023'ün ilk sürümü görünümde `COLLATE utf8mb4_unicode_ci`
> yazıyordu ve sunucu *"COLLATION 'utf8mb4_unicode_ci' is not valid for
> CHARACTER SET 'utf8'"* dedi. Düzeltildi: görünüm artık harmanlama adı
> içermiyor. **Güncel kodu çektikten sonra `npm run migrate`'i yeniden
> çalıştır** — 023 baştan uygulanır (tabloları `IF NOT EXISTS` ile kurduğu
> için yarıda kalmış hâli sorun değil) ve 026-027 de gelir.

Doğrulama (kendi makinenden):

```bash
curl -s https://www.bebiqa.app/api/v1/ads/config
```

`banner_enabled` **true**, `triggers.baby_switch` **true** görünmeli.

### 1.2 Sunucu `.env`

- `MAIL_DRY_RUN` satırını **sil** (varsa): e-posta gerçekten gitsin.
  Yerel `.env`'de açıktı ve "şifre sıfırlama kodu gelmiyor" şikâyetinin
  sebebi buydu — 2026-11-21'de kapatıldı, SMTP doğrulandı ve gerçek bir
  test postası gönderildi. **Canlı sunucudaki `.env`'i de kontrol et.**
  Durum artık panelde görünüyor: `/admin/system` → "E-posta" satırı.
- `PUBLIC_BASE_URL=https://www.bebiqa.app` (yükleme ve logo adresleri
  bunu taşıyor).
- JWT ve oturum sırları üretim değerleri olsun, geliştirmedekiyle aynı olmasın.
- Hesap silme e-posta gönderiyor (silinen kullanıcıya ve erişimi düşen aile
  üyelerine) — `MAIL_DRY_RUN` kapalı olmalı, yoksa postalar gitmez.

### 1.3 Yasal sayfalar — göç 033 yazıyor, panelde elle düzenleme **gerekmez**

1.0.1'de beş sayfanın metni `033_legal_texts_1_0_1.sql` ile gelir; kaynak
kök dizindeki `sozlesmeler.md`. Panelde (`/admin/pages`) bunları elle
yeniden yazma — göçten sonra yalnızca **açılıp görüntülendiğini** kontrol et:

| Sayfa | Adres | Uygulama içinde |
|---|---|---|
| Gizlilik Politikası | `https://www.bebiqa.app/gizlilik-politikasi` | Ayarlar > Yasal |
| KVKK Aydınlatma Metni | `https://www.bebiqa.app/kvkk-aydinlatma-metni` | Ayarlar > Yasal, onay penceresi |
| Açık Rıza Metni | `https://www.bebiqa.app/acik-riza-metni` | Ayarlar > Yasal, onay penceresi |
| Kullanım Şartları | `https://www.bebiqa.app/kullanim-sartlari` | Ayarlar > Yasal |
| Hesap Silme | `https://www.bebiqa.app/hesap-silme` | yok (yalnızca web; Play formu için) |

Göç iki onayın (`kvkk_aydinlatma`, `acik_riza_saglik`) sürümünü 3 yapar:
güncel uygulamayı açan **her kullanıcıya bir kez yeniden onay penceresi
çıkar**. Bu beklenen davranış (§10).

Metinde düzeltme gerekirse: önce `sozlesmeler.md`, sonra panel. Göçü
yeniden çalıştırmak panelden yapılan düzeltmeleri ezer.

### 1.4 Yönetim paneli — `/admin/ads`

> **Canlı panel ≠ yerel panel.** 27 Aralık 2026'da iOS App ID/birimleri
> yalnızca **yerel** panelde girili; canlı `/api/v1/ads/config` iOS
> birimlerini `null` döndürüyor. Canlı panelde aynı alanları doldur —
> iOS birimi boşken iOS'ta reklam hiç başlamaz (`platformHasUnits`).

1. **AdMob App ID**'ler girili mi kontrol et (Android zorunlu).
2. **Geçiş reklamı** ve **banner** birim kimliklerini gir — ikisi AdMob'da
   **ayrı birimlerdir**, birini diğerine yazmak sessizce "no fill" üretir.
3. **"Test kimlikleri kullan" kutusunu KAPAT.** Açık kalırsa mağazadaki
   kullanıcılar test reklamı görür ve **gelir oluşmaz**. Panel artık bu
   durumda sarı uyarı gösteriyor.
4. **Gizlilik politikası adresini** gir (canlı reklam için zorunlu alan).
5. **app-ads.txt**: AdMob'un verdiği satırı yapıştır. Şu an
   `https://bebiqa.app/app-ads.txt` **404** dönüyor; doldurunca
   sunucu otomatik servis edecek.
6. **Kendi cihazlarını test cihazı olarak ekle** (panelde "test cihazları").
   Kendi reklamına tıklamak AdMob hesabının kalıcı kapatılma sebebidir.
7. Frekans sınırı ve oturum tavanını gözden geçir (şu an 3 dk / 5).
8. **iOS alanları**: iOS App ID (`ca-app-pub-5141136687577171~5885124677`),
   iOS geçiş ve banner birim kimlikleri, `ios_bundle_id` = `com.bebiqa.app`,
   ATT izin metni (§13'teki metin, `app.json` ile **birebir** aynı). iOS birimleri
   AdMob'da **iOS uygulaması altında ayrıca** oluşturulur; Android
   kimliğini iOS alanına yazmak "no fill" üretir. iOS App ID ve ATT metni
   derleme zamanı değeridir — panelde değişirse `app.json`'a da yazılıp
   yeni iOS derlemesi alınmalı (§12.2).

### 1.5 Yönetim paneli — `/admin/modules`

Yayında hangi modüllerin açık olacağına karar ver. Varsayılan kapalı
olanlar: **Ek Gıda**, **Süt Sağma**, **Raporlar**. **Takip Sistemi** göç 031
ile açık gelir; kapatılırsa ana ekrandaki bölümü ve bildirimleri kalkar.
Aşı/ilaç/gelişim satırları artık listede yok — panelden geri açılamaz.

---

## 2. Depoyu commit et

Android derlemesi **yerel çalışma ağacından** alınıyor, yani commit etmek
derlemenin içeriğini değiştirmez. iOS derlemesinde EAS da çalışma ağacını
(commit edilmemiş değişiklikler dahil, `.gitignore`'dakiler hariç) buluta
yükler. Yine de yayınlanan paketin hangi koddan çıktığını sonradan
bulabilmek için derlemeden önce commit et.

```bash
cd C:\bebektakip
git status                      # neler değişti, bir gözden geçir
git add -A
git commit -m "1.0.1: saglik ozellikleri kaldirildi, Takip Sistemi, hesap silme"
```

Sunucu deposu (`C:\wamp64\www\bebektakip`) ayrı bir depo; oradaki
değişiklikleri de commit et ve sunucuya dağıt.

---

## 3. Sürüm numarası

**Güncel değerler** (`app.json`, 27 Aralık 2026):

| Alan | Değer |
|---|---|
| `expo.version` | **1.0.2** (iki platformda mağazada görünen sürüm) |
| `expo.android.versionCode` | **7** |
| `expo.ios.buildNumber` | **2** (EAS derlemede artırır — §12.6) |
| Play'deki sürüm adı | `1.0.2 (7)` |
| Derleme çıktısının kopyası | `dist\bebiqa-1.0.2-vc7.aab` |

Aşağıdaki §9 örnekleri 1.0.1 (`vc5`) döneminden kalma; kalıp aynı, numarayı
güncel değerle değiştir.

Android değerlerini `expo prebuild --clean` ile `android/`'e taşı (§4).

- `app.json` → `expo.version`: mağazada görünen sürüm. Her yeni yayında
  elle artır. Android ve iOS aynı `version`'ı taşır.
- `expo.ios.buildNumber`: aynı `version` içinde her App Store Connect
  yüklemesinde bir öncekinden büyük olmalı. `eas.json` →
  `production.autoIncrement` + `appVersionSource: "local"` sayesinde EAS
  derleme başlarken `app.json`'daki değeri **kendisi** artırır ve dosyaya
  yazar — derlemeden sonra `app.json` değişikliğini commit et.
- `expo.android.versionCode`: 1.0.0 döneminde 26 Kasım'da 1'den 2'ye, sonra
  2'den 3'e, ardından `READ_MEDIA_IMAGES` kaldırıldığı için 3'ten 4'e
  çıkarıldı (bkz. §0). İkinci artış zorunluydu: Play, 2'yi kabul etmeyip
  *"2 sürüm kodu daha önce kullanıldı"* dedi — demek ki 1 ve 2 daha önce
  yüklenmiş. **Play, bir numarayı bir kez kabul eder; sildiğin, yayınlamadığın
  ya da taslakta bıraktığın sürümler bile o numarayı kalıcı olarak harcar.**
  Yerel derlemede **elle** artırılır. `eas.json`
  içindeki `autoIncrement: true` yalnızca EAS derlemeleri için geçerlidir,
  `./gradlew` yolunda hiç okunmaz. Her Play yüklemesinde bir öncekinden
  büyük olmalı. Değiştirdikten sonra `expo prebuild`
  çalıştır, yoksa `android/` içinde eski değer kalır.
- Uygulama içindeki sürüm satırı artık `app.json`'dan okunuyor; ayrıca
  güncellemen gereken bir yer yok.

---

## 4. Android — yerel derleme ortamı

Bu proje **buluta derletmiyor**; `.aab` bu makinede üretiliyor. EAS hesabı
gerekmez. Gereken ikisi zaten kurulu:

| Araç | Yol |
|------|-----|
| JDK | `C:\Program Files\Android\Android Studio\jbr` |
| Android SDK | `C:\Users\mehmetcansurucu\AppData\Local\Android\Sdk` |

İkisi de sistem ortam değişkeni olarak **tanımlı değil**, her kabukta elle
verilmeleri gerekiyor (Git Bash):

```bash
export JAVA_HOME="/c/Program Files/Android/Android Studio/jbr"
export ANDROID_HOME="/c/Users/mehmetcansurucu/AppData/Local/Android/Sdk"
```

Native projeyi `app.json`'dan üret:

```bash
npx expo prebuild --platform android --clean
```

`android/` dizini `.gitignore`'dadır ve her prebuild'de **sıfırdan** yazılır.
Bu yüzden `android/` içinde elle hiçbir düzenleme yapma; kalıcı olması
gereken native ayarlar `app.json`'a ya da `plugins/` altındaki config
eklentilerine girer (bkz. `plugins/withReleaseSigning.js`).

---

## 5. Android — imza anahtarı (keystore)

Play'e yüklenen her sürüm aynı anahtarla imzalanmalı. Anahtar **bir kez**
oluşturuldu, tekrar oluşturma:

| | |
|---|---|
| Dosya | `C:\keystores\bebiqa-upload.jks` |
| Biçim | PKCS12 (store ve key parolası aynı) |
| Alias | `bebiqa-upload` |
| Anahtar | RSA 2048, 10000 gün (2054'e kadar) |
| Sertifika | `CN=Bebiqa, O=MCS AJANS, L=Istanbul, C=TR` |
| SHA-256 | `37:2D:84:BD:14:14:C2:B1:C4:D5:B6:0E:55:FB:C8:F9:AC:74:A6:EC:1D:C2:E8:4E:F8:18:44:D8:CF:2F:35:7D` |

Yeniden oluşturman gerekirse (**yalnızca henüz Play'e hiçbir şey
yüklenmediyse**) komut şu — parolayı konsol sorar:

```bash
"/c/Program Files/Android/Android Studio/jbr/bin/keytool.exe" \
  -genkeypair -v -storetype PKCS12 \
  -keystore "C:\keystores\bebiqa-upload.jks" \
  -alias bebiqa-upload -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=Bebiqa, O=MCS AJANS, L=Istanbul, C=TR"
```

### Gradle anahtarı nereden okuyor

Parola **depoya girmez**. Değerler depo dışındaki kullanıcı dosyasında durur:

`C:\Users\mehmetcansurucu\.gradle\gradle.properties`

```properties
BEBIQA_UPLOAD_STORE_FILE=C:/keystores/bebiqa-upload.jks
BEBIQA_UPLOAD_KEY_ALIAS=bebiqa-upload
BEBIQA_UPLOAD_STORE_PASSWORD=...
BEBIQA_UPLOAD_KEY_PASSWORD=...
```

(Yollarda ters bölü değil **düz bölü**.) Bu özellikleri
`android/app/build.gradle`'a bağlayan şey `plugins/withReleaseSigning.js`
eklentisidir. Expo şablonu release'i **debug anahtarıyla** imzalar; eklenti
bunu düzeltir. Özellikler bulunamazsa derleme debug imzasına düşer ve
günlüğe `UYARI: BEBIQA_UPLOAD_* tanimli degil` satırını basar — o satırı
gördüğün paketi Play'e yükleme.

**Anahtarı ve parolasını yedekle.** Play App Signing kullanıldığı için bu
bir *yükleme anahtarı*dır ve kaybı Google destek üzerinden sıfırlatılabilir,
ama bu günler süren bir süreçtir.

---

## 6. Android — derleme

Önce yerel kontroller (hepsi temiz olmalı):

```bash
npx tsc --noEmit
npx expo lint
npm test
npx expo-doctor
```

Sonra üretim derlemesi. **Gradle'ı elle çağırma**, betiği kullan:

```bash
cd /c/bebektakip
npm run build:android          # .aab — Play'e yüklenen
```

Çıktı: `android/app/build/outputs/bundle/release/app-release.aab`
Temiz bir ağaçta ~6 dakika, yalnızca JS yeniden paketlenecekse ~40 sn.

| Komut | Ne yapar |
|-------|----------|
| `npm run build:android` | `.aab` üretir ve doğrular |
| `npm run build:android:apk` | `.apk` üretir (cihazda deneme; `.aab` telefona kurulamaz) |
| `bash scripts/build-release.sh --verify-only` | Derlemez, mevcut çıktıyı saniyeler içinde doğrular |

### Betik neden var — API adresi tuzağı

`eas.json` → `build.production.env` **yerel derlemede hiç okunmaz**; o dosya
yalnızca EAS içindir. Adres verilmezse Expo `.env.local`'i yükler ve orada
geliştirme adresleri vardır (`http://10.0.2.2:4000`, `http://bebiqa.test`).

`src/core/config.ts` gömülü bir canlı adres tutmaz, dolayısıyla böyle bir
paket kullanıcının telefonunda **hiçbir istek atamaz** — ekranda "Sunucuya
ulaşılamadı" çıkar. Derleme başarılı göründüğü için arıza sessizdir ve bu
hata bir kez gerçekten yapıldı.

Betik bunu dört yerden kapatıyor:

1. Üretim adresini (`https://www.bebiqa.app`) gerçek ortam değişkeni
   olarak verir — bunlar `.env.local`'den **önce** gelir. Adres betiğin
   başında tek bir yerde tanımlı (`PROD_API_URL`).
2. `EXPO_PUBLIC_API_HOST_HEADER`'ı boşaltır; vhost başlığı canlıda
   kullanılmaz, `.env.local`'den sızmamalı.
3. JS paketi çıktılarını siler. Gradle ortam değişkenini **girdi saymaz**,
   yoksa adımı "güncel" sayıp eski adresli paketi aynen bırakır.
4. Derleme sonrası paketi açıp doğrular; geçmezse `exit 1` verir.

### Doğrulama neyi kontrol ediyor

```
[ok] 'bebiqa.app' pakette var
[ok] 'bebiqa.test' pakette yok
[ok] 'localhost:4000' pakette yok
[ok] imza sahibi: CN=Bebiqa, O=MCS AJANS, L=Istanbul, C=TR
SHA256:37:2D:84:...:35:7D
```

SHA-256, §5'teki değerle aynı olmalı — farklıysa paket başka bir anahtarla
imzalanmış demektir.

`10.0.2.2` pakette **görünmeye devam eder** ve aranmaz: o, `config.ts`
içindeki platform yedeği olan sabit metindir, yapılandırılmış adres değil.

JS paketi Hermes bayt kodudur, yani ikili veri. Doğrulama onu geçici bir
dosyaya çıkarıp orada arar; `$(unzip -p ...)` ile kabuk değişkenine almak
null baytları düşürür ve aramayı sessizce yanıltır.

### Cihazda son deneme (isteğe bağlı ama önerilir)

```bash
npm run build:android:apk
# çıktı: android/app/build/outputs/apk/release/app-release.apk
```

Telefona kurup canlı sunucuyla bir tur at: giriş, bebek ekleme, bir kayıt,
bildirim, reklam. **Reklamlara tıklama** (test cihazı olarak eklediysen
sorun yok).

---

## 7. Android — Play Console uygulama kaydı

1. [play.google.com/console](https://play.google.com/console) → **Uygulama
   oluştur**: ad "Bebiqa", dil Türkçe, tür **Uygulama**, **Ücretsiz**.
2. Paket adı `com.bebiqa.app` (ilk yüklemede AAB'den gelir, sonradan
   değişmez).

### Mağaza kaydı için hazırlaman gerekenler

| Öğe | Şart |
|-----|------|
| Uygulama simgesi | 512×512 PNG (elimizdeki `assets/icon.png` 1024×1024; küçült) |
| Öne çıkan görsel | 1024×500 PNG/JPG |
| Telefon ekran görüntüleri | **en az 2**, 16:9 veya 9:16, min 320 px |
| Kısa açıklama | en fazla 80 karakter — §7.1 |
| Tam açıklama | en fazla 4000 karakter — §7.1 |
| Kategori | **Ebeveynlik** (Parenting). "Sağlık ve Fitness" **seçme** — §8.6 |
| Etiketler | Ebeveynlik, Aile, Günlük / Planlayıcı; sağlıkla ilgili etiket seçme |
| İletişim e-postası | zorunlu (`info@bebiqa.app`) |
| Web sitesi | `https://www.bebiqa.app` |
| Gizlilik politikası URL'i | `https://www.bebiqa.app/gizlilik-politikasi` (§1.3) |

> 1.0.0'daki "tam açıklamaya sağlık uyarısı" şartı **kalktı**: sağlık
> özelliği sunmayan uygulamada o cümle gereksiz, üstelik inceleme ekibine
> "bu bir sağlık uygulaması" sinyali verir. Mağaza metninde olmamalı.

### 7.1 Mağaza metinleri (Türkçe, yapıştırmaya hazır)

Konumlandırma: **"Günlük Bebek Bakım Rutini, Beslenme, Uyku ve Aile Planlama
Günlüğü"**. Metinlerde şu kelimeler **geçmez** (kontrol edildi): aşı, ilaç,
sağlık, doktor, hastalık, tedavi, alerji, semptom, tıbbi, gelişim takibi,
büyüme. "Paylaşım" kelimesi de bilinçli olarak kullanılmadı (içinde "aşı"
harf dizisi var; otomatik tarama yanlış alarm verebilir).

**Uygulama adı** — 27 / 30 karakter

```text
Bebiqa: Bebek Bakım Günlüğü
```

**Kısa açıklama** — 75 / 80 karakter

```text
Emzirme, biberon, uyku ve bez kaydı; tüm aileyle ortak bebek bakım günlüğü.
```

**Tam açıklama** — 2158 / 4000 karakter (Unicode karakter sayısı, satır sonları dahil)

```text
Bebiqa; günlük bebek bakım rutini, beslenme, uyku ve aile planlama günlüğüdür. En son ne zaman emzirdin, hangi taraftan başladın, bebek ne kadar uyudu, bez en son ne zaman değişti? Hepsini tek dokunuşla kaydet, tüm aileyle aynı ekrandan takip et.

BESLENME
• Emzirme sayacı: sol ve sağ taraf, duraklat ve devam et; telefon kilitliyken bildirimden kontrol
• Biberon ve mama kayıtları: miktar ve saat
• Süt sağma kayıtları ve sağma kronometresi
• Ek gıda günlüğü: yeni tanışılan yiyecekler ve bebeğin tepkisi (sevdi, nötr, sevmedi)

UYKU
• Gece ve gündüz uykuları için canlı sayaç
• Unuttuğun uykuyu sonradan saatiyle ekleme
• Günlük toplam uyku süresi

BEZ DEĞİŞİMİ
• Islak, kirli, ikisi birden ya da kuru; saat ve not ile

NİNNİ VE BEYAZ GÜRÜLTÜ
• Ninniler, beyaz gürültü ve doğa sesleri
• Uyku zamanlayıcısı ile kendiliğinden kapanır

HATIRLATICILAR
• Beslenme, uyku ve bez için tekrarlayan hatırlatıcılar
• Sessiz saatler: gece rahatsız edilmezsin
• Etkinlikler için gün öncesinden uyarı

AİLEYLE BİRLİKTE: DAVET VE GÖREVLER
• Eşini, büyükanneyi ya da bakıcıyı davet kodu ile ekle
• Kim neyi görebilir, kim düzenleyebilir; bebeğin sahibi belirler
• Mama hazırlama gibi işleri aile üyelerine görev olarak ata, tamamlanınca kayda dönüşsün
• Her kaydın kim tarafından girildiği görünür

TAKİP SİSTEMİ
Kendi takvimini ve kontrol listeni kendin kur. Takibin adını sen verirsin, içine tarihli öğeleri sen eklersin; Bebiqa sana günü geldiğinde hatırlatır. Örneğin kreş hazırlığı, diş çıkarma dönemi, ilk adımlar ya da yeni bir rutine geçiş. Öğeleri "Yapıldı" veya "Atlandı" olarak işaretle, ilerlemeyi ana ekranda gör.

GÜNLÜK AKIŞ VE RAPORLAR
• Günün tüm kayıtları tek bir zaman akışında
• Günlük ve haftalık özetler
• Seçtiğin tarih aralığı için PDF rapor oluştur, aile üyelerine gönder

ÇEVRİMDIŞI ÇALIŞIR
İnternet yokken de kayıt girebilirsin; bağlantı gelince kayıtlar eşitlenir.

GİZLİLİĞİN SENDE
Verilerin yalnızca senin ve davet ettiğin aile üyelerinin erişimindedir. Hesabını ve tüm verilerini istediğin an uygulama içinden silebilirsin.

Bebiqa kişisel bir kayıt ve aile planlama aracıdır; girdiğin kayıtları yorumlamaz, değerlendirme veya öneri sunmaz.
```

Not: "Takip Sistemi" örnekleri bilinçli olarak nötr (kreş, diş çıkarma, ilk
adımlar). Mağaza metninde ve görsellerde bu modülün aşı/ilaç takibi için
kullanılabileceği **ima edilmez** (`yayinhatasi.md` §6.8).

### 7.2 Ekran görüntüleri

Play en az 2 ister; 6 önerilir. Sıra, mağazada görünen sıradır. Hepsini
**1.0.1 paketiyle**, örnek ama gerçekçi verili bir test hesabında çek
(bebek adı "Deniz" gibi nötr; gerçek bir çocuğun adı/fotoğrafı değil).

| # | Ekran | İçerikte olması gereken |
|---|---|---|
| 1 | **Ana ekran** | Bebek şeridi, Hızlı İşlemler ızgarası, Takip Sistemi karesi, Günlük Akış'ın başı |
| 2 | **Emzirme sayacı** | Çalışan sayaç, sol/sağ taraf |
| 3 | **Uyku** | Canlı uyku sayacı ya da günün uyku listesi |
| 4 | **Ninni & Müzik** | Çalan bir ninni, uyku zamanlayıcısı |
| 5 | **Aile görevleri** | Bir aile üyesine atanmış "Mama hazırla" gibi görevler |
| 6 | **Takip Sistemi** | Ana ekrandaki kare ızgarası ("Kreş hazırlığı 3/8", "Diş çıkarma", "İlk adımlar") ya da bir sistemin detay listesi |

**Gösterilmeyecekler:**

- Eski sürümden kalan **her** görüntü (1.0.0'da aşı takvimi, ilaç, gelişim
  ekranları vardı) — Play Console'daki eski görselleri sil, üzerine yükleme.
- Takip Sistemi'nde aşı, ilaç, doktor, hastane çağrışımlı ad/öğe.
- Bebek profil formunda tıbbi alan (artık yok, ama eski görselde olabilir).
- Bildirim çekmecesinde veya kanallarda eski "Aşı hatırlatmaları".
- Test reklamı rozeti; gerçek kişi adı/e-postası; telefonun durum
  çubuğunda kişisel bildirimler.

**Öne çıkan görsel (1024×500):** logo + "Günlük bebek bakım rutini ve aile
planlama günlüğü". Stetoskop, şırınga, kalp atışı, termometre gibi simge
kullanma.

### 7.3 Web sitesi görselleri — hâlâ eski

`C:\wamp64\www\bebektakip\src\site\assets\shots\ana-ekran.webp` ve
`src\site\assets\bebiqa-og.jpg` (paylaşım önizlemesi) **kaldırılan
özellikleri gösteriyor**. İnceleme ekibi mağaza kaydındaki siteye de bakar;
1.0.1 ana ekranından yeniden çek ve aynı adlarla değiştir. Sitenin metinleri
zaten temiz.

### 7.4 Sürüm notları

`dist\surum-notlari.txt` **1.0.0'dan kalma** ve "ilaç ve aşı takibi",
"gelişim ölçümleri" diyor — **olduğu gibi yapıştırma.** 1.0.1 için:

```text
<tr-TR>
Bebiqa 1.0.1

• Yeni: Takip Sistemi — kendi takvimini ve kontrol listeni kur
• Hesabını ve verilerini uygulama içinden silebilirsin
• Gizlilik ve kullanım metinleri güncellendi
• Beslenme, uyku ve bez ekranlarında sadeleştirmeler
</tr-TR>
```

---

## 8. Android — Play Console beyanları (en çok takılan yer)

### 8.1 Veri güvenliği (Data safety)

**1.0.1'de "Sağlık ve fitness" (Health info) kategorisi işaretlenmez.**
Uygulama artık sağlık verisi toplamıyor; beslenme/uyku/bez kayıtları
"uygulama etkinliği / kullanıcı içeriği" olarak beyan edilir. 1.0.0
beyanında "Sağlık" işaretliyse **kaldır** — beyan ile paket ayrışırsa ret
sebebidir.

Genel sorular:

- Veri topluyor ya da paylaşıyor mu? **Evet.**
- Aktarımda şifreleniyor mu? **Evet** (HTTPS).
- Kullanıcı verisinin silinmesini isteyebilir mi? **Evet** — uygulama içinde
  (Ayarlar > Veriler > "Hesabımı sil") ve web'de
  `https://www.bebiqa.app/hesap-silme` (§8.7).

| Veri türü (Play adı) | Ne | Toplanıyor / Paylaşılıyor | Amaç | Zorunlu mu |
|---|---|---|---|---|
| **Personal info → Name, Email address** | Ad soyad, e-posta; isteğe bağlı telefon | Toplanıyor | Uygulama işlevselliği, hesap yönetimi | Zorunlu (telefon isteğe bağlı) |
| **Photos and videos → Photos** | Bebek ve profil fotoğrafı | Toplanıyor | Uygulama işlevselliği | İsteğe bağlı |
| **App activity → Other user-generated content** | Beslenme, uyku, bez, sağma, görev, hatırlatıcı, Takip Sistemi kayıtları ve notlar; bebeğin adı, doğum tarihi, cinsiyeti | Toplanıyor | Uygulama işlevselliği | Zorunlu |
| **App activity → App interactions** | Reklam gösterim etkileşimleri (AdMob) | Toplanıyor, **paylaşılıyor** (Google) | Reklamcılık, analiz | — |
| **App info and performance → Crash logs, Diagnostics** | Hata kayıtları, AdMob SDK tanılama | Toplanıyor | Uygulama işlevselliği, analiz | — |
| **Device or other IDs** | Reklam kimliği (AdMob), cihaz kimliği (`devices` tablosu, takvim/bildirim eşlemesi) | Toplanıyor, reklam kimliği **paylaşılıyor** | Reklamcılık, uygulama işlevselliği | — |
| **Financial info → Purchase history** | Reklamsızlık aboneliği makbuzu (`purchases`) | Toplanıyor | Uygulama işlevselliği | Yalnızca satın alanlar |

Notlar:

- *Purchase history* — reklamsızlık şu an uykuda (`page_enabled = 0`) ama
  Billing pakette ve `purchases` tablosu var. Beyanı şimdiden eklemek
  güvenli; satış açılınca beyanı güncellemeyi unutma riskini kaldırır.
  Hesap silmede satın alma kaydı **muhasebe gereği saklanır** (anonim
  kullanıcıya bağlı) — gizlilik politikası bunu söylüyor.
- *Health and fitness*, *Location*, *Contacts*, *Audio*, *Messages* →
  **işaretlenmez**.
- Konum toplanmıyor; AdMob'un kaba IP konumu "paylaşılan" sayılmıyorsa
  SDK'nın kendi beyan kılavuzunu (Google Mobile Ads Data safety) esas al.

### 8.2 Reklamlar

"Uygulamanız reklam içeriyor mu?" → **Evet**.

**Reklam kimliği (Advertising ID) beyanı:** "Uygulamanız reklam kimliği
kullanıyor mu?" → **Evet**, amaç **Reklamcılık veya pazarlama**. `AD_ID`
izni AdMob ile pakete giriyor; doğrulama:

```bash
# 1 (veya daha fazla) bekleniyor
unzip -p dist/bebiqa-1.0.2-vc7.aab base/manifest/AndroidManifest.xml | grep -c AD_ID
```

### 8.3 İçerik derecelendirmesi

Anketi doldur; uygulamada şiddet/cinsellik/kumar yok. Kategori: **Yardımcı
program / Ebeveynlik**.

### 8.4 Hedef kitle ve çocuklar

**"Çocuklara yönelik" DEĞİL** seç. Uygulamayı kullanan ebeveyn, çocuk değil.
Panelde de `child_directed` kapalı — ikisi tutarlı olmalı, aksi hâlde
kişiselleştirilmiş reklam politikası ihlali doğar.

### 8.6 Sağlık uygulaması beyanı — **ret sebebi burasıydı**

26 Kasım 2026'da uygulama **"Play Console Şartları Politikası: Play Console
Şartlarının İhlali"** ile reddedildi:

> Bazı uygulama türlerini yalnızca kuruluşlar dağıtabilir. Seçtiğiniz uygulama
> kategorisi veya uygulamanızda sunulduğunu beyan ettiğiniz belirli özellikler
> için uygulamanızı **kurumsal hesap** kullanarak göndermeniz gerekiyor.

Play Console Şartları §1.2: *"Health apps, such as Medical apps and Human
Subjects Research apps"* kurumsal (organization) hesap ister — finans, VPN ve
devlet uygulamaları gibi. Kurumsal hesap **D-U-N-S numarası** ister; bireysel
hesapla gönderilen bir "tıbbi" uygulama incelemeyi geçmez.

Tetikleyici iki yerde:

1. **Mağaza kategorisi** — "Sağlık ve Fitness" seçiliydi.
2. **App content > Health apps beyan formu** — formun iki bölümü var;
   *Medical* bölümünden bir kutu işaretlemek uygulamayı "Medical app" yapar:

| Form satırı | 1.0.0'daki karşılığı (1.0.1'de aşı, ilaç, gelişim yok) | Bölüm |
|---|---|---|
| Nutrition and Weight Management | emzirme, biberon, ek gıda, süt sağma | Health & fitness |
| Sleep Management | uyku takibi | Health & fitness |
| Activity and Fitness (*body composition and weight*) | gelişim: kilo/boy/baş çevresi | Health & fitness |
| **Disease Prevention and Public Health** (*vaccination tracking*) | **Aşı Takibi** | **Medical** |
| **Medication and Treatment Management** (*medication reminders*) | **İlaç Takibi** | **Medical** |
| **Healthcare Services and Management** (*scheduling medical appointments*) | aşı randevusu / doktor hatırlatıcısı | **Medical** |

Yani aşı ve ilaç modülleri açıkken **dürüst** beyan Medical'dı ve bireysel
hesapla yayınlanamazdı. İki yol vardı: (A) hesabı kurumsala çevirmek
(D-U-N-S, şirket evrakı) ya da (B) sağlık özelliklerini paketten çıkarmak.
**1.0.1'de (B) seçildi ve uygulandı** — hesap kişisel kalıyor. Kurumsal
hesap yolu artık **gerekmiyor**; adımları bu rehberden çıkarıldı (ileride
sağlık özelliği eklenmek istenirse yeniden açılır, ama bu bir ürün kararıdır).

(B) yalnızca panelden modül kapatmak değil: inceleme paketin içindeki
ekranlara bakar. Bu yüzden modüller katalogdan, `moduleScreens`'ten, API'den
ve veritabanından **gerçekten silindi** (§0, göç 030).

#### 1.0.1 — Health apps beyanı adım adım

1. **Politika ve programlar → Uygulama içeriği → Sağlık uygulamaları**
   (Health apps) formunu aç.
2. Tek seçenek: **"Uygulamam herhangi bir sağlık özelliği sunmuyor"**
   (*My app doesn't provide any health features*). Health & fitness ve
   Medical bölümlerinde **hiçbir kutu işaretlenmez** — beslenme ve uyku
   kayıtları burada "Nutrition / Sleep management" sayılmıyor mu diye
   tereddüt edersen: uygulama hedef, analiz, öneri ya da sağlık
   yorumu sunmuyor, yalnızca ebeveynin günlüğü. Bu konumlandırma mağaza
   metni ve kategoriyle tutarlı olmalı (§7).
3. Formu kaydet. Beyan **her uygulama için zorunlu**; boş bırakılırsa
   gönderim engellenir.
4. **Mağaza kategorisi: Ebeveynlik.** 1.0.0'da "Sağlık ve Fitness"
   seçiliydi — kontrol et, hâlâ öyleyse değiştir.
5. **Veri güvenliği** formunda "Health info" işaretli kalmadığını doğrula
   (§8.1).
6. Ret bildiriminin bulunduğu **Politika durumu** ekranından yeni sürümle
   (vc5) yeniden gönder. Açıklama kutusuna kısaca yaz: *"Sağlık özellikleri
   (aşı, ilaç, gelişim takibi) uygulamadan kaldırıldı; uygulama günlük bakım
   rutini ve aile planlama günlüğüdür. Sağlık uygulamaları beyanı ve
   kategori buna göre güncellendi."* (Bu metin yalnızca inceleme ekibine
   gider, mağazada görünmez.)

**Artık gerekmeyenler** (1.0.0'da sağlık özelliği olduğu için vardı):

- Tam açıklamadaki "tıbbi cihaz değildir… hekiminize danışın" cümlesi —
  **koyma** (§7).
- `MedicalDisclaimer.tsx` — kod tabanından silindi.

**Hâlâ geçerli:** gizlilik politikası hem Console'da hem uygulama içinde
ulaşılabilir (Ayarlar > Yasal).

---

### 8.5 İzin beyanları

- **SCHEDULE_EXACT_ALARM / USE_EXACT_ALARM:** Play ayrı bir form soruyor.
  Gerekçe: *"Uygulama, ebeveynin kurduğu beslenme, uyku, görev ve takip
  hatırlatıcılarını tam zamanında çalmak için kesin alarm kullanır;
  hatırlatıcı uygulamanın ana işlevidir."*
- **Fotoğraf erişimi:** `READ_MEDIA_IMAGES` vc4'ten beri pakette **yok**
  (sistem fotoğraf seçicisi kullanılıyor, §0); "Fotoğraf ve video izinleri"
  formunda "gerekli değil" görünmeli.
- **POST_NOTIFICATIONS:** beyan gerektirmez.

### 8.7 Hesap silme (Account deletion) — **1.0.1'de yeni, zorunlu**

Hesap oluşturan her uygulama için Play iki şey ister: uygulama içinden
silme yolu ve **uygulamayı kurmadan** ulaşılabilen bir web adresi.

1. **Politika ve programlar → Uygulama içeriği → Veri güvenliği** formunun
   "Veri silme" bölümünde:
   - Kullanıcılar hesap oluşturabiliyor mu? **Evet** (e-posta + şifre).
   - Hesap silme URL'i: **`https://www.bebiqa.app/hesap-silme`**
   - Hesabı silmeden veri silme talebi: **Evet** — Ayarlar > Veriler >
     "Verileri sıfırla" seçilen bebeğin kayıtlarını siler.
2. Adresin tarayıcıda (oturumsuz) açıldığını kontrol et: sayfa göç 033'ten
   gelir, uygulama içi adımları ve `info@bebiqa.app` üzerinden talep yolunu
   anlatır.
3. Uygulama içi yol: **Ayarlar > Veriler > "Hesabımı sil"** → açıklama →
   şifre → son onay. İnceleme ekibi test hesabıyla bunu deneyebilir;
   inceleme için verdiğin demo hesabı **silinirse** yenisini aç.

Ne silinir, ne kalır (beyan ve politika ile tutarlı — `TEKNIK_DOKUMAN.md`
§24): sahibi olunan bütün bebekler (paylaşılmış olsalar da) kayıtlarıyla,
başka bebeklerde kişinin girdiği kayıtlar, oturumlar, cihazlar; kalanlar
anonimleştirilmiş kullanıcı satırı, IP/cihaz bilgisi silinmiş onay
kayıtları, satın alma kayıtları ve tek bir denetim satırı.

---

## 9. Android — yükleme ve yayın

Play, 13 Kasım 2023'ten sonra açılmış **bireysel** geliştirici hesapları için
üretimden önce **kapalı test** şartı koyuyor: en az **12 test kullanıcısı**,
**kesintisiz 14 gün** katılımda kalmalı; ancak ondan sonra "üretime erişim"
başvurusu açılıyor. Kuruluş (organization) hesapları bu şarttan muaf.
Konsolunda "Kapalı test" parkuru adım listesiyle görünüyorsa hesabın bu
şarta tabidir.

Sıra: Dahili test (isteğe bağlı, hızlı tur) → **Kapalı test (zorunlu)** →
Üretime erişim başvurusu → Üretim.

Takvim: 14 gün test + erişim kararı için ~2 gün + ilk üretim incelemesi için
7 güne kadar. Yani bugün başlarsan üretim ~3 hafta sonra.

**Saati sıfırlayan şey:** kapalı test parkurunu *duraklatmak veya
durdurmak*. Sıfırlamayan: parkura yeni paket yüklemek, bir test
kullanıcısının ayrılması, sayının kısa süre düşmesi. Yani 14 gün boyunca
düzeltme sürümü yükleyebilirsin — yeter ki parkur açık kalsın.

### 9.1 "Yeni sürüm oluşturun" ekranı — alan alan

**Uygulama imzalama**

İlk yüklemede Play, uygulama imzalama anahtarını kendisinin üretmesini
önerir. **Kabul et.** Bizim `bebiqa-upload.keystore` dosyamız *yükleme*
anahtarıdır, dağıtım anahtarı değil; Play App Signing açıkken yükleme
anahtarını kaybedersen sıfırlatabilirsin, dağıtım anahtarını kaybetmek ise
uygulamayı kurtarılamaz hâle getirirdi. Parmak izi (§5 ile aynı olmalı):

```text
SHA-256: 37:2D:84:BD:14:14:C2:B1:C4:D5:B6:0E:55:FB:C8:F9:AC:74:A6:EC:1D:C2:E8:4E:F8:18:44:D8:CF:2F:35:7D
```

**Uygulama paketleri → Yükle**

Yüklenecek dosya (1.0.1, `versionCode` 5). Betik `dist/`'e kopyalamıyor;
derlemeden sonra elle kopyala (1.0.0'ın paketi `bebiqa-1.0.0-vc4.aab` idi,
onu **yükleme**):

```bash
cp android/app/build/outputs/bundle/release/app-release.aab dist/bebiqa-1.0.1-vc5.aab
```

```text
C:\bebektakip\dist\bebiqa-1.0.1-vc5.aab
```

Bu, Gradle çıktısının adı okunur hâle getirilmiş bir kopyasıdır; aslı
`android\app\build\outputs\bundle\release\app-release.aab`.
Kopyayı tutmamızın sebebi `expo prebuild --clean`'in `android/` dizinini silmesi —
yüklemeyi birkaç gün sonra yapacaksan aslı yerinde olmayabilir. `dist/`
`.gitignore`'dadır.

Komşu `...\outputs\apk\release\app-release.apk` **Play'e yüklenmez** —
o yalnızca cihazda deneme içindir (§6).

Elindeki paketten emin değilsen saniyeler süren şu kontrolü çalıştır; yanlış
API adresi veya debug imzası burada yakalanır (§6):

```bash
bash scripts/build-release.sh --verify-only
```

**Kitaplıktan ekle**: aynı `versionCode`'u ikinci kez yükleyemezsin. Paketi
daha önce dahili teste yüklediysen bu düğmeden seç; "Yükle" o durumda
*"bu sürüm kodu zaten kullanılıyor"* hatası verir. Hiçbir parkura
yüklemediysen bu liste boştur.

**Sürüm bilgileri → Sürüm adı** (zorunlu, en fazla 50 karakter)

```
1.0.1 (5)
```

Yalnızca Play Console'da görünür, kullanıcıya gösterilmez. Play paketten bir
ad önerir; üzerine bunu yaz. Kalıbı sonraki sürümlerde koru: `1.0.1 (5)`,
`1.1.0 (6)`… — parantez içi `versionCode`, önü `version`.

**Sürüm bilgileri → Sürüm notları**

1.0.1 metni §7.4'te. **`dist\surum-notlari.txt` 1.0.0'dan kalma ve
kaldırılan özellikleri sayıyor** — o dosyayı ya §7.4'teki metinle
değiştir ya da doğrudan §7.4'ten kopyala.

Kutudaki örnek metni sil ve metnin tamamını **dil etiketleriyle birlikte**
yapıştır; etiketler kalmazsa Play "0 dil için sürüm notları sağlandı" demeye
devam eder. Dil başına sınır 500 karakter. Başka dil eklemeyeceksen tek
`tr-TR` bloğu yeterli.

**Alt taraftaki düğmeler**

"Kaydet" → "Sonraki" (**2. Önizle ve onayla**) → **"Sürümü incelenmek üzere
Google'a gönder"**. Kapalı testte bu gönderim bir incelemeden geçer; paket
testçilere ulaşana kadar birkaç saat ile bir gün geçebilir.

Gönderimden sonra **Test → Kapalı test → Test kullanıcıları** sekmesindeki
katılım (opt-in) bağlantısını 12 kişiye yolla. Kişilerin bağlantıdan
katılıp uygulamayı **kurması** gerekir; yalnızca listede e-posta olması
sayılmaz ve 14 günlük sayaç katılımla başlar.

## 10. Android — yayın sonrası kontrol listesi

- [ ] Mağazadan kurduğun sürümde **giriş** ve **bir kayıt** çalışıyor mu?
- [ ] Ayarlar ekranındaki API adresi `https://www.bebiqa.app` mu?
- [ ] Reklamlar **gerçek** mi (test rozeti yok)? Rozet varsa panelde test
      kimlikleri hâlâ açıktır.
- [ ] Alt banner görünüyor ve ekranın altını daraltıyor mu?
- [ ] `https://www.bebiqa.app/app-ads.txt` 200 dönüyor mu? AdMob
      konsolunda "app-ads.txt bulundu" görünene kadar birkaç gün geçebilir.
- [ ] AdMob konsolunda gösterim sayacı artıyor mu?
- [ ] Bildirimler çalışıyor mu (hatırlatıcı kur, 2 dakika sonrasına)?

**1.0.1'e özel:**

- [ ] 1.0.0 kurulu bir cihazı güncelle: açılışta **yeniden onay penceresi**
      (KVKK aydınlatma + açık rıza, sürüm 3) çıkıyor mu, onaylayınca bir
      daha çıkmıyor mu? Yeni kurulumda kayıt ekranında iki onay kutusu var mı?
- [ ] Onay penceresindeki ve Ayarlar > Yasal'daki bağlantılar yeni
      metinleri açıyor mu (aşı/ilaç/sağlık verisi geçmiyor)?
- [ ] **Takip Sistemi:** ana ekranda Hızlı İşlemler ile Günlük Akış
      arasında bölüm var; + ile bir sistem kur (ör. "Kreş hazırlığı"),
      2 dakika sonrasına saatli bir öğe ekle → bildirim **"Takip
      hatırlatmaları"** kanalından geliyor; öğeyi "Yapıldı" işaretle; kareye
      basılı tut → Aç / Düzenle / Sil çalışıyor. İkinci bir aile üyesi aynı
      sistemi görüyor.
- [ ] İkon seçicide "aşı", "ilaç", "syringe", "pill", "hospital" aranınca
      sonuç **yok**.
- [ ] **Hesap silme:** atılabilir bir test hesabıyla Ayarlar > Veriler >
      "Hesabımı sil" → yanlış şifre "Şifre hatalı" diyor, doğru şifre giriş
      ekranına "Hesabın silindi." ile atıyor; aynı e-postayla yeniden kayıt
      olunabiliyor; paylaşılmış bebeğin diğer üyesine e-posta geldi.
- [ ] `https://www.bebiqa.app/hesap-silme` oturumsuz tarayıcıda açılıyor.
- [ ] 1.0.0'dan güncellenen cihazda Android **Ayarlar > Uygulamalar >
      Bebiqa > Bildirimler** listesinde "Aşı hatırlatmaları" (`vaccines_v2`)
      kanalı **yok**; eski aşı bildirimi gelmiyor.
- [ ] Uygulamanın hiçbir ekranında aşı/ilaç/gelişim girişi yok; bebek
      profilinde yalnızca ad, soyad, cinsiyet, doğum tarihi/saati, fotoğraf, not.
- [ ] Play Console → Politika durumu: ret kaydı kapandı, Health apps beyanı
      "sağlık özelliği yok", Veri güvenliği "Health info" içermiyor.

---

## 11. Android — sık yapılan hatalar

| Hata | Sonuç |
|------|-------|
| `./gradlew bundleRelease`'i betik yerine elle çağırmak | Paket `.env.local`'deki yerel adresi gömer, uygulama canlıda hiç çalışmaz (§6) |
| Keystore özellikleri tanımsızken derleme | Paket debug anahtarıyla imzalanır, Play reddeder (§5) |
| `versionCode` artırmayı unutmak | Play aynı numarayı ikinci kez kabul etmez (§3) |
| Silinen/yayınlanmayan bir sürümün `versionCode`'unu geri kullanmak | *"N sürüm kodu daha önce kullanıldı"*; numara kalıcı olarak harcanmıştır, artırıp yeniden derle (§3) |
| Göçleri (030 → 033) sunucuda çalıştırmamak ya da paketi göçlerden önce yayınlamak | Takip Sistemi ve hesap silme 404 alır, yasal sayfalar eski kalır (§1.1) |
| Göçten önce yedek almamak | 030 tablo düşürüyor; geri dönüş yok (§1.1) |
| Eski ekran görüntülerini ya da `distsurum-notlari.txt`yi olduğu gibi kullanmak | Mağazada kaldırılan sağlık özellikleri görünür, yeniden ret (§7) |
| Test kimliklerini kapatmamak | Reklam var, **gelir yok** |
| Kendi reklamına tıklamak | AdMob hesabı kalıcı kapatılır |
| Gizlilik politikası URL'i boş | Play ve AdMob reddeder |
| `child_directed` ile kişiselleştirilmiş reklamı birlikte açmak | Families politikası ihlali (panel zaten engelliyor) |
| Keystore'u yedeklememek | Uygulamayı bir daha güncelleyememe (destek süreci günler sürer) |
| `android/` içinde elle düzenleme | İlk `expo prebuild`'de kaybolur; düzeltme `plugins/` altına girmeli |

---


## 12. iOS — EAS Build ile derleme ve App Store yayını

Mac yok, Xcode yok: iOS paketi (`.ipa`) **Expo bulutunda** (EAS Build,
`mcsajans` organizasyonu) derlenir, App Store Connect'e **EAS Submit** ile
gönderilir. Bu makinede yalnızca komut çalıştırılır.

> Windows'ta `npx expo prebuild --platform ios` **çalışmaz** ("Skipping
> generating the iOS native project files") — beklenen durum. `ios/`
> dizinini EAS sunucusu kendi macOS makinesinde üretir; yerelde `ios/`
> oluşturma, elle düzenleme (CNG, `AGENTS.md`).

Kod tarafında senden beklenen bir şey yok; §12.2'deki iki karar ve §12.3'ten
itibaren hesap/konsol işleri kalıyor.

### 12.1 Hazır olanlar (kod tarafı, 27 Aralık 2026)

| Konu | Nerede | Durum |
|---|---|---|
| Bundle Identifier `com.bebiqa.app` (Android paket adıyla aynı) | `app.json` → `ios.bundleIdentifier` | ✅ |
| `owner: "mcsajans"` — proje kurumsal Expo hesabına bağlanır | `app.json` → `expo.owner` | ✅ |
| `supportsTablet: false` — iPad ekran görüntüsü zorunluluğu yok (§12.2) | `app.json` → `ios` | ✅ |
| Şifreleme beyanı (`ITSAppUsesNonExemptEncryption: false`) — her yüklemede "Export Compliance" sorusu çıkmaz | `ios.infoPlist` | ✅ |
| **AdMob iOS** — yeni hesabın iOS App ID'si (`~5885124677`), SKAdNetwork listesi, ATT metni (`NSUserTrackingUsageDescription`) | `app.json` | ✅ (§13) |
| **iOS reklam kapısı** — panelde iOS birimi yoksa iOS'ta reklam başlamaz | `useAdSettingsStore.ts` → `platformHasUnits()` | ✅ |
| **Reklamları Kaldır iOS'ta gizli** — hesap panelindeki satır ve hesap silmedeki Google Play notu iOS'ta çizilmez | `purchases/types.ts` → `REMOVE_ADS_AVAILABLE` | ✅ (yeni) |
| Kamera izni metni (Türkçe) — bebek profil fotoğrafı çekme (`BabyForm.tsx` kamerayı açıyor; metin yoksa iOS uygulamayı **çökertir**) | `expo-image-picker` → `cameraPermission` | ✅ (yeni) |
| Fotoğraf izni metni (Türkçe) | `expo-image-picker` → `photosPermission` | ✅ |
| Mikrofon açıklaması (Türkçe) — uygulama ses **kaydetmez**, izni hiç istemez; ama ses kütüphaneleri kayıt API'sine bağlı olduğu için Apple'ın ikili taraması metni arar, yoksa yüklemeyi `ITMS-90683` ile reddeder | `expo-audio` + `expo-image-picker` → `microphonePermission` | ✅ (yeni) |
| Takvim (iOS 17+ yalnızca yazma) izni metni | `expo-calendar` | ✅ |
| Arka planda ninni çalma — `UIBackgroundModes: ["audio"]` (`useMusicStore.ts` → `shouldPlayInBackground: true`) | `expo-audio` → `enableBackgroundPlayback` | ✅ (yeni, açıkça) |
| `remote-notification` arka plan modu **yok** — uzak (push) bildirim kullanılmıyor (`enableRemoteNotifications: false`); gereksiz mod inceleme sorusu doğurur | `expo-notifications` | ✅ |
| **iOS bildirim sesleri `.wav`** — iOS bildirimleri `.mp3` çalmaz (yalnızca wav/aiff/caf); verilirse varsayılan sese düşer. `assets/notification/ios/bildirimN.wav` (22,05 kHz mono PCM, toplam ~0,8 MB) yalnızca iOS paketine eklenir; `soundCatalog.ts` → `osSoundFile()` iOS'ta `.wav`, Android'de `.mp3` adını verir | `plugins/withIosNotificationSounds.js` | ✅ (yeni) |
| Apple gizlilik bildirimi (`PrivacyInfo.xcprivacy`) — React Native'in kullandığı "gerekçe isteyen" API'ler: UserDefaults `CA92.1`, dosya zaman damgası `C617.1`, sistem açılış süresi `35F9.1` (SDK'ların kendi bildirimleri ayrıca birleşir) | `app.json` → `ios.privacyManifests` | ✅ (yeni) |
| `eas.json` → `production.ios.resourceClass: "medium"` (eski rehberdeki `m-medium` artık belgelerde yok) | `eas.json` | ✅ |
| Üretim API adresi `https://www.bebiqa.app` — `eas.json` → `build.production.env`. `.env.local` `.gitignore`'da olduğu için EAS'e **yüklenmez**, yerel adres pakete sızamaz | `eas.json` | ✅ |
| Android'e özel eklentiler (`withCmakeObjectPathMax`, `withReleaseSigning`) yalnızca `build.gradle`'a dokunur; iOS derlemesini etkilemez | `plugins/` | ✅ |
| `npx tsc --noEmit`, `npx expo lint`, `npm test` | — | ✅ |

**Henüz bulutta denenmedi:** iOS projesi Windows'ta üretilemediği için
`withIosNotificationSounds` eklentisinin ve gizlilik bildiriminin gerçek
doğrulaması **ilk EAS derlemesidir**. Derleme günlüğünde "Prebuild" adımı
hatasız geçmeli; TestFlight sürümünde §12.11'deki ses kontrolünü yap.

### 12.2 Kararlar

1. **AdMob:** yeni hesaptaki (`pub-5141136687577171`) iOS uygulaması
   kullanılır (`~5885124677`); eski hesabın iOS App ID'si
   (`pub-5725…~8460849374`) **kullanılmaz**. ATT penceresi gösterilir.
2. **iPad desteği:** `supportsTablet: false` seçildi. iPad'de uygulama
   iPhone boyutunda (ölçekli) açılır ve App Store **iPad ekran görüntüsü
   istemez**. İleride `true` yapılabilir; ama bir kez iPad destekli
   yayınlanan uygulamadan iPad desteği **geri alınamaz** — o yüzden
   başlangıç için güvenli taraf `false`.

### 12.3 Hesaplar ve ön koşullar

| Gereken | Not |
|---|---|
| **Apple Developer Program** üyeliği (yıllık 99 USD) | [developer.apple.com/programs](https://developer.apple.com/programs). Bireysel ya da kuruluş; satıcı adı App Store'da görünür. Kuruluş hesabı D-U-N-S ister. Bebiqa'nın konumu (günlük + aile planlama, tıbbi özellik yok) bireysel hesapla uyumlu |
| Apple ID'de **iki adımlı doğrulama** açık | EAS ilk derlemede Apple ID + 2FA kodu ister |
| **Expo hesabı** ve `mcsajans` organizasyonunda yetki | [expo.dev/accounts/mcsajans](https://expo.dev/accounts/mcsajans) |
| Node.js | Kurulu. `eas-cli`'yi global kurmaya gerek yok, `npx eas-cli@latest` kullanılır (`AGENTS.md`) |
| iOS **test cihazı** (iPhone) | TestFlight ile son deneme için |

### 12.4 EAS'e giriş ve projeyi bağlama — **bir kez**

Bu adımlar etkileşimli (şifre/2FA sorar); terminalde kendin çalıştır. Claude
Code içinden çalıştıracaksan komutun başına `!` koy.

```bash
cd /c/bebektakip
npx eas-cli@latest login          # Expo kullanıcı adı / şifre
npx eas-cli@latest whoami         # mcsajans organizasyonu listede olmalı
npx eas-cli@latest init           # projeyi oluşturur / bağlar
```

`init` sorduğunda hesap olarak **`mcsajans`**'ı seç, proje oluşturmaya
**`y`** de. Sonuç: `app.json` → `expo.extra.eas.projectId` alanı eklenir
(`owner` zaten `mcsajans`). Bu değişikliği **commit et** — `projectId`
olmadan sonraki her komut projeyi yeniden sorar.

```bash
git add app.json
git commit -m "EAS projectId (mcsajans)"
```

Expo panelinde `https://expo.dev/accounts/mcsajans/projects/bebiqa`
görünmeli.

> **Yapıldı (27 Aralık 2026):** `projectId` =
> `6654a1b0-f281-46b9-bc2d-fd034f5faec0` (`app.json` → `extra.eas`), commit
> edilmeli.

### 12.5 App Store Connect'te uygulama kaydı

1. [appstoreconnect.apple.com](https://appstoreconnect.apple.com) →
   **Uygulamalar → + → Yeni Uygulama**:

   | Alan | Değer |
   |---|---|
   | Platform | iOS |
   | Ad | `Bebiqa: Bebek Bakım Günlüğü` (27/30) — ad App Store genelinde benzersiz olmalı; doluysa `Bebiqa - Bebek Bakım Günlüğü` dene |
   | Birincil dil | Türkçe |
   | Paket kimliği (Bundle ID) | `com.bebiqa.app` — listede yoksa önce [Identifiers](https://developer.apple.com/account/resources/identifiers/list) sayfasından kaydet ya da ilk `eas build`'in kaydetmesine izin ver (§12.6), sonra buraya dön |
   | SKU | `bebiqa-ios` (yalnızca senin için iç kod) |
   | Kullanıcı erişimi | Tam erişim |

2. Oluşunca **Uygulama Bilgileri → Apple Kimliği** (10 haneli sayı,
   `ascAppId`) değerini not et. İstersen `eas.json`'a yaz; `eas submit`
   her seferinde sormaz:

   ```json
   "submit": {
     "production": {
       "ios": { "ascAppId": "1234567890" }
     }
   }
   ```

3. **Uygulama Bilgileri → Kategori:** birincil **Yaşam Tarzı**
   (Lifestyle), ikincil **Verimlilik** (Productivity). **Tıp (Medical)** ve
   **Sağlık ve Fitness** seçme — Play'deki "Ebeveynlik" kararıyla aynı
   gerekçe (§8.6). **Çocuklar (Kids)** kategorisini de seçme: uygulamayı
   ebeveyn kullanır; Kids kategorisi üçüncü taraf reklamı ve izlemeyi
   fiilen yasaklar.
4. **İçerik hakları:** üçüncü taraf içerik sorusu → ninni/beyaz gürültü
   dosyalarının lisansına göre cevapla.
5. **Yaş derecelendirmesi** anketi: şiddet, cinsellik, kumar, kontrolsüz
   web erişimi yok → **4+**. Tıbbi/tedavi bilgisi sorusuna **Hayır**.

### 12.6 İlk iOS derlemesi

Önce yerel kontroller (hepsi temiz olmalı):

```bash
npx tsc --noEmit
npx expo lint
npm test
npx expo-doctor
```

Sonra bulut derlemesi:

```bash
npx eas-cli@latest build --platform ios --profile production
```

İlk çalıştırmada sorular (hepsinde EAS'in yönetmesine izin ver):

| Soru | Cevap |
|---|---|
| Apple hesabına giriş yapılsın mı? | **Yes** → Apple ID, şifre, 2FA kodu |
| Takım (Team) | Developer Program üyeliğinin takımı |
| Bundle ID kaydedilsin mi? (yoksa) | **Yes** |
| Distribution Certificate oluşturulsun mu? | **Yes** — EAS üretir ve saklar |
| Provisioning Profile oluşturulsun mu? | **Yes** |
| Push Notifications anahtarı kurulsun mu? | **No** — uzak bildirim yok, yalnızca yerel bildirim |

Sertifika ve profil Expo sunucusunda saklanır; sonraki derlemeler soru
sormaz. Görmek/yenilemek için: `npx eas-cli@latest credentials -p ios`.
Distribution Certificate bir yıl geçerlidir; süresi dolunca EAS yenilemeyi
önerir (yayındaki uygulamayı etkilemez).

Neler olur:

- `buildNumber` EAS tarafından **artırılır** ve yerel `app.json`'a yazılır
  (`appVersionSource: "local"` + `autoIncrement`). Derleme bitince
  `git diff app.json` → `buildNumber` değişikliğini commit et.
- Kuyruk + derleme genelde 15–30 dk (ücretsiz planda kuyruk daha uzun).
  Durum: terminaldeki bağlantı ya da Expo panelinde **Builds**.
- Derleme günlüğünde kontrol et:
  - **Prebuild** adımı hatasız (`withIosNotificationSounds` burada çalışır,
    `bildirimN.wav` dosyaları kopyalanır),
  - ortam değişkenlerinde `EXPO_PUBLIC_API_URL=https://www.bebiqa.app`,
  - `env: load .env.local` satırı **olmamalı** (dosya yüklenmiyor).

**API adresi tuzağı iOS'ta yok, ama sebebini bil:** Android'de yerel derleme
`.env.local`'i okuduğu için betik gerekiyordu (§6). EAS bulutta yalnızca
depoya giren dosyaları görür; adres `eas.json` → `build.production.env`'den
gelir. `eas.json`'daki bu satırı silme.

#### İsteğe bağlı: simülatör / iç dağıtım derlemesi

| Profil | Ne için |
|---|---|
| `preview-simulator` | `.app` — Mac'teki iOS Simülatörü için; Windows'ta işe yaramaz |
| `preview` (`distribution: internal`) | Ad-hoc `.ipa`; cihazın UDID'si önceden kayıtlı olmalı (`npx eas-cli@latest device:create`) |

Pratikte en kolay deneme yolu doğrudan **TestFlight** (§12.7–12.8): cihaz
kaydı gerektirmez.

### 12.7 App Store Connect'e gönderim (EAS Submit)

```bash
npx eas-cli@latest submit --platform ios --profile production --latest
```

- `--latest`: Expo'daki son iOS derlemesini seçer.
- İlk gönderimde EAS bir **App Store Connect API anahtarı** oluşturmayı
  önerir → **Yes** (Apple ID ile bir kez giriş). Anahtar Expo'da saklanır;
  sonraki gönderimler 2FA istemez.
- `ascAppId` `eas.json`'da yoksa uygulamayı listeden seçtirir.

Tek komutla derle + gönder (sonraki sürümler için):

```bash
npx eas-cli@latest build --platform ios --profile production --auto-submit
```

Gönderimden sonra App Store Connect → **TestFlight** sekmesinde derleme
önce "İşleniyor" (5–30 dk) görünür, sonra kullanılabilir olur. Apple
e-postayla "ITMS-…" uyarısı gönderirse §12.12'ye bak.

### 12.8 TestFlight

| | Dahili test | Harici test |
|---|---|---|
| Kimler | App Store Connect kullanıcıları (en fazla 100) | E-posta ya da herkese açık bağlantı (en fazla 10.000) |
| İnceleme | **Yok** — işlenince hemen kurulur | İlk sürümde **Beta App Review** (genelde < 1 gün) |
| Süre | Derleme 90 gün geçerli | Aynı |

1. TestFlight → **Dahili Test** → grup oluştur → kendini ekle.
2. iPhone'a **TestFlight** uygulamasını kur, davetteki bağlantıdan Bebiqa'yı
   kur.
3. §12.11'deki kontrol listesini **canlı sunucuyla** yürüt.

Play'deki "12 test kullanıcısı / 14 gün" şartının App Store'da karşılığı
**yok** — TestFlight isteğe bağlıdır, doğrudan incelemeye gönderilebilir.

### 12.9 App Store kaydı (mağaza sayfası)

App Store Connect → uygulama → **iOS Uygulaması 1.0.2 → Sürüm hazırlama**.

#### Metinler (Türkçe, yapıştırmaya hazır)

**Ad** (30) — `Bebiqa: Bebek Bakım Günlüğü` (27)

**Alt başlık** (30) — 29 karakter

```text
Beslenme, uyku ve bez günlüğü
```

**Promosyon metni** (170; sürüm gerektirmeden değiştirilebilir) — 129 karakter

```text
Emzirme, biberon, uyku ve bez kayıtlarını tek dokunuşla tut; tüm aileyle aynı günlüğü paylaş, kim neyi ne zaman yaptı anında gör.
```

**Açıklama** (4000) — Play'deki tam açıklamanın **aynısı**, §7.1. Aynı
yasaklı kelime listesi geçerli (aşı, ilaç, sağlık, doktor, tıbbi, gelişim
takibi, büyüme…).

**Anahtar kelimeler** (100, virgülle, boşluksuz) — 96 karakter; sağlık
çağrışımlı kelime **koyma**:

```text
emzirme,biberon,uyku,bez,bebek,günlük,ninni,mama,anne,baba,aile,rutin,sayaç,yenidoğan,planlayıcı
```

**Bu sürümdeki yenilikler** — ilk sürümde istenmez; sonraki sürümlerde Play
sürüm notlarıyla aynı içerik (dil etiketi **olmadan**).

| Alan | Değer |
|---|---|
| Destek URL'si | `https://www.bebiqa.app` (iletişim bilgisi görünür olmalı) |
| Pazarlama URL'si | `https://www.bebiqa.app` |
| Gizlilik politikası URL'si | `https://www.bebiqa.app/gizlilik-politikasi` |
| Telif hakkı | `2026 MCS AJANS` |
| Sürüm | `1.0.2` (`app.json` → `version` ile aynı olmalı) |

#### Ekran görüntüleri

| Boyut | Zorunlu mu | Piksel (dikey) |
|---|---|---|
| **iPhone 6,9"** | **Evet** (en az 1, en fazla 10; 3–6 önerilir) | 1320×2868 ya da 1290×2796 |
| iPhone 6,5" | Hayır — verilmezse 6,9" ölçeklenir | 1284×2778 / 1242×2688 |
| iPad | **Hayır** (`supportsTablet: false`) | — |

İçerik ve sıra Play ile aynı (§7.2): ana ekran, emzirme sayacı, uyku,
ninni, aile görevleri, Takip Sistemi. "Gösterilmeyecekler" listesi aynen
geçerli. Mac olmadığı için görüntüleri **TestFlight sürümünden, gerçek
iPhone'da** çek; 6,9" cihaz yoksa daha küçük iPhone'un görüntüsünü
1290×2796 tuvale yerleştir (çerçeve/başlık eklenebilir, uygulamada olmayan
özellik gösterilemez). Önizleme videosu isteğe bağlı.

#### Uygulama İnceleme Bilgileri (**zorunlu** — giriş ekranı var)

| Alan | Değer |
|---|---|
| Oturum açma gerekli | **Evet** |
| Kullanıcı adı / şifre | Canlı sunucuda açılmış, örnek verili **demo hesabı** (Play için açtığınla aynı olabilir). İnceleme ekibi hesap silmeyi deneyebilir — silinirse yenisini aç |
| İletişim | Ad, telefon, `info@bebiqa.app` |
| Notlar | Aşağıdaki metin |

```text
Bebiqa bir bebek bakım günlüğü ve aile planlama uygulamasıdır; sağlık, tıbbi veya teşhis özelliği yoktur. Demo hesapta örnek bir bebek ve kayıtlar bulunur.
- Arka plan ses modu (audio): Ninni & Müzik ekranında başlatılan ninni/beyaz gürültü, ekran kilitliyken ve uygulama arka plandayken çalmaya devam eder.
- Bildirimler yalnızca yereldir (kullanıcının kurduğu hatırlatıcılar); uzak bildirim kullanılmaz.
- Uygulama Google AdMob ile reklam gösterir. Kişiselleştirilmiş reklam için App Tracking Transparency izni, ilk reklam gösterilmeden önce sorulur; izin verilmezse reklamlar kişiselleştirilmeden gösterilir ve uygulama aynı şekilde çalışır. Uygulama içi satın alma yoktur.
- Hesap silme: Ayarlar > Veriler > "Hesabımı sil".
- Mikrofon kullanılmaz; açıklama metni ses kütüphanesinin sistem beyanı içindir.
```

### 12.10 Gizlilik — App Privacy etiketi ve beyanlar

App Store Connect → **Uygulama Gizliliği**. Gizlilik politikası URL'sini gir,
sonra veri toplama anketi. Play Veri güvenliği (§8.1) ile **tutarlı**
olmalı:

| Apple veri türü | Ne | Amaç | Kullanıcıya bağlı | İzleme |
|---|---|---|---|---|
| İletişim Bilgileri → **Ad**, **E-posta adresi**, **Telefon numarası** (isteğe bağlı) | Hesap | Uygulama İşlevselliği | Evet | Hayır |
| Kullanıcı İçeriği → **Fotoğraflar veya Videolar** | Bebek/profil fotoğrafı | Uygulama İşlevselliği | Evet | Hayır |
| Kullanıcı İçeriği → **Diğer Kullanıcı İçeriği** | Beslenme, uyku, bez, görev, hatırlatıcı, Takip Sistemi kayıtları; bebeğin adı, doğum tarihi | Uygulama İşlevselliği | Evet | Hayır |
| Tanımlayıcılar → **Kullanıcı Kimliği** | Hesap kimliği | Uygulama İşlevselliği | Evet | Hayır |
| Tanımlayıcılar → **Cihaz Kimliği** | IDFA (yalnızca ATT izni verilirse, AdMob) | Üçüncü Taraf Reklamcılık | Hayır | **Evet** |
| Kullanım Verileri → **Ürün Etkileşimi**, **Reklam Verileri** | AdMob gösterim/tıklama | Üçüncü Taraf Reklamcılık, Analiz | Hayır | **Evet** |
| Tanılama → **Kilitlenme Verileri**, **Performans Verileri** | AdMob SDK tanılama | Analiz | Hayır | Hayır |

- **Sağlık ve Fitness**, **Konum**, **Kişiler**, **Hassas Bilgiler**,
  **Finansal Bilgi** → işaretlenmez. (Reklamsızlık iOS'ta satılmıyor —
  §12.12; satış açılırsa "Satın Alımlar" eklenir.)
- "Bu uygulama izleme için veri kullanıyor mu?" → **Evet** (AdMob, ATT
  izniyle). Satırları Google Mobile Ads SDK'nın güncel beyan kılavuzuyla
  karşılaştır.

**Hesap silme (Guideline 5.1.1(v)):** uygulama içinde Ayarlar > Veriler >
"Hesabımı sil" — ✅. `https://www.bebiqa.app/hesap-silme` destek
sayfasından da bağlanabilir.

**Şifreleme (Export Compliance):** `ITSAppUsesNonExemptEncryption: false`
sayesinde soru otomatik cevaplanır (yalnızca HTTPS/standart şifreleme).

### 12.11 TestFlight kontrol listesi (incelemeye göndermeden önce)

- [ ] Giriş, bebek ekleme, bir kayıt **canlı sunucuyla** çalışıyor
      (Ayarlar'daki API adresi `https://www.bebiqa.app`).
- [ ] **ATT penceresi** ilk reklamdan önce bir kez çıkıyor, metin §13'teki
      gibi; "İzin Verme" sonrası da reklam geliyor (kişiselleştirilmemiş).
- [ ] Kayıttan sonra geçiş reklamı ve alt banner geliyor (panelde test
      kimlikleri açıkken "Test Ad" rozetli).
- [ ] Bebek profilinde **"Fotoğraf çek"** kamerayı açıyor (izin metni
      Türkçe); "Galeriden seç" çalışıyor.
- [ ] **Bildirim sesleri:** hatırlatıcıyı 2 dk sonrasına kur, uygulamayı
      kapat, telefon sessizde **değilken** bekle → bildirim **özel sesle**
      (`bildirim2`) geliyor, iOS'un varsayılan sesiyle değil. Görev ve
      Takip Sistemi bildirimlerinde de dene. Varsayılan ses geliyorsa
      `.wav`'lar pakete girmemiştir: EAS günlüğünde Prebuild adımına bak.
- [ ] Uygulama açıkken sayaç/uyarı sesleri (`expo-audio`, `.mp3`) çalıyor.
- [ ] **Ninni:** çalarken ekranı kilitle / ana ekrana dön → ses kesilmiyor.
- [ ] Takvime yazma izni (iOS 17+ "yalnızca ekle") metniyle soruluyor.
- [ ] Yeniden onay penceresi (KVKK + açık rıza sürüm 3) ve Ayarlar > Yasal
      bağlantıları açılıyor.
- [ ] Hesap silme baştan sona çalışıyor (atılabilir hesapla).
- [ ] Hiçbir ekranda aşı/ilaç/gelişim yok; ikon seçicide "syringe",
      "pill", "hospital" aramasında sonuç yok.
- [ ] Hesap panelinde "Reklamları Kaldır" satırı **yok**; hesap silme
      penceresinde Google Play geçmiyor (§13).

### 12.12 İncelemeye gönderme ve ret riskleri

Sürüm sayfasında **Derleme** bölümünden TestFlight'taki derlemeyi seç →
**İncelemeye Ekle → İncelemeye Gönder**. Yayın seçeneği: "Bu sürümü elle
yayınla" önerilir (onaydan sonra düğmeyle yayınlarsın). İnceleme genelde
24–48 saat.

| Risk (App Review Guideline) | Durum / ne yapılmalı |
|---|---|
| **2.1** Demo hesabı yok ya da çalışmıyor | En sık ret. §12.9 inceleme bilgilerini doldur, gönderim günü hesabı dene |
| **3.1.1 / 2.3.10** IAP dışı satın alma teklifi, başka mağazaya yönlendirme | ✅ iOS'ta "Reklamları Kaldır" satırı ve Google Play notları **kodda kapalı** (`REMOVE_ADS_AVAILABLE`); `page_enabled` açılsa da iOS'ta görünmez. StoreKit akışı yazılınca açılır (§13) |
| **5.1.1(v)** Hesap silme | ✅ uygulama içinde var |
| **5.1.2** İzleme beyanı / ATT tutarsızlığı | App Privacy "izleme: **Evet**" + ATT penceresi gösteriliyor. İnceleme sırasında iOS birimleri canlı panelde **dolu** olmalı; boşsa ATT hiç çıkmaz ve "izleme: Evet" beyanıyla çelişir |
| **2.5.4** Arka plan modunun gerekçesiz kullanımı | ✅ yalnızca `audio` (ninni); inceleme notunda açıklandı |
| **1.4.1 / 5.1.3** Sağlık/tıbbi iddia | Metinlerde, görsellerde ve Takip Sistemi örneklerinde sağlık çağrışımı **yok** (§7.1, §7.2) |
| **4.0** iPad'de bozuk görünüm | `supportsTablet: false` → iPad'de iPhone düzeni; varsa bir iPad'de açılışı dene |
| **ITMS-90683** (yükleme e-postası) eksik izin metni | Kamera, fotoğraf, mikrofon, takvim, ATT metinleri tanımlı. Yeni bir kütüphane başka izin anahtarı isterse metni o kütüphanenin config eklentisiyle `app.json`'a ekle |
| **ITMS-91053 / 91061** gizlilik bildirimi eksik | `ios.privacyManifests` tanımlı; e-postada adı geçen API kategorisini aynı alana ekle, yeniden derle |

Reddedilirse: App Store Connect → **Uygulama İnceleme** mesajını oku;
yalnızca metadata ise yeniden derlemeden düzeltip "Yeniden gönder", kod
gerekiyorsa yeni derleme (`buildNumber` EAS'te otomatik artar).

### 12.13 Sonraki iOS sürümleri

1. `app.json` → `version`'ı artır (Android ile aynı, ör. `1.0.3`).
2. `npx eas-cli@latest build -p ios --profile production --auto-submit`
3. `buildNumber` artışını commit et.
4. App Store Connect'te **+ Sürüm** → derlemeyi seç → "Bu sürümdeki
   yenilikler" → incelemeye gönder.

Projede `expo-updates` (EAS Update / OTA) **yok**; her değişiklik yeni
derleme + inceleme gerektirir.

### 12.14 iOS — sık yapılan hatalar

| Hata | Sonuç |
|---|---|
| `ios/` dizinini elle oluşturmak/düzenlemek | EAS her derlemede yeniden üretir, değişiklik kaybolur; native ayar `app.json` ya da `plugins/` |
| `eas init` sonrası `projectId`'yi commit etmemek | Sonraki derlemeler projeyi yeniden sorar / yanlış hesaba bağlanabilir |
| `buildNumber` değişikliğini commit etmemek | Sonraki derleme aynı numarayı üretir; App Store Connect yüklemeyi reddeder |
| Bildirim seslerini yalnızca `.mp3` vermek | iOS bildirimi varsayılan sesle çalar (§12.1) |
| Yeni ses eklerken `.wav`'ı unutmak | iOS'ta özel ses yok — `.wav`'ı da üret (`ffmpeg -i x.mp3 -ac 1 -ar 22050 -c:a pcm_s16le ios/x.wav`) ve `withIosNotificationSounds.js` listesine ekle |
| Panelde iOS reklam birimine Android kimliği yazmak | "No fill", gelir yok (§1.4) |
| Push Notifications anahtarı / `remote-notification` açmak | Kullanılmayan yetenek, inceleme sorusu |
| Kids ya da Medical kategorisi seçmek | Reklam/izleme yasağı ya da sağlık uygulaması incelemesi (§12.5) |
| `page_enabled`'ı iOS yayındayken açmak | IAP'siz satın alma teklifi → 3.1.1 reddi (§12.12) |
| Apple Developer üyeliğini yenilememek | Uygulama mağazadan kalkar |

---

## 13. Güncel durum (27 Aralık 2026) — reklam iki platformda açık

Kısa bir süre ilk sürümü reklamsız çıkarmak için AdMob/ATT paketleri
kaldırılmıştı; aynı gün iki platformun AdMob uygulaması ve birimleri yeni
hesapta (`pub-5141136687577171`) hazırlandı ve reklam **geri eklendi**.

| Ne | Değer / yer |
|---|---|
| Paketler | `react-native-google-mobile-ads`, `expo-tracking-transparency` |
| Android App ID | `ca-app-pub-5141136687577171~4536223259` (`app.json`) |
| iOS App ID | `ca-app-pub-5141136687577171~5885124677` (`app.json`) |
| Birim kimlikleri, test anahtarı, test cihazları, sıklık | Panel (`/admin/ads`), çalışma zamanı |
| Kod | `adService.ts`, `AdBannerBar.tsx` (`658871e`'den geri alındı), `ADS_IN_BUILD = true` |
| Android `AD_ID` | Pakette (engel kaldırıldı) |
| Reklamları Kaldır (iOS) | Hâlâ gizli (`REMOVE_ADS_AVAILABLE`) — StoreKit yok |

**ATT izin metni** (panel alanı ve `app.json`'daki iki anahtar birebir aynı):

```text
Reklamları ilgi alanlarına göre gösterebilmek için izin istiyoruz. İzin vermezsen reklamlar yine çıkar, yalnızca kişiselleştirilmez.
```

**Yapılacaklar:**

1. **Canlı paneli doldur:** iOS App ID, iOS geçiş/banner birimleri ve ATT
   metni şu an yalnızca yerel panelde. Canlı uç iOS birimlerini `null`
   döndürüyor.
2. **Test:** panelde "test kimlikleri" açık ya da cihaz test cihazı olarak
   ekli olmalı. iOS'ta yeni EAS derlemesi (TestFlight); Android'de
   `npx expo prebuild --platform android --clean` + release derlemesi.
3. **Mağaza beyanları paketle birlikte:** Play → reklam içeriyor **Evet**,
   reklam kimliği **Evet**, Veri güvenliği reklam satırları (§8.1–8.2).
   App Store → App Privacy izleme **Evet** (§12.10), inceleme notu (§12.9).
4. **Yayından önce** paneldeki "test kimlikleri" anahtarını kapat (§1.4).
