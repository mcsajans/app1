# Android Yayın Rehberi — adım adım

Bu dosya **senin yapacağın** işleri sırayla anlatır. Kod ve yapılandırma
tarafı hazır; aşağıdaki adımların çoğu hesap, panel ve Play Console işi —
kodla yapılamayan, yapılmaması gereken şeyler.

Son güncelleme: 2026-12-11 (**1.0.1**) · Hedef: **yalnızca Android** (iOS bu turda yok).

---

## 0. Hazır olanlar (kod tarafı)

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

### 1.5 Yönetim paneli — `/admin/modules`

Yayında hangi modüllerin açık olacağına karar ver. Varsayılan kapalı
olanlar: **Ek Gıda**, **Süt Sağma**, **Raporlar**. **Takip Sistemi** göç 031
ile açık gelir; kapatılırsa ana ekrandaki bölümü ve bildirimleri kalkar.
Aşı/ilaç/gelişim satırları artık listede yok — panelden geri açılamaz.

---

## 2. Depoyu commit et

Derleme **yerel çalışma ağacından** alınıyor (EAS kullanılmıyor), yani commit
etmek derlemenin içeriğini değiştirmez. Yine de yayınlanan paketin hangi
koddan çıktığını sonradan bulabilmek için derlemeden önce commit et.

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

**1.0.1 için hazır değerler** (`app.json`, 11 Aralık 2026):

| Alan | Değer |
|---|---|
| `expo.version` | **1.0.1** |
| `expo.android.versionCode` | **5** |
| `expo.ios.buildNumber` | **2** (iOS bu turda yok, yalnızca tutarlılık) |
| Play'deki sürüm adı | `1.0.1 (5)` |
| Derleme çıktısının kopyası | `dist\bebiqa-1.0.1-vc5.aab` |

Değerler zaten yazılı; `expo prebuild --clean` ile `android/`'e taşı (§4).

- `app.json` → `expo.version`: mağazada görünen sürüm. Her yeni yayında
  elle artır.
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

## 4. Yerel derleme ortamı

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

## 5. İmza anahtarı (keystore)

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

## 6. Derleme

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

## 7. Play Console — uygulama kaydı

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

## 8. Play Console — beyanlar (en çok takılan yer)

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

## 9. Yükleme ve yayın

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

## 10. Yayın sonrası kontrol listesi

- [ ] Mağazadan kurduğun sürümde **giriş** ve **bir kayıt** çalışıyor mu?
- [ ] Ayarlar ekranındaki API adresi `https://www.bebiqa.app` mu?
- [ ] Reklamlar **gerçek** mi (test rozeti yok)? Rozet varsa panelde test
      kimlikleri hâlâ açıktır.
- [ ] Alt banner görünüyor ve ekranın altını daraltıyor mu?
- [ ] `https://bebiqa.app/app-ads.txt` 200 dönüyor mu? AdMob
      konsolunda "app-ads.txt bulundu" görünene kadar birkaç gün geçebilir.
- [ ] Bildirimler çalışıyor mu (hatırlatıcı kur, 2 dakika sonrasına)?
- [ ] AdMob konsolunda gösterim sayacı artıyor mu?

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

## 11. Sık yapılan hatalar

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

## 12. iOS (bu turda kapsam dışı)

`app.json`'da bundle id, ATT metni ve SKAdNetwork listesi hazır ama bu
makinede iOS derlenemiyor ve Apple Developer hesabı/sertifika süreci ayrı.
iOS'a geçildiğinde bir macOS makinesinde Xcode derlemesi (ya da o aşamada
bir EAS hesabı) ve App Store Connect adımları eklenecek.
