GOOGLE PLAY POLİTİKA UYUMU: SAĞLIK / TIBBİ İÇERİKLERİN TEMİZLENMESİ

1. Sorunun Özeti ve Bağlam

Google Play Console inceleme ekibi, Bebiqa (com.bebiqa.app) uygulamasını "Play Console Şartları Politikası: Kurumsal Hesap Zorunluluğu" gerekçesiyle reddetmiştir.

Kök Neden: Google politikaları gereği tıbbi takip, aşı takvimi, hastalık/semptom kaydı veya klinik veri takibi sunan uygulamalar yalnızca Kurumsal Geliştirici Hesabı ile yayınlanabilmektedir.

Hedefimiz: Kişisel geliştirici hesabımızla yayına çıkabilmek için uygulamayı tamamen "Günlük Ebeveynlik ve Bakım Rutini Günlüğü" (Parenting / Lifestyle) olarak konumlandırmak; uygulama içi arayüzden, metinlerden, veri giriş formlarından ve mağaza görsellerinden/açıklamalarından tıbbi ve sağlık çağrışımı yapan tüm modül ve ifadeleri çıkarmaktır.

2. Proje Mimarisi ve Çalışma Kuralları

Dizin Yapısı: Backend (/backend - Node.js) ve Mobil App (/app - React Native) bağımsız dizinlerde çalışmaktadır.

Dokümantasyon: Yapılan tüm değişiklikler kök dizindeki teknik_dokuman.md dosyasına işlenmelidir.

Sıralı Geliştirme: Önce Mobil App UI/UX temizliği ve versiyon artışı yapılmalı, gerekirse Backend tarafında ilgili endpoint'ler pasife alınmalı ve teknik_dokuman.md güncellenmelidir.

3. Mobil App (/app - React Native) Yapılacak Değişiklikler

3.1. Aşı Takibi (vaccines) Modülünün Kaldırılması / Gizlenmesi

Dashboard & Hızlı Aksiyon Grid: Ana sayfadaki "Aşılar" (vaccines) kısayol butonunu ve varsa yaklaşan aşı uyarı kartlarını arayüzden tamamen kaldır.

Navigasyon / Rotalar: VaccineTimeline, VaccineDetail vb. aşı ekranlarına giden tüm menü bağlantılarını ve yönlendirmeleri kaldır (kullanıcı veya Google inceleme uzmanı uygulama içinde hiçbir ekrandan aşı takvimine ulaşamamalıdır).

Görevler (tasks) Modülü: Görev tipleri arasından 'vaccine_visit' (Aşı Randevusu) ve 'medicine' (İlaç Kullanımı) seçeneklerini kaldır. Yalnızca günlük bakım görevleri (formula_prep, breast_milk_feed, care, custom) kalsın.

3.2. Bebek Profili (babies) Ekranından Tıbbi Alanların Çıkarılması

Profil oluşturma ve düzenleme formlarından klinik/tıbbi veri izlenimi veren alanları UI'dan kaldır (Backend şemasında opsiyonel kalabilir ancak kullanıcı ekranında görünmemelidir):

Kaldırılacak UI Alanları:

blood_type (Kan Grubu seçimi)

is_premature ve gestational_age_weeks (Prematüre / Gebelik Haftası alanı)

head_circumference (Baş Çevresi ölçümü — tıbbi büyüme eğrisi izlenimi vermemesi için ilk sürümde gizle)

Kalacak UI Alanları: Ad, Cinsiyet, Doğum Tarihi, Doğum Saati, Profil Fotoğrafı.

3.3. Bez Değişimi (diaper) ve Ek Gıda (solid) Modüllerinde Klinik Terimlerin Sadeleştirilmesi

Bez Değişimi (diaper):

rash_status (Pişik Derecesi: Hafif/Şiddetli) ve cream_applied (Merhem/Tedavi) alanlarını arayüzden gizle.

Sadece temel rutin takibi kalsın: Çiş (wet), Kaka (dirty), İkisi Birlikte (both), Kuru (dry) ve opsiyonel renk/not alanı.

Ek Gıda (solid):

"Alerjik Reaksiyon" (allergic) seçeneğini ve kırmızı "Alerji Uyarı Kartı" bileşenini arayüzden kaldır.

Reaksiyon/Beğeni seçeneklerini yalnızca ebeveyn gözlemi olarak güncelle: Sevdi (loved), Nötr (neutral), Sevmedi (disliked).

3.4. Hatırlatıcılar (reminders) ve Bildirimler (notifications)

Hatırlatıcı kategorileri arasından 'medicine' (İlaç), 'vaccine' (Aşı) ve 'doctor' (Doktor Kontrolü) seçeneklerini UI listesinden çıkar.

Bildirim şablonlarında veya metinlerinde tıbbi/sağlık yönlendirmesi içeren ifadeleri temizle.

3.5. Uygulama İçi Metinler, Başlıklar ve Sürüm Güncellemesi

Uygulama içindeki tüm başlık, alt başlık, onboarding (karşılama) ekranları ve bilgi metinlerini tara: "sağlık takibi", "tıbbi", "aşı", "hastalık", "doktor", "tedavi", "alerji", "semptom" kelimelerinin tamamını çıkar.

Yerine şu konsepti kullan: "Günlük Bebek Bakım Rutini, Beslenme, Uyku ve Aile Planlama Günlüğü".

Yeni Google Play yüklemesi için android/app/build.gradle (veya app.json) dosyasında versionCode değerini artır (örneğin 4 -> 5, versionName: "1.0.1") ve yeni imzalı .aab paketi üret.

4. Google Play Console Mağaza Girişi ve Beyan Kontrol Listesi (Manuel Kontrol)

Yeni .aab paketi yüklenirken Play Console'da şu alanların da temiz olduğundan emin olunmalıdır:

Ana Mağaza Girişi (Kısa & Tam Açıklama): Açıklama metinlerinde aşı, sağlık, hastalık, doktor raporu, alerji gibi hiçbir kelime geçmemelidir.

Ekran Görüntüleri (Screenshots): Aşı takvimi, kan grubu veya sağlık/alerji kartı içeren ekran görüntüleri varsa mağazadan kaldırılmalı; yalnızca Beslenme sayacı, Uyku takibi, Ninni/Beyaz Gürültü ve Aile Görevleri ekranları yüklenmelidir.

Uygulama İçeriği > Sağlık Uygulamaları Beyanı: "Uygulamam herhangi bir sağlık özelliği sunmuyor" seçeneği işaretli kalmalıdır.

5. Uygulama Adımları (Claude Code İçin Sıralı Görev Listesi)

Adım 1: React Native (/app) projesindeki tüm bileşenleri ve ekranları tarayarak vaccines (Aşılar) modülünü navigasyondan ve Dashboard'dan kaldır.

Adım 2: babies, diaper, solid, tasks ve reminders ekranlarından yukarıda belirtilen tıbbi/sağlık alanlarını (blood_type, premature, rash_status, allergic, medicine, doctor, vaccine) UI'dan temizle.

Adım 3: Uygulama genelindeki metinlerde (Onboarding, Dashboard, Ayarlar, Gizlilik/Hakkında) "sağlık/tıbbi" kelimelerini "günlük bakım ve ebeveynlik rutini" olarak güncelle.

Adım 4: Yapılan sadeleştirmeleri teknik_dokuman.md dosyasına kaydet.

Adım 5: versionCode değerini 5 (1.0.1) olarak güncelleyip yeni üretim .aab dosyasını derle.


---

# 6. EK ANALİZ — Tıbbi Modüllerin Tamamen Kaldırılması ve Yerine "Takip Sistemi Kur" Modülü

> Durum: **yalnızca analiz** (2026-12-11). Bu bölümde kod değişikliği yapılmadı.
> Amaç: tıbbi çağrışımlı modülleri backend, yönetim paneli ve uygulamadan
> **tamamen** kaldırmak (yalnızca gizlemek değil); aynı ihtiyacı duyan ebeveynin
> bunu kendi adlandırdığı, içi tamamen boş gelen genel amaçlı bir takip
> sistemiyle kendisinin kurabilmesini sağlamak.

## 6.1. Yukarıdaki metne düzeltmeler (gerçek proje yapısı)

Bölüm 2'deki `/backend` ve `/app` dizinleri bu projede yok. Gerçek yerler:

| Katman | Dizin |
|---|---|
| Mobil uygulama (Expo / React Native) | `C:\bebektakip` |
| Backend (Express, :4000) + yönetim paneli (`/admin`, EJS) + tanıtım sitesi | `C:\wamp64\www\bebektakip` |
| Teknik doküman | `C:\bebektakip\TEKNIK_DOKUMAN.md` (büyük harfle) |

Metinde atlanmış ama kaldırma kapsamına girmesi gereken noktalar:

- **İlaç Takibi (`medication`) modülü** metinde hiç geçmiyor; oysa bu modül ilaç adı, doz, uygulama yolu ve reçete yazan kişi tutuyor. Aşıdan daha yüksek risk taşıyor, kesinlikle kaldırılmalı.
- **Gelişim Takibi (`growth`) modülü**: kilo, boy ve baş çevresi ölçümleri. Metin yalnızca profildeki baş çevresi alanını anıyor. Modül olarak durduğu sürece "klinik büyüme izlemi" olarak okunabilir. **Öneri: bu modül de kaldırılsın** (aşağıda §6.9'da karar olarak listelendi).
- Görev tiplerinde `medicine` dışında **`vaccine`** tipi de var (migration 015 ekliyor).
- **Tanıtım sitesi** (`src/site/index.html`): sayfa başlığı, meta açıklamaları ve özellik kartlarında "Aşı Takibi", "Ulusal aşı takvimi hazır gelir", "alerji takibi", "doktor kontrolü" ifadeleri geçiyor. İnceleme ekibi mağaza kaydındaki web sitesine de bakar.
- **Raporlar**: pişik sayacı (`rash_count`, `worst_rash_status`) görünüyor.
- **Android bildirim kanalı** `vaccines_v2`: kanal adı cihazın Ayarlar ekranında kalıcı olarak görünür. Kodu silmek yetmez; açılışta kanal silinmeli.
- Yeni eklenen ama henüz commit edilmemiş `src/components/MedicalDisclaimer.tsx` bileşeni tıbbi modüller kalkınca gereksizleşiyor.

## 6.2. Kaldırma envanteri — Mobil uygulama (`C:\bebektakip`)

**Silinecek klasör ve dosyalar**

- `src/modules/vaccines/`: `VaccinesScreen.tsx`, `vaccineFormat.ts`
- `src/modules/medication/`: `MedicationScreen.tsx`, `MedicationFormSheet.tsx`, `DoseSheet.tsx`, `labels.ts`
- `src/modules/growth/`: `GrowthScreen.tsx`, `growthFormat.ts` (karar §6.9-1'e bağlı)
- `src/core/notifications/vaccineAlarms.ts`, `src/core/notifications/medicationAlarms.ts`
- `src/components/MedicalDisclaimer.tsx`

**Düzenlenecek dosyalar**

| Dosya | Yapılacak |
|---|---|
| `src/core/modules/catalog.ts`, `src/core/modules/types.ts` | `vaccines`, `medication`, `growth` anahtarları ve meta kayıtları silinir; `trackers` eklenir |
| `src/core/navigation/moduleScreens.ts` | Üç ekranın importu ve eşlemesi silinir, `TrackersScreen` bağlanır |
| `src/core/api/endpoints.ts`, `src/core/api/modules.ts` | `vaccineService`, `growth*` ve `medication*` servisleri silinir |
| `src/screens/HomeScreen.tsx` | `vaccineService.remindMissing` çağrısı ve kart/akıştaki `medication` dalları kaldırılır |
| `src/modules/timeline/TimelineScreen.tsx` | `medication` türü ve filtresi kaldırılır |
| `src/core/notifications/scheduler.ts` | `vaccine`/`medication` türleri, `VACCINE_CHANNEL_ID`, `vaccineContent`, `cancelVaccineAlarms`, 💉/💊 emoji eşlemeleri kaldırılır. Aşı alarmının **altyapısı** (tarih + saat + `notification_offsets` → yerel alarm) `tracker` türüne dönüştürülerek korunur (§6.5) |
| `src/core/notifications/{alarmPlan,foregroundAlerts,inboxFormat,soundCatalog,taskNotice,useNotificationStore}.ts` | `vaccine`/`medicine` dalları ve sesleri kaldırılır |
| `src/components/NotificationSheet.tsx` | `vaccine` rengi kaldırılır |
| `src/modules/tasks/TasksScreen.tsx`, `src/modules/tasks/taskFormat.ts` | `medicine` ve `vaccine` görev tipleri kaldırılır. Kalanlar: `formula_prep`, `breast_milk_feed`, `care`, `custom` |
| `src/modules/reminders/RemindersScreen.tsx` | `medicine`, `vaccine`, `doctor` kategorileri ve "N aşı uyarısı" sayacı kaldırılır |
| `src/modules/babies/BabyForm.tsx`, `src/modules/babies/BabiesScreen.tsx`, `src/components/BabyBar.tsx`, `src/core/utils/age.ts`, `src/core/types.ts`, `src/core/stores/useBabyStore.ts` | Kan grubu, prematüre/gebelik haftası, düzeltilmiş yaş ve baş çevresi kaldırılır. Profilde yalnızca ad, cinsiyet, doğum tarihi/saati ve fotoğraf kalır |
| `src/modules/diaper/DiaperScreen.tsx` | Pişik ve krem alanları, uyarı kartı ("hekime danış") ve özet satırı kaldırılır |
| `src/modules/solid/SolidScreen.tsx`, `src/modules/solid/labels.ts` | `allergic` seçeneği ve alerji kartı kaldırılır; tepki seçenekleri Sevdi / Nötr / Sevmedi olur |
| `src/modules/reports/ReportsScreen.tsx` | Pişik metriği kaldırılır |
| `src/components/Icon.tsx` | `vaccines`, `medication`, `taskMedicine`, `taskVaccine`, `doctor`, `growth` ikonları silinir; tracker için **nötr** ikonlar eklenir (şırınga/hap/stetoskop eklenmez) |
| `src/core/theme/index.ts` | `moduleTint.vaccines/medication/growth` yerine `moduleTint.trackers` |
| `src/core/db/index.ts` (SQLite) | Yerel önbellekteki aşı/ilaç/ölçüm tabloları ve bebek tablosundaki tıbbi sütunlar için bir **temizlik migrasyonu**: tablolar `DROP`, satırlarda sütunlar `NULL` |
| `src/core/sync/refreshAll.ts` | Silinen uçların senkronu kaldırılır, `trackers` eklenir |
| `src/screens/SettingsScreen.tsx`, `src/components/AccountDrawer.tsx`, `src/core/pages/` | "sağlık / tıbbi" metinleri taranır |
| `app.json` | `versionCode` 4 → 5, `version` 1.0.0 → 1.0.1 |

**Cihazda kalan izler (güncelleme sonrası ilk açılış).** Bir kerelik
"geçiş" adımı şunları yapar:

1. Zamanlanmış `vaccine` ve `medication` türündeki yerel bildirimleri iptal eder.
2. `vaccines_v2` kanalını ve varsa ilaç kanalını `Notifications.deleteNotificationChannelAsync` ile siler.
3. Bildirim gelen kutusundaki `vaccine` türü kayıtları temizler.

## 6.3. Kaldırma envanteri — Backend (`C:\wamp64\www\bebektakip`)

**Silinecek:** `src/routes/v1/vaccines.ts`, `src/routes/v1/growth.ts`,
`src/routes/v1/medication.ts`, `src/services/vaccines.ts`,
`src/lib/medication.ts`, `src/lib/medication.test.ts`.

**Düzenlenecek**

- `src/routes/v1/index.ts`: üç router'ın kaydı (satır 20–22 ve 179–184) kaldırılır, `trackers` router'ı eklenir. Eski uçlar silindikten sonra **404** döner. Eski sürümle kalmış istemci 404'ü hata olarak değil "modül yok" olarak ele almalı; mevcut istemcide bu davranış doğrulanmalı.
- `src/routes/v1/babies.ts`: `blood_type`, `is_premature`, `gestational_age_weeks`, `head_circumference_cm` girdi olarak **kabul edilmez** ve yanıtta **döndürülmez**.
- `src/routes/v1/records.ts`: diaper için `rash_status`/`cream_applied`, solid için `allergic` reddedilir.
- `src/routes/v1/tasks.ts`: `medicine` ve `vaccine` tipleri doğrulamada reddedilir.
- `src/routes/v1/reminders.ts`: `medicine`, `vaccine`, `doctor` kategorileri reddedilir.
- `src/routes/v1/timeline.ts`: `TIMELINE_KINDS` listesinden `medication` çıkarılır.
- `src/routes/v1/notifications.ts`, `src/services/notifications.ts`: `NotificationType` ve hedef modül listesinden `vaccine`/`vaccines` çıkar, `tracker`/`trackers` eklenir.
- `src/services/activity.ts`: `vaccine`, `growth`, `medication` varlıkları çıkar, `tracker` eklenir.
- `src/services/reportSummary.ts`: `rash_count` ve `worst_rash_status` kaldırılır.
- `src/lib/alarms.ts` ve `src/lib/mailer.ts`: aşı/ilaç dalları kaldırılır.
- `src/site/index.html`: başlık, meta, og/twitter açıklamaları ve özellik kartları "günlük bakım rutini ve aile planlama" diliyle yeniden yazılır.

**Veritabanı — yeni migration (ör. `030_remove_health_features.sql`)**

1. Öncesinde `backups/` altına tam yedek alınır.
2. `DROP TABLE` sırası: `medication_doses`, `medications`, `baby_vaccines`, `vaccine_definitions` (ulusal aşı takviminin 41 satırlık tohum verisi de gider), `growth_measurements`.
3. `DELETE FROM modules WHERE module_key IN ('vaccines','medication','growth')`
4. `UPDATE babies SET blood_type=NULL, is_premature=0, gestational_age_weeks=NULL, head_circumference_cm=NULL`. Sütunlar ikinci bir migration'da `DROP COLUMN` ile silinir; önce eski istemciler emekliye ayrılır.
5. `UPDATE diaper_records SET rash_status='none', cream_applied=0`, solid kayıtlarında `allergic` → `neutral`. Gerçek tablo adları migration 004/010'dan teyit edilecek.
6. Önce `tasks` tablosunda `task_type IN ('medicine','vaccine')` olan satırlar `custom` yapılır, sonra ENUM'dan bu iki değer çıkarılır. `reminders.reminder_type` için de aynı yapılır: `medicine/vaccine/doctor` → `custom`.
7. `notifications` tablosunda `type='vaccine'` satırları silinir.
8. `activity_log.entity` ENUM'u güncellenir: eski değerli satırlar önce silinir.

> **Veri kaybı uyarısı:** Uygulama henüz yayında olmadığı için canlıda yalnızca
> test verisi beklenir. Bu yine de migration'dan önce canlıda sayılarla
> doğrulanmalı. Gerçek kullanıcı verisi çıkarsa "aşı kayıtlarını yeni takip
> sistemine taşı" seçeneği değerlendirilir (§6.9-3).

## 6.4. Kaldırma envanteri — Yönetim paneli

- `src/routes/admin/index.ts` (satır ~393–440): pano istatistiklerindeki "İlaç kaydı" / `medication_count` sorguları kaldırılır. Yerine "Takip sistemi" ve "Takip öğesi" sayıları gelir.
- `/admin/modules`: silinen üç modül tablodan kalkar. Kod tarafında başka bir şey gerekmez, liste `modules` tablosundan geliyor. `trackers` satırı migration ile eklenir, aktif/pasif anahtarı panelden yönetilir.
- **Panele aşı kütüphanesi veya hazır takip şablonu yönetimi EKLENMEZ.** İstenen kural "sistemde kayıtlı bir aşı adı olmasın". Panelden şablon girilebilseydi bu kural yönetim tarafından kolayca delinirdi.
- `/admin/pages`: gizlilik politikası ve kullanım şartlarındaki (`modules_doc/kullanim-sartlari.md`) aşı, ilaç ve sağlık verisi ifadeleri taranıp güncellenir.

## 6.5. Yeni modül: "Takip Sistemi Kur" (`trackers`)

### Kavram

İçi boş, genel amaçlı bir **tarihli kontrol listesi / takvim**. Ebeveyn:

1. **"Takip Sistemi Kur"** düğmesine basar ve sisteme bir isim verir (ör. "Aşı Takibi", "Diş Çıkarma", "Kreş Hazırlığı").
2. Bu sistemin içine **öğeleri** tek tek ekler. Her öğenin **adı serbest metindir** ve ebeveyn tarafından yazılır; **tarih** ve isteğe bağlı **saat** girer.
3. Tarihi gelen öğe için bildirim alır, öğeyi "Yapıldı" veya "Atlandı" olarak işaretler.

Uygulama hiçbir öğe adı, takvim, tıbbi alan (doz, doktor, yan etki, yer) veya
sağlık kategorisi **önermez ve içermez**. Konu ne olursa olsun alanlar ve
davranış aynıdır.

### Kullanıcı akışı (ekranlar)

1. **Takiplerim** (modül ana ekranı, ızgaradaki kutudan açılır). Liste kartlarında sistem adı, "3/8 tamamlandı", sıradaki öğe ve tarihi, ilerleme çubuğu görünür. Hiç sistem yoksa boş durum gösterilir ve tek büyük **"Takip Sistemi Kur"** düğmesi olur.
2. **Takip Sistemi Kur** (alt sayfa) şu alanları içerir:
   - **Ad**: zorunlu, en fazla 60 karakter.
   - **Renk ve ikon**: nötr bir setten seçilir.
   - **Not**: opsiyonel.
   - **Varsayılan hatırlatma**: hiç / aynı gün / 1 gün önce / 1 hafta önce (çoklu seçim).

   Kaydedince doğrudan sistemin detayına gidilir ve ilk öğeyi ekleme formu açılır.
3. **Sistem detayı (takvim görünümü)**: öğeler tarihe göre sıralı, "Yaklaşan", "Geciken" ve "Tamamlanan" grupları ile listelenir. Sağ üstte "Öğe ekle" düğmesi ve menü (düzenle / arşivle / sil) bulunur.
4. **Öğe ekle/düzenle** formunda şunlar var:
   - **Öğe adı**: zorunlu, serbest metin, 120 karakter.
   - **Tarih**: zorunlu. **Saat** opsiyonel. İkisi için de `DateTimeField` kullanılır.
   - **Not**: opsiyonel.
   - **Hatırlatma**: sistem varsayılanını devralır, öğe bazında değiştirilebilir.
   - **Sorumlu aile üyesi**: opsiyonel.

   **"Kaydet ve yenisini ekle"** düğmesi takvimi art arda girmeyi hızlandırır. Bir önceki öğenin tarihi yeni formda ön dolu gelir.
5. **Öğe işaretleme**: listede kaydırma ya da dokunma ile "Yapıldı" işaretlenir (tarih ve saat otomatik, düzenlenebilir), "Atlandı" seçilebilir veya işaret geri alınabilir.

**Bilerek v1'e alınmayanlar:**

- Tekrarlayan öğeler. Bu iş için "Hatırlatıcılar" modülü zaten var.
- Hazır şablonlar.
- Doğum tarihine göre "ay" ile tarih hesaplama. Bu, ulusal aşı takvimini yeniden icat etmeye çok yaklaşır.
- Dosya veya fotoğraf eki.

**Metin ve örnek kuralı:** Form yer tutucuları ve onboarding örneklerinde
"Aşı", "İlaç" ve "Doktor" kelimeleri **kullanılmaz**. Bunun yerine örneğin "Ör.
Diş çıkarma, Kreş hazırlığı, İlk kelimeler" yazılır. Kullanıcı aşı takibi kurmak
isterse adı kendisi yazar. Kullanıcının yazdığı metin uygulamanın sunduğu bir
özellik değil, kullanıcı içeriğidir. Ekran görüntüsü ve mağaza açıklamasında da
yalnızca nötr örnekler kullanılır.

### Veri modeli (backend, migration ör. `031_trackers.sql`)

```sql
CREATE TABLE trackers (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sync_uuid     CHAR(36)        NOT NULL UNIQUE,
  baby_id       BIGINT UNSIGNED NOT NULL,
  name          VARCHAR(60)     NOT NULL,          -- kullanıcının yazdığı ad
  color         VARCHAR(16)     NULL,              -- tema paletinden anahtar
  icon          VARCHAR(32)     NULL,              -- Icon.tsx'teki nötr set
  note          VARCHAR(500)    NULL,
  default_offsets JSON          NULL,              -- [0, 1440, 10080] dk
  sort_order    SMALLINT        NOT NULL DEFAULT 0,
  archived_at   DATETIME(3)     NULL,
  created_by    BIGINT UNSIGNED NOT NULL,
  updated_by    BIGINT UNSIGNED NULL,
  created_at / updated_at / deleted_at  (diğer modüllerle aynı desen)
  KEY ix_tracker_baby (baby_id, archived_at, sort_order),
  FK baby_id → babies(id) ON DELETE CASCADE
);

CREATE TABLE tracker_items (
  id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sync_uuid        CHAR(36)        NOT NULL UNIQUE,
  tracker_id       BIGINT UNSIGNED NOT NULL,
  baby_id          BIGINT UNSIGNED NOT NULL,       -- yetki/sorgu kısayolu
  title            VARCHAR(120)    NOT NULL,       -- serbest metin
  planned_date     DATE            NOT NULL,
  planned_time     TIME            NULL,
  status           ENUM('pending','done','skipped') NOT NULL DEFAULT 'pending',
  done_at          DATETIME(3)     NULL,
  done_by          BIGINT UNSIGNED NULL,
  assigned_user_id BIGINT UNSIGNED NULL,
  note             VARCHAR(500)    NULL,
  notification_offsets JSON        NULL,           -- NULL = sistem varsayılanı
  tz_offset_min    SMALLINT        NOT NULL DEFAULT 180,
  created_by / updated_by / created_at / updated_at / deleted_at
  KEY ix_item_tracker_date (tracker_id, planned_date),
  KEY ix_item_baby_status (baby_id, status, planned_date),
  FK tracker_id → trackers(id) ON DELETE CASCADE
);

INSERT INTO modules (module_key, title, description, icon, is_core, default_on, sort_order)
VALUES ('trackers', 'Takip Sistemi Kur', 'Kendi takvimini ve kontrol listeni oluştur', 'trackers', 0, 1, 15);
```

Tasarım notları:

- `baby_vaccines` tablosundaki `status = upcoming/delayed` değerleri **saklanmaz**, okurken tarihten hesaplanır. Saklı durum ile takvim zamanla birbirinden kopar.
- `vaccine_definition_id` gibi bir "tanım/kütüphane" tablosu **yoktur**. Kural ("sistemde kayıtlı ad olmasın") şemada da korunur.
- Sınırlar (kötüye kullanım ve performans için) uygulama katmanında uygulanır: bebek başına en fazla 30 aktif sistem, sistem başına en fazla 300 öğe.

### API (`/api/v1`, diğer modüllerle aynı yetki deseni)

| Uç | Açıklama |
|---|---|
| `GET  /babies/:babyId/trackers` | Sistemler + özet (toplam / tamamlanan / sıradaki öğe) |
| `POST /babies/:babyId/trackers` | Sistem oluştur (`sync_uuid` ile idempotent) |
| `PATCH /trackers/:id`, `DELETE /trackers/:id` | Düzenle / arşivle / yumuşak sil |
| `GET  /trackers/:id/items?from=&to=` | Öğeler |
| `POST /trackers/:id/items` | Tek öğe **veya dizi** (toplu ekleme, tek işlemde) |
| `PATCH /tracker-items/:id`, `DELETE /tracker-items/:id` | Düzenle / sil |
| `POST /tracker-items/:id/complete`, `POST /tracker-items/:id/skip`, `POST /tracker-items/:id/reopen` | Durum geçişleri |
| `GET  /babies/:babyId/tracker-items/upcoming?days=30` | Ana sayfa ve zamanlayıcı için yaklaşanlar |

- Yetki: bebek üyeliği ve rol kontrolü (görüntüleyici yazamaz). Diğer modüllerdeki `canEdit` deseniyle aynıdır.
- Her yazma işlemi `activity_log`'a `entity='tracker'` olarak düşer. Aile üyelerine "X, Y sistemine bir öğe ekledi / tamamladı" bildirimi `services/notifications.ts` ile `type='tracker'` olarak gider.
- Doğrulama: ad ve başlık kırpılır, boş bırakılamaz, uzunluk sınırları uygulanır, HTML girilemez (`pages.ts`'teki disipline benzer şekilde düz metin).

### Mobil mimari

- Yeni modül klasörü `src/modules/trackers/` şunları içerir: `TrackersScreen.tsx` (liste), `TrackerDetailScreen.tsx`, `TrackerFormSheet.tsx`, `TrackerItemFormSheet.tsx`, `trackerFormat.ts` (tarih gruplama ve "geciken" hesabı; React'siz, test edilebilir).
- Kataloğa meta eklenir (`catalog.ts`) ve `moduleScreens.ts`'e bağlanır. AGENTS.md gereği navigasyonda ve ana ekranda elle değişiklik gerekmez. Detay ekranı stack'e ek rota olarak eklenir.
- Servis ve önbellek `src/core/api/endpoints.ts`'e `trackerService` olarak eklenir. Diğer modüllerdeki gibi SQLite önbelleği ve `sync_uuid` ile çevrimdışı yazma kuyruğu kullanılır. `refreshAll.ts`'e eklenir.
- **Bildirimler:** Silinen aşı alarmı hattı (`scheduler.ts` içinde tarih + saat + `notification_offsets` → yerel alarm, ufuk sınırı, "pending" filtresi) **`kind: 'tracker'`** olarak yeniden kullanılır. Ayrıntılar:
  - Yeni kanal: `trackers_v1`, adı "Takip hatırlatmaları".
  - Bildirim başlığı: `${tracker.name} · ${item.title}`. Gövde: tarih ve saat. Emoji kullanılmaz.
  - Saat girilmemişse alarm varsayılan olarak 09:00'a kurulur.
  - Öğe tamamlanınca, silinince veya tarihi değişince ilgili alarmlar iptal edilip yeniden planlanır.
  - Toplam alarm bütçesi mevcut planlayıcının sınırını paylaşır (iOS 64).
- **Reklam:** Kayıt düğmeleri zaten `withSaveFeedback()` ile sarılı, elle tetik eklenmez. Öğeyi "Yapıldı" işaretleme işlemi `await` edildikten sonra `showAdAfterAction('complete')` çağrılır.
- **Ana sayfa / Günlük Akış:** Ana sayfaya v1'de ayrı kart eklenmez, modül ızgaradaki kutusuyla görünür. Tamamlanan öğeler Günlük Akış'a `kind='tracker'` satırı olarak düşer; backend'de `TIMELINE_KINDS`'e eklenir.
- **Hızlı kayıt sayfası:** v1'de dışarıda kalır, çünkü "hangi sistem?" seçimi ekstra adım ister.
- **Aile paylaşımı:** Sistemler bebeğe bağlıdır, o bebeğin tüm üyeleri görür. "Sorumlu üye" seçilen öğenin bildirimi önce o kişiye gider.

### Kabul kriterleri

1. Temiz kurulumda uygulamanın hiçbir ekranında, bildiriminde, bildirim kanalı adında ve ikonunda "aşı, ilaç, doktor, alerji, pişik, kan grubu, prematüre, baş çevresi, sağlık, tıbbi" ifadeleri geçmez. Kaynak kodda `grep` ile doğrulanır; kullanıcı içeriği bunun dışındadır.
2. Eski uçlar (`/vaccines*`, `/growth*`, `/medication*`) 404 döner. Veritabanında ilgili tablolar ve `vaccine_definitions` tohum verisi yoktur.
3. Kullanıcı "Aşı Takibi" adında bir sistem kurup içine kendi yazdığı adlarla ve tarihlerle 5 öğe ekleyebilir, tarih geldiğinde bildirim alır, öğeyi "Yapıldı" olarak işaretleyebilir. Diğer aile üyesi aynı listeyi görür.
4. Uygulama çevrimdışıyken öğe eklenebilir; bağlantı gelince eşlenir ve yinelenmez (`sync_uuid`).
5. Yönetim panelinde `trackers` modülü pasife alınınca ızgaradan ve navigasyondan kalkar, planlanmış bildirimleri iptal edilir.
6. Lint (`npx expo lint`), tip kontrolü (`npx tsc --noEmit`) ve backend testleri geçer. `trackerFormat.ts` için birim testi `scripts/tests/` altına eklenir.

## 6.6. Önerilen uygulama sırası

1. **Backend:** yedek alınır, sonra `030_remove_health_features.sql` (kaldırma) ve `031_trackers.sql` (yeni tablolar + modül satırı) yazılır. Router ve servis silinir, `trackers` router'ı eklenir, doğrulama güncellenir, testler çalıştırılır.
2. **Yönetim paneli:** pano istatistikleri güncellenir, `/admin/pages` metinleri temizlenir.
3. **Mobil — kaldırma:** §6.2'deki dosyalar silinir ve düzenlenir, ilk açılış temizlik adımı eklenir.
4. **Mobil — yeni modül:** `src/modules/trackers/`, servis, SQLite önbelleği, scheduler `tracker` türü ve ikonlar eklenir.
5. **Metin taraması:** uygulama, tanıtım sitesi (`src/site/index.html`), gizlilik ve kullanım şartları. Ardından kabul kriteri 1'deki grep çalıştırılır.
6. **Dokümantasyon:** `TEKNIK_DOKUMAN.md` güncellenir. §22'deki aşı, gelişim ve ilaç sözleşmeleri kaldırılır, `trackers` sözleşmesi eklenir, §12 bildirim mimarisi güncellenir. AGENTS.md'deki modül listesi de güncellenir.
7. **Sürüm:** `app.json` → `versionCode: 5`, `version: "1.0.1"`. Yerel imzalı `.aab` derlenir (`npm run build:android`). Bölüm 4'teki Play Console kontrol listesi uygulanır.

## 6.7. Etkilenen ama değişmeyecek yapı taşları (yeniden kullanım)

- `DateTimeField` (tarih/saat), `withSaveFeedback` (kayıt geri bildirimi + reklam), `Icon.tsx` sözlüğü, modül kataloğu ve `/modules` aktiflik akışı.
- `scheduler.ts` içindeki tarih bazlı alarm planlama mantığı (aşıdan devralınır).
- Bebek üyelik ve rol yetki katmanı, `activity_log`, bildirim merkezi (`notifications` tablosu).

## 6.8. Riskler

- **Kullanıcı içeriği yine de tıbbi olabilir.** Google'ın ölçütü uygulamanın sunduğu işlevdir. İçi boş, genel amaçlı bir takvim kullanıcı ne yazarsa yazsın sağlık özelliği sayılmaz; ancak bunun korunması için uygulamanın **hiçbir yerde** aşıyı önermemesi, örneklememesi, aşıya özgü alan (doz, yan etki, doktor) sunmaması ve mağaza ekran görüntülerinde bu kullanımı göstermemesi şarttır.
- **Eski APK'lar:** Kapalı testte eski sürümü kullanan cihazlar 404 alır. İstemci bu durumda çökmemeli; bu davranış elle test edilmeli.
- **Bildirim kanalı kalıntısı:** Silinmezse cihaz ayarlarında "Aşı hatırlatmaları" kanalı görünmeye devam eder. §6.2'deki ilk açılış adımı bu yüzden zorunlu.
- **Geri dönüş:** `DROP TABLE` geri alınamaz. Yedek alınmadan canlıda çalıştırılmamalı.

## 6.9. Geliştirmeye başlamadan netleşmesi gereken kararlar

1. **Gelişim Takibi (`growth`) da tamamen kaldırılsın mı?** Öneri: evet. Alternatif olarak yalnızca baş çevresi ve grafik kaldırılır, kilo ve boy kalır; ancak bu ara yol inceleme riskini taşımaya devam eder.
2. **Hatırlatıcılar ve görevler** kategorisindeki "Etkinlik / Diğer" seçenekleri, "Doktor kontrolü" ihtiyacını karşılamak için yeterli kabul ediliyor mu? Öneri: evet, ek kategori açılmasın.
3. **Canlıda gerçek aşı veya ilaç kaydı varsa** bunlar yeni sisteme mi taşınsın, silinsin mi? Öneri: önce sayı kontrolü yapılsın. Test verisiyse silinsin; gerçek veriyse "Aşı Takibi" adında bir tracker'a dönüştürülsün. Ancak bu, sistemin kendisinin aşı adı yazması anlamına gelir ve §6.5'teki kurala aykırıdır. Bu yüzden ancak kullanıcı onayıyla, uygulama içinden yapılmalı.
4. Modülün ızgaradaki adı **"Takip Sistemi Kur"** mu kalsın, yoksa ızgarada **"Takiplerim"**, içerideki düğmede "Takip Sistemi Kur" mu olsun? Öneri: ikincisi, çünkü ızgarada eylem değil yer adı daha doğal okunur.

---

# Durum (11 Aralık 2026)

Kod tarafı **tamamlandı** (mobil + backend + panel + site metni), henüz
commit edilmedi ve canlıya dağıtılmadı. Teknik ayrıntı:
`TEKNIK_DOKUMAN.md` §0.1, §22.12 (Takip Sistemi), §24 (Hesap Silme). Yayın
adımları: `modules_doc/yayina-cikis-android.md`.

## Yapılanlar

| Madde | Durum |
|---|---|
| §3.1 Aşı modülü, görev türleri `medicine`/`vaccine` | ✅ Gizlenmedi, **silindi** (uygulama, API, tablolar — göç `030`) |
| §3.2 Bebek profili tıbbi alanları | ✅ Kan grubu, prematüre/gebelik haftası, baş çevresi, düzeltilmiş yaş kaldırıldı (sütunlar düşürüldü). Doğum kilosu/boyu da arayüzden kalktı; **sunucuda sütun ve API alanı duruyor** |
| §3.3 Bez pişik/krem, ek gıda `allergic` | ✅ Sütunlar düşürüldü; tepki Sevdi / Nötr / Sevmedi |
| §3.4 Hatırlatıcı kategorileri `medicine`/`vaccine`/`doctor`, bildirim metinleri | ✅ Eski satırlar `custom`'a taşındı |
| §3.5 Metin taraması, sürüm | ✅ `version` 1.0.1, `versionCode` 5, iOS `buildNumber` 2 |
| §5 Adım 1–4 | ✅ Adım 5 (imzalı `.aab`) **derlenmedi** |
| §6.1 İlaç ve gelişim modülleri, `vaccines_v2` kanalı, site metni, `MedicalDisclaimer` | ✅ Hepsi kaldırıldı; kanal ve eski bildirimler açılışta `legacyCleanup.ts` ile silinir |
| §6.5 Takip Sistemi | ✅ Göç `031` + `032`, uçlar, ana ekran bölümü, detay ekranı, bildirim kanalı `trackers_v1`, MDI ikon seçici + iki tarafta aynı sağlık ikonu yasak listesi |
| §6.9-1 Gelişim de kaldırılsın | ✅ Evet |
| §6.9-2 Ek kategori açılmasın | ✅ Açılmadı |
| §6.9-4 Ad | "Takip Sistemi" (ızgarada kutu yok, ana ekranda kendi bölümü) |
| Ek: Hesap silme (Play zorunluluğu) | ✅ Uygulama içi + `/hesap-silme` sayfası |
| Ek: Yasal metinler | ✅ `sozlesmeler.md` → göç `033`, onay sürümü 3 |

**§6.5 planından bilinçli sapmalar:** arşivleme ve "sorumlu aile üyesi" v1'e
alınmadı; takip öğeleri Günlük Akış'a ve aile bildirim kutusuna düşmüyor;
modül çevrimiçi çalışıyor (SQLite önbelleği / yazma kuyruğu yok); ikonlar
sabit nötr set yerine kütüphaneden aranıyor.

## Senden beklenenler

1. **Canlıya dağıtım** — önce tam veritabanı yedeği, sonra sunucu kodu ve
   `npm run migrate` (**030 → 031 → 032 → 033**). 030 geri alınamaz;
   çalıştırmadan önce canlıdaki aşı/ilaç/ölçüm satır sayısına bak (§6.9-3).
   Mobil paket ancak bundan **sonra** yayınlanmalı.
2. **Commit** — iki depo da (`C:\bebektakip`, `C:\wamp64\www\bebektakip`).
3. **Derleme** — `npm run build:android`, `.aab`'ı
   `dist\bebiqa-1.0.1-vc5.aab` olarak kopyala.
4. **Play Console formları** — Sağlık uygulamaları beyanı "sağlık özelliği
   yok"; kategori Ebeveynlik; Veri güvenliği'nden "Health info" çıkar;
   hesap silme URL'i `https://www.bebiqa.app/hesap-silme`; ret ekranından
   yeniden gönder (`yayina-cikis-android.md` §8.1, §8.6, §8.7).
5. **Mağaza metinleri ve ekran görüntüleri** — hazır metinler
   `yayina-cikis-android.md` §7.1; eski görsellerin hepsini sil, 1.0.1'den
   yeniden çek (§7.2). `dist\surum-notlari.txt` hâlâ "ilaç ve aşı takibi"
   diyor — §7.4'teki metni kullan.
6. **Site görselleri** — `C:\wamp64\www\bebektakip\src\site\assets\shots\ana-ekran.webp`
   ve `src\site\assets\bebiqa-og.jpg` hâlâ kaldırılan özellikleri gösteriyor;
   yeni ana ekrandan yeniden üret.
7. **Yayın sonrası kontrol** — `yayina-cikis-android.md` §10 (yeniden onay
   penceresi, Takip Sistemi bildirimi, hesap silme, eski aşı kanalının
   yokluğu).
