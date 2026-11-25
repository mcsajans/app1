# Android Yayın Rehberi — adım adım

Bu dosya **senin yapacağın** işleri sırayla anlatır. Kod ve yapılandırma
tarafı hazır; aşağıdaki adımların çoğu hesap, panel ve Play Console işi —
kodla yapılamayan, yapılmaması gereken şeyler.

Son güncelleme: 2026-11-21 · Hedef: **yalnızca Android** (iOS bu turda yok).

---

## 0. Hazır olanlar (kod tarafı)

| Konu | Durum |
|------|-------|
| `app.json` — paket adı `com.bebiqa.app`, sürüm 1.0.0, versionCode 1 | ✅ |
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

**Kod tarafında senden beklenen bir şey yok.** Aşağısı tamamen operasyon.

---

## 1. Sunucu (API) — önce burası

Mobil sürüm canlı API'ye bağlanacak (`https://babylog.mcsajans.com`).
Bugün kontrol ettim: **sunucudaki kod güncel ama veritabanı göçleri
uygulanmamış.** Göçler uygulanmadan yayınlarsan ilaç modülü, alt banner ve
bebek değişimi reklamı canlıda çalışmaz.

### 1.1 Göçleri uygula

Sunucuda, proje klasöründe:

```bash
npm run migrate
```

Beklenen: `023_medication.sql` … `027_timeline_collation_fix.sql`
"uygulanıyor … tamam".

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
curl -s https://babylog.mcsajans.com/api/v1/ads/config
```

`banner_enabled` **true**, `triggers.baby_switch` **true** görünmeli. Şu an
ikisi de `false` — çünkü sütunlar yok.

### 1.2 Sunucu `.env`

- `MAIL_DRY_RUN` satırını **sil** (varsa): e-posta gerçekten gitsin.
  Yerel `.env`'de açıktı ve "şifre sıfırlama kodu gelmiyor" şikâyetinin
  sebebi buydu — 2026-11-21'de kapatıldı, SMTP doğrulandı ve gerçek bir
  test postası gönderildi. **Canlı sunucudaki `.env`'i de kontrol et.**
  Durum artık panelde görünüyor: `/admin/system` → "E-posta" satırı.
- `PUBLIC_BASE_URL=https://babylog.mcsajans.com` (yükleme ve logo adresleri
  bunu taşıyor).
- JWT ve oturum sırları üretim değerleri olsun, geliştirmedekiyle aynı olmasın.

### 1.3 Yönetim paneli — `/admin/pages`

**Gizlilik politikası sayfası yayında olmalı.** Hem Google Play hem AdMob
zorunlu tutuyor ve uygulama içindeki onay metinleri de oradan geliyor.
Sayfanın herkese açık adresini not et (ör.
`https://babylog.mcsajans.com/gizlilik-politikasi`).

### 1.4 Yönetim paneli — `/admin/ads`

1. **AdMob App ID**'ler girili mi kontrol et (Android zorunlu).
2. **Geçiş reklamı** ve **banner** birim kimliklerini gir — ikisi AdMob'da
   **ayrı birimlerdir**, birini diğerine yazmak sessizce "no fill" üretir.
3. **"Test kimlikleri kullan" kutusunu KAPAT.** Açık kalırsa mağazadaki
   kullanıcılar test reklamı görür ve **gelir oluşmaz**. Panel artık bu
   durumda sarı uyarı gösteriyor.
4. **Gizlilik politikası adresini** gir (canlı reklam için zorunlu alan).
5. **app-ads.txt**: AdMob'un verdiği satırı yapıştır. Şu an
   `https://babylog.mcsajans.com/app-ads.txt` **404** dönüyor; doldurunca
   sunucu otomatik servis edecek.
6. **Kendi cihazlarını test cihazı olarak ekle** (panelde "test cihazları").
   Kendi reklamına tıklamak AdMob hesabının kalıcı kapatılma sebebidir.
7. Frekans sınırı ve oturum tavanını gözden geçir (şu an 3 dk / 5).

### 1.5 Yönetim paneli — `/admin/modules`

Yayında hangi modüllerin açık olacağına karar ver. Varsayılan kapalı
olanlar: **Ek Gıda**, **Süt Sağma**, **Raporlar**, **İlaç Takibi**.

---

## 2. Depoyu commit et

Derleme **yerel çalışma ağacından** alınıyor (EAS kullanılmıyor), yani commit
etmek derlemenin içeriğini değiştirmez. Yine de yayınlanan paketin hangi
koddan çıktığını sonradan bulabilmek için derlemeden önce commit et.

```bash
cd C:\bebektakip
git status                      # neler değişti, bir gözden geçir
git add -A
git commit -m "Yayın hazırlığı: ilaç modülü, alt banner, modal formlar"
```

Sunucu deposu (`C:\wamp64\www\bebektakip`) ayrı bir depo; oradaki
değişiklikleri de commit et ve sunucuya dağıt.

---

## 3. Sürüm numarası

- `app.json` → `expo.version`: mağazada görünen sürüm (**1.0.0** ilk yayın
  için uygun). Her yeni yayında elle artır.
- `expo.android.versionCode`: yerel derlemede **elle** artırılır. `eas.json`
  içindeki `autoIncrement: true` yalnızca EAS derlemeleri için geçerlidir,
  `./gradlew` yolunda hiç okunmaz. Her Play yüklemesinde bir öncekinden
  büyük olmalı; ilk yayın **1**. Değiştirdikten sonra `expo prebuild`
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
geliştirme adresleri vardır (`http://10.0.2.2:4000`, `http://bebektakip.test`).

`src/core/config.ts` gömülü bir canlı adres tutmaz, dolayısıyla böyle bir
paket kullanıcının telefonunda **hiçbir istek atamaz** — ekranda "Sunucuya
ulaşılamadı" çıkar. Derleme başarılı göründüğü için arıza sessizdir ve bu
hata bir kez gerçekten yapıldı.

Betik bunu dört yerden kapatıyor:

1. Üretim adresini (`https://babylog.mcsajans.com`) gerçek ortam değişkeni
   olarak verir — bunlar `.env.local`'den **önce** gelir. Adres betiğin
   başında tek bir yerde tanımlı (`PROD_API_URL`).
2. `EXPO_PUBLIC_API_HOST_HEADER`'ı boşaltır; vhost başlığı canlıda
   kullanılmaz, `.env.local`'den sızmamalı.
3. JS paketi çıktılarını siler. Gradle ortam değişkenini **girdi saymaz**,
   yoksa adımı "güncel" sayıp eski adresli paketi aynen bırakır.
4. Derleme sonrası paketi açıp doğrular; geçmezse `exit 1` verir.

### Doğrulama neyi kontrol ediyor

```
[ok] 'babylog.mcsajans.com' pakette var
[ok] 'bebektakip.test' pakette yok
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
| Kısa açıklama | en fazla 80 karakter |
| Tam açıklama | en fazla 4000 karakter |
| Kategori | Ebeveynlik / Sağlık ve Fitness |
| İletişim e-postası | zorunlu |
| Gizlilik politikası URL'i | §1.3'teki adres |

---

## 8. Play Console — beyanlar (en çok takılan yer)

### 8.1 Veri güvenliği (Data safety)

Uygulamanın topladıkları:

- **Kişisel bilgi:** ad, e-posta (hesap için) — *toplanıyor, hesap yönetimi*
- **Sağlık ve fitness:** bebeğin beslenme/uyku/aşı/ilaç kayıtları —
  *toplanıyor, uygulama işlevselliği*
- **Fotoğraflar:** bebek profil fotoğrafı — *toplanıyor, uygulama işlevselliği*
- **Cihaz tanımlayıcıları / reklam kimliği:** AdMob SDK'sı topluyor —
  *reklamcılık*
- Veriler **aktarılıyor mu?** Evet (kendi sunucumuz, AdMob).
- **Şifreleniyor mu?** Evet (HTTPS).
- **Silme talebi** yolu var mı? Evet — uygulama içinde hesap silme var.

### 8.2 Reklamlar

"Uygulamanız reklam içeriyor mu?" → **Evet**.

### 8.3 İçerik derecelendirmesi

Anketi doldur; uygulamada şiddet/cinsellik/kumar yok. Kategori: **Yardımcı
program / Ebeveynlik**.

### 8.4 Hedef kitle ve çocuklar

**"Çocuklara yönelik" DEĞİL** seç. Uygulamayı kullanan ebeveyn, çocuk değil.
Panelde de `child_directed` kapalı — ikisi tutarlı olmalı, aksi hâlde
kişiselleştirilmiş reklam politikası ihlali doğar.

### 8.5 İzin beyanları

- **SCHEDULE_EXACT_ALARM / USE_EXACT_ALARM:** Play ayrı bir form soruyor.
  Gerekçe: *"Uygulama, ebeveynin kurduğu beslenme/ilaç/aşı hatırlatıcılarını
  tam zamanında çalmak için kesin alarm kullanır; hatırlatıcı uygulamanın
  ana işlevidir."*
- **Fotoğraf erişimi (READ_MEDIA_IMAGES):** bebeğin profil fotoğrafını
  seçmek için; yalnızca kullanıcı seçtiğinde okunur.
- **POST_NOTIFICATIONS:** beyan gerektirmez.

---

## 9. Yükleme ve yayın

1. **Test → Dahili test**: AAB'yi yükle, kendini test kullanıcısı olarak
   ekle, bağlantıdan kur ve bir tur at.
2. Sorun yoksa **Üretim** parkuruna yükselt (ilk incelemede birkaç gün
   sürebilir).
3. Yükleme elle yapılır: `.aab` dosyasını Play Console'daki yükleme
   kutusuna sürükle (§9.1). EAS kullanılmadığı için `eas submit` yolu
   geçerli değil.

### 9.1 "Dahili test sürümü oluşturma" ekranı — alan alan

Ekrandaki başlık sırasıyla:

**Uygulama paketleri → Uygulama paketleri yükleyin**

- **Yükle** düğmesi: `.aab` dosyasını sürükle bırak. `--profile production`
  ile derlediğin için çıktı zaten app-bundle'dır (§6); `preview` profilinin
  APK'sı Play'e yüklenmez.

  **Dosyanın tam yolu** (§6'daki `./gradlew bundleRelease` çıktısı):

  ```text
  C:\bebektakip\android\app\build\outputs\bundle\release\app-release.aab
  ```

  Yaklaşık 66 MB. Dizin `.gitignore`'dadır ve `expo prebuild --clean` ile
  silinir; yüklemeden önce dosyanın tarihinin son derlemene ait olduğuna
  bak. Elindeki paketten emin değilsen saniyeler süren şu kontrolü çalıştır:

  ```bash
  bash scripts/build-release.sh --verify-only
  ```

  Yanlış API adresi veya debug imzası bu adımda yakalanır (§6).

  Komşu `...\outputs\apk\release\app-release.apk` dosyası **Play'e
  yüklenmez** — o yalnızca cihazda deneme içindir (§6).
- **Kitaplıktan ekle**: yalnızca daha önce Play'e yüklenmiş bir paketi
  yeniden kullanmak içindir. İlk yüklemede boştur, kullanma.
- Üstteki **"2/4 geliştirme etkin"** satırı Play'in paket iyileştirme
  özeti; bilgi amaçlıdır, bu ekranda doldurulacak bir alan değil.
- Yükleme bitince Play `versionCode`'u okur. İlk sürümde **1** olmalı;
  aynı numarayı ikinci kez yükleyemezsin (§3).

**Sürüm bilgileri → Sürüm adı** (zorunlu, en fazla 50 karakter)

```
1.0.0 (1)
```

Yalnızca Play Console'da görünür, kullanıcıya gösterilmez. Play paketten
bir ad önerir; üzerine bunu yaz. Sonraki sürümlerde kalıbı koru:
`1.0.1 (2)`, `1.1.0 (3)`… — parantez içi `versionCode`, önü `version`.

**Sürüm bilgileri → Sürüm notları**

Kutudaki örnek metni silip aşağıdakini **dil etiketleriyle birlikte**
yapıştır (etiketler kalmazsa Play "0 dil için sürüm notları sağlandı"
demeye devam eder):

```
<tr-TR>
Bebiqa'nın ilk dahili test sürümü.

• Bebek profilleri, günlük akış ve hızlı kayıt
• Beslenme: emzirme sayacı, biberon, ek gıda, süt sağma
• Uyku, bez değişimi, aşı, ilaç ve gelişim takibi
• Hatırlatıcılar, görevler ve takvime yazma
• Aile paylaşımı ve yetkiler
• Raporlar, ninni ve müzik

Test ederken giriş, bebek ekleme, bir kayıt, bildirim ve reklam akışını deneyin; takıldığınız yeri iletin.
</tr-TR>
```

Dil başına sınır 500 karakterdir; yukarıdaki metin ~420 karakter. Başka
dil eklemeyeceksen tek `tr-TR` bloğu yeterli.

**Alt taraftaki düğmeler**

"Kaydet" → "Sonraki" (**2. Önizle ve onayla**) → "Sürümü dahili teste
yayınla". Yayınlamadan önce **Test → Dahili test → Test kullanıcıları**
sekmesinden kendi Google hesabını içeren bir e-posta listesi oluşturup
seçmeniz gerekir; yoksa kurulum bağlantısı çalışmaz.

---

## 10. Yayın sonrası kontrol listesi

- [ ] Mağazadan kurduğun sürümde **giriş** ve **bir kayıt** çalışıyor mu?
- [ ] Ayarlar ekranındaki API adresi `https://babylog.mcsajans.com` mu?
- [ ] Reklamlar **gerçek** mi (test rozeti yok)? Rozet varsa panelde test
      kimlikleri hâlâ açıktır.
- [ ] Alt banner görünüyor ve ekranın altını daraltıyor mu?
- [ ] `https://babylog.mcsajans.com/app-ads.txt` 200 dönüyor mu? AdMob
      konsolunda "app-ads.txt bulundu" görünene kadar birkaç gün geçebilir.
- [ ] Bildirimler çalışıyor mu (hatırlatıcı kur, 2 dakika sonrasına)?
- [ ] AdMob konsolunda gösterim sayacı artıyor mu?

---

## 11. Sık yapılan hatalar

| Hata | Sonuç |
|------|-------|
| `./gradlew bundleRelease`'i betik yerine elle çağırmak | Paket `.env.local`'deki yerel adresi gömer, uygulama canlıda hiç çalışmaz (§6) |
| Keystore özellikleri tanımsızken derleme | Paket debug anahtarıyla imzalanır, Play reddeder (§5) |
| `versionCode` artırmayı unutmak | Play aynı numarayı ikinci kez kabul etmez (§3) |
| Göçleri sunucuda çalıştırmamak | İlaç modülü ve banner canlıda çalışmaz |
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
