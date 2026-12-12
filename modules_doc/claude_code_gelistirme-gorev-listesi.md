# Bebiqa - Kapsamlı Güncelleme, Hata Düzeltme ve Yeni Modül Geliştirme Talimatları

Sen kıdemli bir Full-Stack Yazılım Mimarısın. Projemizde yer alan **Bebiqa (Bebek & Çocuk Takip Sistemi)** için aşağıda listelenen hata düzeltmelerini, mevcut modül güncellemelerini ve yeni modül geliştirmelerini gerçekleştireceksin.

## Proje Mimarisi & Çalışma Kuralları (ZORUNLU)
1. **Dizin Yapısı:** Backend (`/backend`) ve Mobil App (`/app`) bağımsız dizinlerde çalışmaktadır.
2. **Dokümantasyon:** Yapılan tüm veritabanı şema değişiklikleri, yeni API end-point tanımları ve modül güncellemeleri kök dizindeki `teknik_dokuman.md` dosyasına eksiksiz kaydedilmelidir.
3. **Sıralı Geliştirme Akışı:**
   - **ÖNCE BACKEND:** Veritabanı şemaları, yeni end-point'ler ve mevcut servis güncellemeleri.
   - **DOKÜMANTASYON:** `teknik_dokuman.md` dosyasının güncellenmesi.
   - **SONRA REACT NATIVE:** Mobil arayüz, klavye/form düzeltmeleri, yeni ekranlar ve API entegrasyonları.
4. **Mevcut Modül Kuralı:** Aşağıdaki maddelerde hali hazırda projede modülü bulunan özellikler için **mevcut modül içeriği güncellenecek**, modülü bulunmayan özellikler için ise **sıfırdan yeni modül geliştirilecektir**.

---

## GÖREV 1: Mevcut Modüllerde Günlük Özet ve Modül İçi Raporlama — ✅ **YAPILDI**
**İlgili Modüller:** Uyku Takibi (`sleep`), Beslenme (`feeding`), Bez Değişimi (`diaper`) — *(Mevcut modüller güncellenecek)*

### Gereksinimler:
1. **Modül Ekranlarında Günlük Veri Gösterimi:**
   - `sleep`, `feeding` ve `diaper` ekranlarının üst kısmında o güne ait anlık özet verileri (Örn: *"Bugün toplam 11 saat 20 dk uyundu"*, *"Bugün 320 ml mama, 45 dk emzirme"*, *"Bugün 5 adet bez değiştirildi"*) kart olarak gösterilmelidir.
   > ✅ **YAPILDI** — `ModuleTodayCard`: uyku ve bez ekranının en üstünde, beslenmede sekmelerin altında ("Bugün toplam … uyundu", "Bugün … ml biberon, … dk emzirme", "Bugün … bez değiştirildi").
2. **Sağ Üst Köşe Rapor Butonu & Detaylı Rapor Modalı/Ekranı:**
   - Bu 3 modülün her birinin sağ üst köşesine bir **Rapor (Analytics/Chart)** ikonu/butonu ekle. — ✅ **YAPILDI**
   - Butona tıklandığında yalnızca ilgili modülün verilerini analiz eden rapor ekranı açılmalıdır. — ✅ **YAPILDI** (`ModuleReportScreen`)
   - **Filtreleme Seçenekleri:** `[ Günlük | Haftalık | Aylık | Yıllık ]` hızlı filtre sekmeleri ve kullanıcının kendi başlangıç-bitiş tarihini seçebileceği **Özel Tarih Aralığı Seçici (Custom Date Range Picker)** yer almalıdır. — ✅ **YAPILDI** (Günlük | Haftalık | Aylık | Yıllık | Özel; özel aralık en fazla 366 gün)
   - Backend tarafında `GET /api/v1/reports/:module?baby_id=:id&period=daily|weekly|monthly|yearly|custom&start_date=...&end_date=...` yapısını destekleyecek şekilde servisleri güncelle. — ✅ **YAPILDI** (`GET /api/v1/reports/:module`, TEKNIK_DOKUMAN §25.1)

---

## GÖREV 2: Sessiz Saatler (Quiet Hours) Düzenleme, Silme ve Klavye UX Düzeltmesi — ✅ **YAPILDI**
**İlgili Modül:** Bildirimler / Ayarlar (`notifications` / `settings`) — *(Mevcut modül güncellenecek)*

### Gereksinimler:
1. **Silme ve Düzenleme Yeteneği:**
   - Eklenmiş olan sessiz saat aralıkları listesinde her öğe için **Düzenle (Edit)** ve **Sil (Delete)** aksiyonları ekle. — ✅ **YAPILDI** (ayrıca aç/kapat anahtarı)
   - Backend'de `PUT/PATCH /api/v1/quiet-hours/:id` ve `DELETE /api/v1/quiet-hours/:id` end-point'lerinin çalıştığından emin ol ve mobil arayüze bağla. — ✅ **YAPILDI** (uçlar vardı; `PUT` kısmi güncellemede gönderilmeyen alanları sıfırlıyordu — düzeltildi, §25.3)
2. **Klavye Arkasında Kalan Input Sorunu (KeyboardAvoidingView Fix):**
   - Sessiz saatler ve uygulama genelindeki veri giriş formlarında klavye açıldığında input alanlarının klavye altında kalması hatasını çöz. — ✅ **YAPILDI**
   - Tüm form ekranlarını ve modalları platforma uyumlu (`Platform.OS === 'ios' ? 'padding' : 'height'`) `KeyboardAvoidingView` ve `ScrollView` (`keyboardShouldPersistTaps="handled"`) sarmalayıcısı ile güncelle. — ✅ **YAPILDI** (ortak `Screen` ve `BottomSheet` bileşenlerinde + şifre sıfırlama penceresi; tüm ekranlar ve alt sayfalar bunlardan geçiyor, §25.4)

---

## GÖREV 3: Hatırlatıcılar Ekranında Planlı Bildirim Listesi ve Yönetimi — ✅ **YAPILDI**
**İlgili Modül:** Hatırlatıcılar (`reminders`) — *(Mevcut modül güncellenecek)*

### Gereksinimler:
1. **Planlı Bildirimler Kartı Tıklama Aksiyonu:**
   - Hatırlatıcılar ekranında görünen *"Planlı X adet bildirim"* özet alanını tıklanabilir (Touchable) hale getir. — ✅ **YAPILDI**
2. **Planlı Bildirimler Liste Ekranı / Modalı:**
   - Tıklandığında cihaza ve sisteme zamanlanmış tüm bildirimlerin detaylı listesini gösteren bir ekran/çekmece aç. — ✅ **YAPILDI** (`ScheduledNotificationsSheet`)
   - Her satırda bildirimin **ne olduğu (başlık/kategori)**, **hangi bebek için olduğu**, **tetikleneceği tarih/saat** ve **tekrar periyodu** açıkça yazmalıdır. — ✅ **YAPILDI**
   - Kullanıcı bu liste üzerinden istediği planlı bildirimi **Düzenleyebilmeli** veya **Silebilmeli** (silindiğinde hem backend kaydı hem de cihazdaki yerel push/alarm bildirimi iptal edilmelidir). — ✅ **YAPILDI** (hatırlatıcı, görev ve takip öğesi; silme sonrası tam eşitleme yerel alarmları iptal eder)

---

## GÖREV 4: Ana Ekranda Açılır/Kapanır Aylık Aktivite Takvimi — ✅ **YAPILDI** (aşı hariç, bkz. not)
**İlgili Modül:** Ana Ekran (`dashboard`) & Günlük Akış (`timeline`) / Hatırlatıcılar (`reminders`) — *(Mevcut modül güncellenecek)*

### Gereksinimler:
1. **Anlık Durum Üzerine Açılır/Kapanır (Collapsible) Takvim Alanı:**
   - Ana ekrandaki (Dashboard) "Anlık Durum" bölümünün hemen üzerine açılır-kapanır (`Accordion / Collapsible`) yapıda **"Aylık Aktivite Takvimi"** bileşeni ekle. — ✅ **YAPILDI** (`ActivityCalendar`)
2. **Takvim Etkileşimi ve Etkinlik Yönetimi:**
   - Açıldığında o aya ait takvim görünümü gelmeli; aktivite, aşı, görev veya hatırlatıcı bulunan günler renkli noktalarla işaretlenmelidir. — ✅ **YAPILDI** aktivite, görev, hatırlatıcı (+ takip öğesi). **Aşı ❌ **YAPILMADI**:** aşı modülü 1.0.1'de Google Play politikası nedeniyle kaldırıldı (göç 030, AGENTS.md).
   - Kullanıcı bir tarihe tıkladığında o güne ait tüm planlı işler ve aktiviteler alt kısımda listelenmelidir. — ✅ **YAPILDI**
   - Listelenen öğeler üzerinden kullanıcı doğrudan **Düzenleme** veya **Silme** yapabilmelidir. — ✅ **YAPILDI**
   - Ayrıca seçili tarihin yanında veya altında yer alan **"+ Bu Tarihe Hatırlatıcı Ekle"** butonu ile doğrudan seçilen tarihe ön tanımlı yeni bir hatırlatıcı oluşturabilmelidir. — ✅ **YAPILDI**

---

## GÖREV 5: Bebek Profil Fotoğrafı Yükleme Hatası Düzeltmesi ve Profil Silme — ✅ **YAPILDI**
**İlgili Modül:** Bebek Profilleri (`babies`) — *(Mevcut modül güncellenecek)*

### Gereksinimler:
1. **Profil Fotoğrafı Ekleme/Güncelleme Hatasının Giderilmesi:**
   - Bebek profili oluştururken veya düzenlerken fotoğraf seçimi/yüklemesi sırasında oluşan hatayı tespit et ve düzelt. — ✅ **YAPILDI** (kök neden: Expo SDK 58'in `expo/fetch`'i RN `{uri,name,type}` dosya parçasını desteklemiyor, istek cihazdan hiç çıkmıyordu; emülatörde yeniden üretildi, §25.5)
   - React Native tarafında `FormData` yapısının (`uri`, `type`, `name` alanlarının iOS/Android uyumluluğu) ve `Content-Type: multipart/form-data` header yapılandırmasının backend (`multer`) ile tam uyumlu çalıştığını doğrula. — ✅ **YAPILDI** (dosya parçası `expo-file-system` `File`; Content-Type'ı fetch üretir; multer uyumlu jpg)
   - Görsel boyutu büyükse istemci tarafında sıkıştırma/boyutlandırma (resize) uygulayarak upload hatalarını önle. — ✅ **YAPILDI** (`expo-image-manipulator`: uzun kenar 1080 px, JPEG 0,8)
2. **Bebek Profili Silme Özelliği:**
   - Eklenen bebek profillerinin düzenleme ekranına veya profil kartına **"Bebeği Sil"** butonu ekle. — ✅ **YAPILDI** (düzenleme formu, yalnızca sahip)
   - Silme işleminde kullanıcıdan onay (`Alert.alert`) al; onaylandığında `DELETE /api/v1/babies/:id` isteği ile profili ve ilişkili kayıtları silip aktif bebek state'ini (`activeBaby`) kalan diğer bebeğe (veya profil oluşturma ekranına) yönlendir. — ✅ **YAPILDI** (sunucu ilişkili kayıtları kalıcı siler; aktif bebek kalan bebeğe geçer)

---

## GÖREV 6: Aileye Davet Et Seçeneklerine "Doktor" Rolünün Eklenmesi — ❌ **YAPILMADI**
**İlgili Modül:** Aile ve Yetkiler (`family`) — *(Mevcut modül güncellenecek)*

### Gereksinimler:
1. **Yeni Rol Tanımı (`doctor`):**
   - Backend'de `family_members` / davet tablosundaki `role` enum değerlerine `'doctor'` (Doktor) seçeneğini ekle. — ❌ **YAPILMADI**
   - Doktor rolü için uygun izinleri tanımla (Bebek verilerini, gelişim eğrilerini ve raporları görüntüleme/inceleme yetkisi). — ❌ **YAPILMADI**
2. **Mobil Arayüz Güncellemesi:**
   - "Aileye Davet Et" ekranındaki rol seçim listesine (Anne, Baba, Bakıcı, Büyükanne/Büyükbaba yanına) **🩺 Doktor** seçeneğini ekle ve e-posta davet şablonunu buna göre güncelle. — ❌ **YAPILMADI**
   > **Neden yapılmadı:** AGENTS.md sağlık içeriği yasağı ("doktor" açıkça yasaklı). Uygulama Play'de kişisel hesapla "günlük bakım rutini ve aile planlama" olarak yayında; tıbbi rol 1.0.0'ın reddedilme nedenine geri götürür (`modules_doc/yayinhatasi.md`). Aynı erişim mevcut "Bakıcı"/"Yakın" rolü + **görüntüleyici** izniyle verilebilir.

---

## GÖREV 7: YENİ MODÜL — Bebek Gelişim Takibi (`growth`) — ❌ **YAPILMADI**
**İlgili Modül:** Bebek Gelişim Takibi (`growth`) — *(Mevcut modülü yok, sıfırdan geliştirilecek)*

### Gereksinimler:
Bebeğin doğumundan 6 yaşına kadar fiziksel büyüme ve gelişim basamaklarının takip edileceği kapsamlı bir modül oluştur: — ❌ **YAPILMADI** (tüm alt maddeler)

> **Neden yapılmadı:** Gelişim (kilo/boy/baş çevresi) modülü 1.0.1'de Google Play politikası nedeniyle uygulamadan, API'den ve veritabanından **tamamen kaldırıldı** (göç `030`, AGENTS.md, `modules_doc/yayinhatasi.md`). WHO persentil karşılaştırması ve gelişim basamağı değerlendirmesi tıbbi içerik sayılır. Kullanıcı isterse **Takip Sistemi**'nde kendi veri alanlarını (sayı, metin, tarih…) tanımlayarak kendi takibini kurabilir; hazır şablon eklenmez.

1. **Backend (Node.js) Veri Modelleri & API:**
   - **`growth_measurements` Tablosu:** ❌ **YAPILMADI**
     - `id` (UUID), `baby_id` (UUID, FK), `measured_at` (DateTime), `weight_kg` (Float - Kilo), `height_cm` (Float - Boy), `head_circumference_cm` (Float - Baş Çevresi), `notes` (Text), `created_at`, `updated_at`.
   - **`developmental_milestones` Tablosu:** ❌ **YAPILMADI**
     - `id` (UUID), `baby_id` (UUID, FK), `age_month_group` (Integer - Örn: 1, 2, 3, 4, 6, 9, 12, 18, 24, 36...), `category` (Enum: `'gross_motor'`, `'fine_motor'`, `'language'`, `'social'`), `title` (String - Örn: *"Desteksiz oturma"*, *"İlk kelimeler"*), `is_completed` (Boolean), `completed_date` (Date, Opsiyonel), `notes` (Text).
   - **API End-point'leri:** ❌ **YAPILMADI**
     - `POST /api/v1/growth/measurements` -> Yeni boy/kilo/baş çevresi ölçümü ekleme.
     - `GET /api/v1/growth/measurements?baby_id=:babyId` -> Ölçüm geçmişini ve WHO (Dünya Sağlık Örgütü) standartlarına göre persentil/gelişim karşılaştırma verilerini listeleme.
     - `PUT/DELETE /api/v1/growth/measurements/:id` -> Ölçüm düzenleme/silme.
     - `GET /api/v1/growth/milestones?baby_id=:babyId` -> Bebeğin yaşına uygun gelişim basamaklarını listeleme (İlk kez sorgulandığında standart 0-6 yaş gelişim basamaklarını bebek için otomatik seed et).
     - `PATCH /api/v1/growth/milestones/:id/toggle` -> Gelişim basamağını tamamlandı/tamamlanmadı olarak işaretleme ve tarih kaydetme.

2. **Mobil App (React Native) Ekranları:**
   - **Ana Menü / Dashboard Entegrasyonu:** ❌ **YAPILMADI** Uygulama modülleri arasına **"Gelişim Takibi"** modülünü ekle.
   - **Sekme 1 — Fiziksel Ölçümler & Grafikler:** ❌ **YAPILMADI**
     - Kilo ($kg$), Boy ($cm$) ve Baş Çevresi ($cm$) veri giriş formu.
     - Zaman içindeki boy ve kilo artışını gösteren çizgi grafikler (Growth Charts) ve son ölçüm özet kartları.
   - **Sekme 2 — Gelişim Basamakları (Milestones):** ❌ **YAPILMADI**
     - Aya göre gruplanmış (1. Ay, 3. Ay, 6. Ay, 12. Ay vb.) Kaba Motor, İnce Motor, Dil ve Sosyal beceri kontrol listesi.
     - Tamamlanan becerilere tik atma ve kazanıldığı tarihi/notu kaydetme.

---

## GÖREV 8: Sürüm Yükseltme ve Yayın Paketi Hazırlığı (Release Build) — ✅ **YAPILDI**
**İlgili Dizin:** `/app`

### Gereksinimler:
- Yukarıdaki tüm geliştirmeler ve testler tamamlandıktan sonra:
  1. Android (`android/app/build.gradle`) ve iOS sürüm kodlarını (`versionCode` değerini bir artır, `versionName` değerini güncelle — örn. `1.0.2`). — ✅ **YAPILDI** (`app.json`: 1.0.2, versionCode 7; `android/` CNG ile üretildiği için elle düzenlenmedi. iOS `buildNumber` tanımlı değil — iOS derlemesi yok)
  2. Google Play kişisel hesap politikalarına uygunluk kontrolünü (sağlık/tıbbi teşhis iddiası içermeyen ebeveyn takip dili) doğrula. — ✅ **YAPILDI** (yeni metinler tarandı; G6/G7 bu yüzden yapılmadı)
  3. Üretim için imzalı `.aab` (`./gradlew bundleRelease`) paketinin derlenmeye hazır olduğunu test et. — ✅ **YAPILDI** (`scripts/build-release.sh`, imzalı `dist/bebiqa-1.0.2-vc7.aab`)

---

## Uygulama Sırası (Claude İçin Yürütme Planı)
1. **Adım 1 (Backend):** Görev 1, 2, 3, 4, 5, 6 ve 7 için gerekli tüm veritabanı şema güncellemelerini, `growth` modülü tablolarını ve API end-point'lerini yaz.
2. **Adım 2 (Dokümantasyon):** Tüm yeni şema ve API detaylarını `teknik_dokuman.md` dosyasına işle.
3. **Adım 3 (Mobil UI & Hata Düzeltmeleri):** Profil fotoğrafı upload hatasını çöz, klavye `KeyboardAvoidingView` düzeltmelerini yap, profil silme ve Doktor davet rolünü ekle.
4. **Adım 4 (Mobil Yeni Ekranlar):** Modül içi rapor ekranlarını, planlı bildirimler listesini, ana ekran açılır-kapanır aylık aktivite takvimini ve yeni **Bebek Gelişim Takibi (`growth`)** ekranlarını geliştir.
5. **Adım 5 (Release):** Versiyon kodunu yükseltip üretim derlemesini (`bundleRelease`) doğrula.

---

## Durum Özeti (Claude, 12.12.2026)

| Görev | Durum | Not |
|---|---|---|
| 1 — Günlük özet + modül içi rapor | ✅ **YAPILDI** | `GET /reports/:module`; "Bugün" kartı; sağ üst rapor düğmesi; Günlük/Haftalık/Aylık/Yıllık/Özel |
| 2 — Sessiz saat düzenle/sil + klavye | ✅ **YAPILDI** | PUT kısmi güncelleme hatası düzeltildi; klavye düzeltmesi ortak bileşenlerde |
| 3 — Planlı bildirim listesi | ✅ **YAPILDI** | Tür, bebek, tarih/saat, tekrar; düzenle/sil (sunucu + yerel alarm) |
| 4 — Aylık aktivite takvimi | ✅ **YAPILDI** | Aşı noktası hariç (modül 1.0.1'de kaldırıldı) |
| 5 — Fotoğraf hatası + bebek silme | ✅ **YAPILDI** | Kök neden expo/fetch FormData; küçültme + JPEG; "Kaldır" artık sunucudan siler |
| 6 — Doktor rolü | ❌ **YAPILMADI** | Sağlık içeriği yasağı (AGENTS.md) |
| 7 — Gelişim Takibi (`growth`) | ❌ **YAPILMADI** | 1.0.1'de Play politikası nedeniyle kaldırıldı (göç 030) |
| 8 — Sürüm + release | ✅ **YAPILDI** | 1.0.2 (versionCode 7), imzalı AAB |

Uygulama sırası: backend → `TEKNIK_DOKUMAN.md` §25 → mobil. Veritabanı şeması değişmedi (yeni göç yok).
