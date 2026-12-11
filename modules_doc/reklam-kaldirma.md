# Reklamları Kaldır — aylık abonelik (ANALİZ)

> Durum: **analiz / uygulamaya hazır**. Kod yazılmadı. (26 Kasım 2026)
>
> İlgili: `modules_doc/Reklam.md` (reklam sisteminin kendisi),
> `TEKNIK_DOKUMAN.md` §7.6 (panel → `ad_settings`), §23 (`adService`).

Hedef: hesap panelindeki **Ayarlar**'ın altına bir satır, oradan açılan sade
bir sayfa, sayfada tek bir düğme — basınca aylık abonelik başlatılıyor ve o
hesapta reklamlar kapanıyor.

---

## 0. Kapsam ve kararlar

| Karar | Değer |
|---|---|
| Ürün | **Otomatik yenilenen aylık abonelik** |
| Fiyat | **99 ₺ / ay, vergi hariç** — Console'a girilen değer 99; kullanıcı vergi eklenmiş tutarı görür (§1.3) |
| Android ödeme | **Google Play Faturalandırma** — kullanıcı Google hesabındaki kartıyla (Google Pay), Play bakiyesiyle ya da operatör faturasıyla öder |
| iOS | **Ertelendi.** Kütüphane seçimi değişmiyor, StoreKit işi sonraki faza (§10 adım 13) |
| Duraklatma (pause) | **Kapalı.** Kullanıcının tek seçeneği iptal (§1.2) |
| Anlık bildirim (RTDN) | **Birinci fazda kurulacak**, günlük doğrulama emniyet ağı olarak kalacak (§2.4) |
| Sanal POS / kendi ödeme sayfamız | **Yok** |
| "Ömür boyu" ifadesi | **Kullanılmayacak** |
| Panelden elle hak verme | **Olacak** (§3) |
| Sayfanın üst görseli (banner) | **Özgün tasarım** — referans ekran görüntüsü taklit edilmeyecek (§6.1) |

### 0.1 Ürün tipi değişti — bu dokümanın önceki sürümüne göre

Fiyat aylık olunca ürün, mağazalarda **tamamen farklı bir ürün tipine**
dönüşüyor. Önceki sürüm tek seferlik, tüketilemez bir ürüne göre yazılmıştı.
Değişenler:

| | Tek seferlik (eski) | **Aylık abonelik (yeni)** |
|---|---|---|
| Play Console nesnesi | One-time product + purchase option | **Subscription → base plan → offer** |
| Hak süresi | Kalıcı | **Süreli**, her ay yenileniyor |
| Doğrulama ucu | `purchases.products:get` | **`purchases.subscriptionsv2:get`** |
| Onaylama | Her satın almada | **Yalnızca ilk satın almada** (yenilemeler onaylanmaz) |
| İptal / ödeme hatası | Yok | **Var** — ödemesiz dönem, hesap beklemesi, duraklatma |
| RTDN (anlık bildirim) | Opsiyoneldi | **Pratikte zorunlu** (§2.4) |
| Ekrandaki beyan | "Tek seferlik ödeme" | **"Aylık abonelik, istediğin zaman iptal et"** |

> Madde listesindeki **"Tek seferlik ödeme, abonelik değil"** satırı
> değişmek zorunda: artık yanlış beyan olur ve Google'ın abonelik
> politikasında bu doğrudan ihlal örneği olarak geçiyor. Diğer üç madde
> aynı kalıyor.

### 0.2 Neden mağaza dışı ödeme yok

Google Play Ödemeler politikası, uygulama içinde satılan dijital içerik için
Play Faturalandırma'yı zorunlu kılıyor ve **örnek olarak birebir bizim
ürünümüzü** veriyor: *"app functionality or content (such as **an ad-free
version of an app** …)"*. Politikanın 4. bölümü ayrıca kullanıcıyı uygulama
içinden başka bir ödeme yöntemine **yönlendirmeyi de yasaklıyor** — "isterseniz
siteden kartla ödeyin" bağlantısı bile konulamaz.

Kullanıcı deneyimi açısından kayıp yok: Play'in ödeme ekranı zaten kartı kabul
ediyor. Fark eden tek şey ekranı Google'ın çizmesi ve komisyonu kesmesi.

---

## 1. ADIM 1 — Google Pay ile ödeme alma (Play aboneliği)

İlk ve en kritik adım. Diğer her şey bunun üzerine kuruluyor.

### 1.1 Kullanıcı ne görecek

```
Reklamları Kaldır sayfası → [ Aboneliği Başlat · 99 ₺/ay ]
   ↓
Google Play ödeme sayfası açılır (bizim çizmediğimiz, sistem ekranı)
   • Google hesabına kayıtlı kart        ← "Google Pay ile ödeme" bu
   • Google Play bakiyesi
   • Operatör faturası (operatör destekliyorsa)
   ↓
Parmak izi / PIN onayı → ilk ay tahsil edilir
   ↓
Uygulamaya dönülür, reklamlar o an kesilir
   ↓
Her ay otomatik yenilenir; kullanıcı Play'den iptal edebilir
```

### 1.2 Play Console'da abonelik tanımı

Google'ın kendi ifadesiyle: *"When using Play Console, you need to separately
configure and manage **subscriptions, base plans, and offers** in that order."*

Yol: **Monetize with Play → Products → Subscriptions → Create subscription**

**Abonelik düzeyi:**

| Alan | Değer |
|---|---|
| Product ID | `remove_ads` |
| Name | Reklamsız Bebiqa (en fazla 55 karakter) |
| Description | Panelden gelen metinle tutarlı |
| Benefits | En fazla **4 madde, her biri 40 karakter** — ekrandaki listeyle aynı (§6.2) |

**Base plan** (en az bir tane **zorunlu**, yoksa abonelik kullanıcıya
görünmez):

| Alan | Değer |
|---|---|
| Base plan ID | `monthly` |
| Tip | **Auto-renewing** (Prepaid / Installments değil) |
| Billing period | **Monthly** |
| Fiyat | **99 ₺ vergi hariç**, Türkiye (§1.3) |
| Grace period | Açık, **7 gün** (§7.4) |
| Account hold | Açık (varsayılan; süre 60 gün eksi grace) |
| **Duraklatma (pause)** | **KAPATILACAK** — varsayılan açık geliyor |

Kurallar:

- Product ID: rakam ya da küçük harfle başlar, alt çizgi ve nokta içerebilir,
  en fazla 40 karakter. **Oluşturulduktan sonra değiştirilemez ve yeniden
  kullanılamaz.** `android.test` ile başlayanlar yasak.
- Base plan ID: rakam/küçük harfle başlar, rakam-küçük harf-tire. Etkinleştirme
  sonrası değiştirilemez.
- Product ID ile base plan ID **ayrı alanlar**. Satın alma isteğinde ikisi de
  gerekiyor (§1.7).
- Manifest'te `com.android.vending.BILLING` izni gerekiyor; config plugin
  yazıyor, `AndroidManifest.xml` elle düzenlenmeyecek (AGENTS.md).

**Duraklatma (pause) kapatılacak — karar.** Google'a göre *"All subscriptions
have pause enabled by default"*, yani varsayılanı değiştirmek için Console'da
bilinçli bir adım gerekiyor. Kapatıldığında kullanıcının tek seçeneği iptal
olur; iptal edende de erişim dönem sonuna kadar sürdüğü için (§2.3) kullanıcı
mağdur olmaz. Kod yine de `SUBSCRIPTION_STATE_PAUSED` durumunu ele alacak:
ayar sonradan açılabilir ve daha önce duraklatılmış bir abonelik durabilir —
ele alınmayan bir durum sessizce yanlış hak verirdi.

### 1.3 Fiyat: 99 ₺ **vergi hariç** — karar

Play Console fiyatı vergi hariç alıyor: *"Taxes will be applied automatically
after entering a price."* Karar bu yönde: **Console'a `99` girilecek, vergi
üstüne eklenecek.**

Sonucu bilerek kabul ediyoruz: **kullanıcının göreceği tutar 99 ₺'den
yüksek olacak.** Türkiye'de genel KDV oranı %20 görünüyor — bu oranla
yaklaşık **118,80 ₺** eder — ancak Google'ın uygulama içi satışa uyguladığı
tam oranı birincil kaynaktan doğrulayamadım. Kesin rakam Console'da ürün
oluşturulurken "kullanıcının göreceği fiyat" satırında görünüyor; **kurulum
anında oradan teyit edilecek** ve beklenenden farklıysa bu doküman
güncellenecek.

**Fiyat koda yazılmayacak.** Ekranda mağazadan `fetchProducts()` ile gelen
yerelleştirilmiş fiyat metni gösterilir — hem politika gereği hem de doğru
para birimi ve vergi için. Bu, vergili tutarı ekranda otomatik olarak doğru
gösteren tek yol: koda `99 ₺` yazsaydık ekranla tahsilat tutmazdı.
Dokümandaki taslaklarda geçen "99 ₺/ay" bir **yer tutucudur**.

### 1.4 Kütüphane seçimi

Expo SDK 58'de **resmî bir IAP modülü yok**. Expo'nun kendi kılavuzu iki
kütüphane gösteriyor, ikisini de özellikle önermiyor. SDK 58 API dizininde
faturalandırma başlığı altında hiçbir giriş yok.

| Aday | Sürüm | Değerlendirme |
|---|---|---|
| **`expo-iap`** | **6.5.1** (18 Kas 2026) | **Önerilen.** OpenIAP belirtimine uyan Play Billing + StoreKit sarmalayıcısı. Sunucu tarafı bizde kalır, dışarıya abonelik ödemeyiz, doğrulama kendi API'mizde — mevcut mimariye (panel + açık uç + önbellekli depo) birebir oturur. |
| `react-native-purchases` (RevenueCat) | 11.0.5 | **Yedek plan.** Abonelik durumu yönetimini üstlenmesi bu senaryoda gerçek bir artı; ama hak kaydı yine bizim veritabanımızda duracağı için ikinci bir doğruluk kaynağı olur, üstüne ücret gelir. SDK 58 uyumu tutmazsa buraya dönülür. |

### 1.5 Kurulum

```bash
npx expo install expo-iap
```

`app.json` → `plugins` dizisine `"expo-iap"`.

- **Expo Go'da çalışmaz** — geliştirme derlemesi şart (`npx expo prebuild` +
  `npx expo run:android`). Bizde zaten böyle: AdMob da native.
- **Emülatörde test sınırlı**, fiziksel cihaz gerekiyor.
- Android: `minSdkVersion 23+`, `compileSdkVersion 36+`.

### 1.6 Risk: SDK 58 doğrulanmamış

`expo-iap` dokümanı "Expo SDK 53+" diyor ama **doğrulanmış taban olarak SDK 57
/ React Native 0.86** veriyor. Bizde SDK 58 / RN 0.88 var. Kotlin sürümü için
de yalnızca SDK 57 değeri (`2.1.20`) yazılı.

**Planın ilk doğrulanması gereken maddesi bu.** Başka hiçbir şey yazmadan önce
paket kurulup boş bir ekrandan `initConnection()` + `fetchProducts()` çağrılacak
ve Android derlemesinin ayakta kaldığı görülecek. Kotlin uyuşmazlığında:

```json
["expo-build-properties", { "android": { "kotlinVersion": "<SDK 58 karşılığı>" } }]
```

Çözülemezse yedek plan RevenueCat.

### 1.7 Satın alma akışı — `offerToken` atlanmayacak

```
initConnection()                       ← Android örtük bağlanmıyor;
                                          bağlantısız çağrı `not-prepared`
fetchProducts({ skus: ['remove_ads'], type: 'subs' })
   ↓  (fiyat + offerToken buradan gelir)
requestPurchase({
  type: 'subs',
  request: {
    google: {
      skus: ['remove_ads'],
      subscriptionOffers: [{ sku: 'remove_ads', offerToken }],   ← ŞART
    },
  },
})
   ↓  Google'ın ödeme ekranı
purchaseUpdatedListener → onPurchaseSuccess(purchase)
   ↓
POST /purchases/verify { platform, product_id, purchase_token: purchase.purchaseToken }
   ↓  sunucu subscriptionsv2 ile doğrular → hakkı yazar → MAĞAZAYA ONAY GÖNDERİR
   ↓
useEntitlementStore güncellenir (reklamlar o an kesilir)
   ↓
finishTransaction({ purchase, isConsumable: false })    ← yerel kuyruğu temizler
```

**`subscriptionOffers` neden atlanmıyor:** kütüphane dokümanı net —
*"When omitted, Play uses the first offer returned for the SKU, which may not
be the base plan you intend."* Tek base plan varken bugün sorun çıkarmaz ama
ileride bir indirim teklifi eklendiğinde kullanıcı sessizce yanlış plana
abone olur. `offerToken` her zaman `fetchProducts()` çıktısından alınacak.

`requestPurchase`'ın dönüş değerine güvenilmeyecek: kütüphane *"Do not rely on
this for the actual outcome"* diyor, sonuç `purchaseUpdatedListener` ve
`purchaseErrorListener` üzerinden gelir.

### 1.8 Onaylama (acknowledge) — 3 gün, yalnızca ilk satın alma

Google'ın abonelik yaşam döngüsü sayfasından:

> "If you don't acknowledge a new subscription purchase within **three days**,
> the user automatically receives a refund, and Google Play revokes the
> purchase."

ve

> "You don't need to acknowledge subscription **renewals**."

Yani onay yalnızca ilk satın almada ve yeniden abone olmada gerekiyor; aylık
yenilemelerde gerekmiyor.

**Onay sunucudan gönderilecek, istemciden değil.** Google öneriyor: *"use
`Purchases.subscriptions.acknowledge` from the Google Play Developer API to
reliably acknowledge the purchase from your secure backend."* Gerekçe bizim
için somut: kullanıcı ödeyip uygulamayı hemen kapatırsa ya da ağ koparsa
istemciden gidecek onay hiç gitmez ve üç gün sonra para iade olur.

Sunucu önce `acknowledgementState` okuyup zaten onaylanmış mı diye bakar
(çifte onay hata döndürür). Not: `subscriptionsv2` kaynağında **acknowledge
metodu yok** — durum okuması v2'den, onay v3 `purchases.subscriptions.acknowledge`
ile yapılır.

İstemcideki `finishTransaction({ purchase, isConsumable: false })` yine
çağrılır: yerel işlem kuyruğunu temizliyor. Uygulama o çağrıya yetişemeden
kapanırsa sorun değil — sunucu zaten onayladı, bir sonraki açılışta
`getAvailablePurchases()` işlemi bitmemiş olarak döndürür ve orada kapatılır.

**Doğrulama başarısız olursa** hak verilmez ve **onay gönderilmez**;
onaylanmayan satın alma zaten otomatik iade olur. `consume` yolu
(`consumeAsync`) abonelikte **hiçbir koşulda** kullanılmaz.

### 1.9 Test

- **Lisans testçisi** tanımlanır (Play Console). Google: *"License testers have
  access to test payment methods that avoid charging the testers real money."*
  Vergi hesaplanmaz.
- Test araçları: "Test instrument, always approves" / "always declines" /
  "Slow test card, approves after a few minutes" (→ `PENDING` durumu için).
- Lisans testçisinde onaylanmayan satın alma 3 gün değil **3 dakika** sonra
  iade ediliyor — §1.8'deki onay akışı böylece gerçekten test edilebiliyor.
- Test kanalındaki normal kullanıcılar **gerçekten ücretlendirilir**; yalnızca
  lisans testçileri muaf.
- Google, Play Billing Lab aracını öneriyor.
- **Yenileme hızlandırması** (Google'ın tablosu): aylık abonelikte her test
  dönemi **yaklaşık 5 dakika** ve abonelik **en fazla 6 kez** yenilendikten
  sonra kendiliğinden sona eriyor — yani bir aylık abonelikin tüm yaşam
  döngüsü ~35 dakikada izlenebiliyor. Yenileme, iptal ve hesap beklemesi
  senaryoları bu pencerede denenecek. Süreler Google'ın ifadesiyle
  "approximate"; kesin saniye beklenmeyecek.
- **Testçide duraklatma kapatılamıyor:** "The resubscribe and pause features
  are always enabled in license tester accounts even if they're disabled in
  the Play Console." §1.2'de duraklatma kapatılsa bile test cihazında
  görünecek — `SUBSCRIPTION_STATE_PAUSED` eşlemesinin kodda durmasının bir
  sebebi daha bu.

---

## 2. ADIM 2 — Sunucu: doğrulama, abonelik durumu, hak kaydı

Sunucu: `C:\wamp64\www\bebektakip`

Hak (*entitlement*) **hesaba** bağlanır, cihaza değil: kullanıcı telefon
değiştirdiğinde, uygulamayı silip kurduğunda ya da ikinci cihazdan girdiğinde
aboneliğini kaybetmemeli.

> Kütüphane dokümanının kendi uyarısı: *"Android: Server-side validation is
> **mandatory** for subscription management."* İstemci Android'de bitiş
> tarihini göremiyor bile (§4.1).

### 2.1 Göç: `029_subscriptions.sql`

Mevcut numaralandırmayı sürdürür (son göç `028_pages_in_app.sql`).

**`purchases`** — mağazadan gelen her işlemin ham kaydı (denetim izi):

| Sütun | Tip | Not |
|---|---|---|
| `id` | BIGINT PK | |
| `user_id` | BIGINT FK → `users` | |
| `platform` | ENUM('android','ios') | iOS ertelendi ama sütun şimdiden |
| `product_id` | VARCHAR(80) | `remove_ads` |
| `base_plan_id` | VARCHAR(80) NULL | `monthly` |
| `purchase_token` | VARCHAR(512) | **UNIQUE** — Google bu alanı birincil anahtar olarak öneriyor |
| `linked_purchase_token` | VARCHAR(512) NULL | Yeniden abone olma / plan değişimi (§2.5) |
| `order_id` | VARCHAR(120) NULL | Yalnızca kayıt; **tekillik anahtarı değil** |
| `state` | VARCHAR(48) | `subscriptionsv2`den gelen durum (§2.3) |
| `expires_at` | DATETIME(3) NULL | `lineItems[].expiryTime` |
| `auto_renewing` | TINYINT(1) | |
| `acknowledged_at` | DATETIME(3) NULL | §1.8 onayının gittiği an |
| `verified_at` | DATETIME(3) NULL | Son doğrulama |
| `raw_response` | JSON NULL | Teşhis için |
| `created_at` / `updated_at` | DATETIME(3) | |

`purchase_token` **UNIQUE**: aynı makbuzun iki hesaba hak vermesini engeller.
`orderId` bu iş için kullanılmaz — Google'ın uyarısı: *"not all purchases
generate an orderId."*

**`user_entitlements`** — türetilmiş, hızlı okunan hâl:

| Sütun | Tip | Not |
|---|---|---|
| `user_id` | BIGINT PK FK | |
| `ads_removed` | TINYINT(1) NOT NULL DEFAULT 0 | Tek soruya tek cevap |
| `source` | ENUM('subscription','manual') | |
| `expires_at` | DATETIME(3) NULL | **NULL = süresiz** (yalnızca elle verilen hak) |
| `note` | VARCHAR(255) NULL | Elle verildiyse gerekçe |
| `updated_at` | DATETIME(3) | |

Neden ikinci tablo: istemci her açılışta "reklamsız mıyım" diye soracak, bu
sorgu makbuz tablosunu taramamalı. Ayrıca elle verilen hak (§3) ile abonelikten
gelen hakkın ayrılması gerekiyor — biri bitiş tarihli, diğeri olmayabilir.

### 2.2 Uçlar (`src/routes/v1/purchases.ts`)

| Uç | Kimlik | İş |
|---|---|---|
| `GET /api/v1/purchases/product` | gerekmez | Panelde tanımlı ürün + base plan kimliği, sayfanın açık olup olmadığı (`/ads/config` deseni) |
| `GET /api/v1/entitlements/me` | **gerekir** | `{ ads_removed, source, expires_at, auto_renewing }` |
| `POST /api/v1/purchases/verify` | **gerekir** | `{ platform, product_id, purchase_token }` → doğrula, hak yaz, **mağazaya onay gönder** |
| `POST /api/v1/purchases/restore` | **gerekir** | Elde kalan token listesi → doğrula, hakkı yeniden kur |
| `POST /api/v1/purchases/rtdn` | imzalı | Play'in anlık bildirimleri (§2.4) — ikinci faz |

`/entitlements/me` kimlik doğrulaması **ister** — `/ads/config` ve `/branding`
istemiyordu çünkü sistem geneliydi ve sır içermiyordu; bu kişiye özel.

> Google: *"All developer apps are **required** to support Restore."*
> `/purchases/restore` ve ekrandaki geri yükleme düğmesi isteğe bağlı değil.

### 2.3 Doğrulama ve durum → hak eşlemesi

Doğruluk kaynağı **`purchases.subscriptionsv2.get`** (eski
`purchases.subscriptions.get` kullanımdan kalktı). Google bu ucu *"the source
of truth for subscription management"* diye tanımlıyor.

Kurulum: Google Cloud'da bir **hizmet hesabı**, Play Console'da yetkilendirme,
sunucuda JSON anahtar. Anahtar `.env` ile verilir
(`GOOGLE_PLAY_SA_KEY_PATH`) — bu bir **dağıtım ayarı**, panele konmaz.

Dönen `subscriptionState` değerinin hakka çevrilmesi — **bu tablo kodun
merkezinde durmalı**:

| `subscriptionState` | Anlamı | `ads_removed` |
|---|---|---|
| `SUBSCRIPTION_STATE_ACTIVE` | Abonelik etkin | **evet** |
| `SUBSCRIPTION_STATE_IN_GRACE_PERIOD` | Ödeme alınamadı, Google tekrar deniyor | **evet** — Google: *"the user should retain access"* |
| `SUBSCRIPTION_STATE_CANCELED` | İptal edildi ama dönem bitmedi | **evet**, `expiryTime`a kadar |
| `SUBSCRIPTION_STATE_ON_HOLD` | Hesap beklemesi | **hayır** — Google: *"you should block access"* |
| `SUBSCRIPTION_STATE_PAUSED` | Kullanıcı duraklattı — duraklatma kapalı olduğu için beklenmiyor, yine de ele alınacak (§1.2) | **hayır** |
| `SUBSCRIPTION_STATE_EXPIRED` | Süresi doldu | **hayır** |
| `SUBSCRIPTION_STATE_PENDING` | Kayıt sırasında ödeme bekleniyor | **hayır** |
| `SUBSCRIPTION_STATE_PENDING_PURCHASE_CANCELED` | Bekleyen işlem iptal | **hayır** |

En sık atlanan iki satır **grace period** ve **canceled**: ikisinde de erişim
sürmeli. İptal eden kullanıcının parasını ödediği ayı yaşamadan reklamlarla
karşılaşması, en hızlı kötü yorum alma yolu.

Bitiş zamanı: `lineItems[].expiryTime`. Satın alma token'ı *"valid from
subscription signup until 60 days after expiration"* — eski token'lar bu süre
sonunda sorgulanamaz hâle geliyor.

### 2.4 RTDN — abonelikte artık opsiyonel değil

Tek seferlik üründe "günlük yeniden doğrulama yeter" denebilirdi. Abonelikte
durum her ay, ayrıca iptal/ödeme hatası/duraklatma anlarında değişiyor ve bu
değişimler **uygulama açık değilken** oluyor. Kütüphane dokümanı da aynı şeyi
söylüyor: *"Background renewals: Subscriptions renew when app isn't running.
Use server notifications (RTDN for Android) to track real-time changes."*

Kurulum: Google Cloud Pub/Sub konusu → Play Console'da bildirim adresi →
sunucuda `POST /purchases/rtdn`.

Önemli: bildirim yalnızca "durum değişti" diyor. Google: *"You must call the
Google Play Developer API after receiving Real-time developer notifications to
get the complete status."* Yani her bildirimde `subscriptionsv2:get` çağrılıp
§2.3 tablosu yeniden uygulanacak.

İzlenecek bildirimler:

| # | Tip | Yapılacak |
|---|---|---|
| 4 | `SUBSCRIPTION_PURCHASED` | Yeni abonelik — doğrula, onayla, hak ver |
| 2 | `SUBSCRIPTION_RENEWED` | `expires_at` güncelle (onay gerekmez) |
| 6 | `SUBSCRIPTION_IN_GRACE_PERIOD` | Hak **sürsün**, kullanıcıyı bilgilendir |
| 5 | `SUBSCRIPTION_ON_HOLD` | Hakkı **kapat** |
| 1 | `SUBSCRIPTION_RECOVERED` | Hakkı geri aç |
| 3 | `SUBSCRIPTION_CANCELED` | `auto_renewing = 0`; hak dönem sonuna kadar sürsün |
| 7 | `SUBSCRIPTION_RESTARTED` | Hakkı geri aç |
| 10 | `SUBSCRIPTION_PAUSED` | Hakkı kapat |
| 12 | `SUBSCRIPTION_REVOKED` | Hakkı **hemen** kapat |
| 13 | `SUBSCRIPTION_EXPIRED` | Hakkı kapat |

**Karar: RTDN birinci fazda kurulacak.** İlk sürüm ertelenmiş bir bildirim
akışıyla çıkmayacak — iptal, ödeme hatası ve hesap beklemesi anında
öğrenilecek.

Günlük yeniden doğrulama buna **rağmen** kalacak, emniyet ağı olarak. Pub/Sub
teslimatı garantili değil: bir bildirim düşerse ya da webhook bir süre hata
verirse hak durumu sessizce yanlış kalır. Günlük tarama, kaçan her bildirimi
en geç ertesi gün düzeltir. İkisi birlikte, tek başına hiçbirinin vermediği
bir güvence sağlıyor.

### 2.5 Yeniden abone olma ve plan değişimi

Kullanıcı iptal edip tekrar abone olursa Play yeni bir token veriyor ve
yanıtta **`linkedPurchaseToken`** ile eskisini gösteriyor. Google'ın talimatı:
*"be sure to invalidate the token provided in the `linkedPurchaseToken`."*
Yapılmazsa aynı kullanıcı için iki aktif kayıt oluşur ve hangi tarihin geçerli
olduğu belirsizleşir.

Süresi tamamen dolduktan sonra yeniden abone olmada `linkedPurchaseToken`
gelmiyor — o durumda yeni kayıt zaten bağımsız.

---

## 3. ADIM 3 — Yönetim paneli (`/admin/purchases`)

`/admin/ads` deseninde: `src/routes/admin/purchases.ts` +
`src/views/pages/purchases.ejs`.

**Ayarlar bölümü**

- Ürün kimliği (`remove_ads`) ve base plan kimliği (`monthly`)
- **Satın alma sayfası açık/kapalı** (ana anahtar) — mağaza incelemesi
  sürerken ya da ürün onaylanmamışken sayfayı gizleyebilmek için; aksi hâlde
  yeniden derleme gerekirdi
- Sayfadaki madde metinleri (§6.2)

**Abone listesi**

Kullanıcı, başlangıç, durum (§2.3 tablosundaki değer), bitiş tarihi, otomatik
yenileme açık mı, son doğrulama zamanı.

**Elle reklam kaldırma** — *istenen özellik*

| Alan | Davranış |
|---|---|
| Kullanıcı seç | E-posta ile arama |
| Süre | **Süresiz** (`expires_at = NULL`) ya da bir tarihe kadar |
| Gerekçe | Zorunlu metin → `user_entitlements.note` |
| Kaldır | Elle verilen hakkı geri alma |

**İkinci giriş noktası: `/admin/users` listesi**

Aynı iş kullanıcı listesinden de yapılabiliyor — destek tarafı kullanıcıyı
ararken zaten orada oluyor ve e-postayı kopyalayıp başka bir ekranda yeniden
aramak hem gereksiz bir adım hem de yanlış hesaba hak vermenin en kolay yolu.

| Öğe | Davranış |
|---|---|
| **Reklam** sütunu | `Gösteriliyor` · `Gizli` (+ bitiş ya da "süresiz") · `Abonelik` |
| "Reklamları gizle" | Pencere açar: tarih (varsayılan bir ay) ya da süresiz + zorunlu gerekçe |
| "Reklamları göster" | Kullanıcının **tüm** geçerli elle haklarını geri alır |
| Abonede düğme **yok** | Parasını ödemiş kullanıcının erişimini elle kesmek iade ve şikâyet demek; mağaza zaten bir sonraki doğrulamada hakkı geri yazardı |

Sütun türetilmiş `user_entitlements` tablosundan **okunmuyor**: o satır yalnızca
bir şey yazıldığında tazeleniyor, oysa tarihli bir hak kendiliğinden biter.
Listede "gizli" görünen ama fiilen bitmiş bir hak, paneldeki en yanıltıcı bilgi
olurdu. Durum kaynaklardan **toplu** okunuyor (`adStatesForUsers`): iki sorgu,
karar yine aynı `effectiveEntitlement` ile.

İki giriş noktası da aynı yazma yolunu kullanıyor
(`grantManualEntitlement` / `revokeManualEntitlementsForUser`), yani kural tek
yerde duruyor ve ekranlar birbirinden ayrışamaz.

İki kural:

1. Elle verilen hak `source = 'manual'` ile yazılır. Abonelikten gelen hakla
   karıştırılmaz: RTDN bir abonelik bitirdiğinde **elle verilmiş hak
   silinmemeli**, yoksa destek için verilen hak ilk yenileme hatasında
   kendiliğinden kaybolurdu.
2. Kullanıcıda hem abonelik hem elle hak varsa, ikisinden **geç biten**
   geçerlidir.

---

## 4. ADIM 4 — İstemci: hak deposu ve reklam kapıları

### 4.1 Yeni dosyalar

```
src/core/purchases/
  useEntitlementStore.ts   — hak durumu; SQLite önbellek + /entitlements/me
  purchaseService.ts       — expo-iap sarmalayıcısı
  types.ts
src/core/ads/
  suppression.ts           — tek kapı (§4.2)
src/screens/
  RemoveAdsScreen.tsx
```

`useEntitlementStore` **`useAdSettingsStore` desenini izler**: önce SQLite'tan
çiz (`remote_config_cache` tablosu zaten var), sonra ağdan tazele. Önbellek
anahtarı kullanıcıya bağlı olmalı (`entitlement:<user_id>`) — yoksa aynı
cihazda hesap değiştiren ikinci kullanıcı birincinin hakkını devralırdı.

**Abonelikte önbelleğin bir bitiş tarihi var.** Tek seferlik üründe önbellek
sonsuza kadar geçerliydi; burada değil:

- Önbellekteki `expires_at` geçmişse ve ağ varsa → tazele.
- Ağ yoksa → **3 gün tolerans** tanınır, sonra reklamlar geri gelir.
  Gerekçe: uçakta/çevrimdışı kullanıcıyı anında cezalandırmamak, ama
  çevrimdışı kalarak süresiz bedava kullanımı da mümkün kılmamak.

İstemci tarafında `getActiveSubscriptions()` yalnızca **yardımcı** bilgi:
Android'de `isActive` ve `autoRenewingAndroid` dönüyor ama **bitiş tarihi
dönmüyor**. Kütüphanenin uyarısı: *"Client-side checks can be bypassed. Always
validate with your server for authoritative subscription status."* Karar her
zaman sunucudan gelen `ads_removed` ile verilir.

### 4.2 Reklam kapıları — tek nokta

Reklam **iki ayrı yoldan** çıkıyor; ikisi de kapanmalı.

| Yol | Şu anki kapı | Eklenecek |
|---|---|---|
| Geçiş reklamı | `adService.canShowNow()` ve `showAdAfterAction()` | hak varsa erken `return` |
| Alt banner | `bannerAllowed(config)` — `App.tsx:198` ve `AdBannerBar.tsx:53` | aynı kapı |
| SDK başlatma | `initAds()` | hak varsa **hiç başlatma** |

İki çağrı yeri olduğu için kontrolü elle serpiştirmek yanlış olur — biri
unutulur. Önerilen: `src/core/ads/suppression.ts` içinde tek bir

```ts
export function adsSuppressed(): boolean   // useEntitlementStore'dan okur
```

`bannerAllowed` şu an saf bir fonksiyon; içine depo okuması koymak saflığını
bozar. Daha temizi çağrı yerlerini tek bir yardımcıya indirmek:
`bannerAllowed(config) && !adsSuppressed()` döndüren bir `bannerVisible()`.

`initAds()`'in hiç çağrılmaması ayrıca önemli: reklamsız kullanıcıda AdMob
SDK'sını başlatmak, UMP izin ekranını açmak ve iOS'ta ATT sormak **anlamsız ve
rahatsız edici** olurdu.

**Abonelik bittiğinde ters yön de çalışmalı:** hak kalktığında `initAds()`
çağrılıp reklamlar geri gelmeli. `watchAdSettings()` deseninin aynısı,
`useEntitlementStore` için.

> `adService`'in "reklam hiçbir koşulda kaydı etkilemez" değişmez kuralı aynen
> korunuyor: hak sorgusu da `void` yoldadır, `throw` etmez, ağ yoksa
> önbellekten okur.

---

## 5. ADIM 5 — Giriş noktası ve navigasyon

**Bu bir modül DEĞİL.** `src/core/modules/catalog.ts`'e eklenmeyecek, ana
ekrandaki ızgarada görünmeyecek. Modüller sistem geneli açılıp kapanan *bebek
takip özellikleri*; bu ise `settings` ve `profile` gibi bir hesap ekranı.

1. `src/core/navigation/navigationRef.ts` → `RootStackParamList`'e
   `removeAds: undefined`.
2. `src/core/navigation/RootNavigator.tsx` → `settings`in yanına bir
   `Stack.Screen` (`detailOptions('Reklamları Kaldır')`).
3. `src/components/AccountDrawer.tsx` → **Ayarlar satırının hemen altına**:

```tsx
<Row icon="edit"     label="Bilgilerimi düzenle" onPress={() => go('profile')} />
<Row icon="settings" label="Ayarlar"             onPress={() => go('settings')} />
<Row icon="adsOff"
     label={adsRemoved ? 'Aboneliğim' : 'Reklamları Kaldır'}
     onPress={() => go('removeAds')} />
```

Tek seferlik üründe satır satın alma sonrası tamamen kaldırılacaktı. Abonelikte
**kaldırılamaz**: Google'ın abonelik politikası, kullanıcının aboneliğini
uygulama içinden yönetebilmesini zorunlu tutuyor (§6.3). Satır kalıyor, adı ve
içeriği değişiyor.

### 5.1 Yeni ikonlar

`src/components/Icon.tsx` sözlüğüne eklenecek — ekranda doğrudan MDI adı
yazılmayacak (AGENTS.md). Hepsi kurulu glif haritasında **doğrulandı**:

| Semantik ad | MDI glifi | Nerede |
|---|---|---|
| `adsOff` | `advertisements-off` | Panel satırı, sayfa |
| `premium` | `crown-outline` | Banner (§6.1) |
| `restore` | `restore` | "Satın alımı geri yükle" |
| `verified` | `check-decagram-outline` | Abone rozeti |

`star` zaten sözlükte var.

---

## 6. ADIM 6 — Ekran tasarımı

### 6.1 Sayfanın banner'ı — özgün tasarım

Referans ekran görüntüsündeki **üstü kırmızı çizgiyle çizilmiş "ADS" logosu
kullanılmayacak**. Gerekçe hem istek hem de şu: o görsel bir *yasak işareti* —
sert, uyarı diliyle konuşuyor. Bebiqa'nın dili pastel, yuvarlak ve sakin;
bebek takip uygulamasının içinde kırmızı yasak levhası yabancı duruyor.

Önerilen banner: **tam genişlikte, yumuşak köşeli pastel bir kart** —
sayfanın geri kalanındaki beyaz kartlardan ayrışsın diye zemini `primarySoft`,
içinde dekoratif iki daire ve ortada tek bir sakin ikon.

```
┌───────────────────────────────────────────────┐
│ ◜                                           ◝ │  ← köşelerden taşan
│      ╭───────────╮                            │    iki soluk daire
│      │   ( ◆ )   │   Reklamsız Bebiqa         │    (sadece View +
│      ╰───────────╯   Kesintisiz takip         │     borderRadius)
│ ◟                                           ◞ │
└───────────────────────────────────────────────┘
   radius.xl · bg: colors.primarySoft · yükseklik ~150
   ( ◆ ) = beyaz daire (56px) içinde Icon "premium", colors.primary
```

Ayrıntılar:

| Öğe | Değer |
|---|---|
| Kart | `borderRadius: radius.xl` (26), `backgroundColor: colors.primarySoft`, `overflow: 'hidden'` |
| Dekoratif daireler | İki `View`, `borderRadius: 999`, `backgroundColor: colors.surface`, `opacity: 0.45`; biri sağ üstten biri sol alttan taşar |
| Merkez rozet | 56px beyaz daire, içinde `Icon name="premium" size={28} color={colors.primary}` |
| Başlık | `typography.h3`, `colors.text` |
| Alt satır | `typography.small`, `colors.textSoft` |

**Yeni bağımlılık yok:** degrade (gradient) kullanılmıyor, çünkü
`expo-linear-gradient` kurulu değil ve tek bir banner için native bağımlılık
eklemek bu depoda tercih edilen yol değil. Dekoratif daireler düz `View` ile
aynı yumuşaklık hissini veriyor.

Alternatif ton: `moduleTint.babies` (`#CCE0F8`) ya da `moduleTint.growth`
(`#D8D0EC`) — ızgaradaki pastel aileyle daha güçlü bağ kurar. Tercih §12'de.

### 6.2 Sayfanın tamamı

```
┌─────────────────────────────────────┐
│ ╔═══════════════════════════════╗   │
│ ║   ( ◆ )  Reklamsız Bebiqa     ║   │  ← §6.1 banner'ı
│ ║          Kesintisiz takip     ║   │
│ ╚═══════════════════════════════╝   │
│                                     │
│ ┌─ beyaz kart, radius.lg ─────────┐ │
│ │ ★  Tüm geçiş reklamları kalkar  │ │
│ │ ★  Alttaki reklam şeridi kalkar │ │
│ │ ★  Aylık abonelik, istediğin    │ │  ← DEĞİŞEN madde
│ │    zaman iptal edebilirsin      │ │
│ │ ★  Tüm cihazlarında geçerli     │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │   Aboneliği Başlat · 99 ₺/ay    │ │  Button primary, pill
│ └─────────────────────────────────┘ │
│      Satın alımımı geri yükle       │  Button ghost
│                                     │
│  Abonelik her ay otomatik yenilenir │  typography.tiny, textFaint
│  ve iptal edene kadar 99 ₺ tahsil   │
│  edilir. Google Play üzerinden      │
│  istediğin zaman iptal edebilirsin. │
│  Kullanım Şartları · Gizlilik       │
└─────────────────────────────────────┘
```

Renk/ölçü karşılıkları (`src/core/theme/index.ts`):

| Öğe | Değer |
|---|---|
| Ekran zemini | `colors.bg` (`#F0F4FC`) |
| Kartlar | `colors.surface`, `radius.lg` |
| Madde işaretleri | `Icon name="star"` 18px, `colors.warning` + `typography.body` |
| Ana düğme | `Button variant="primary"`, `radius.pill`, tam genişlik |
| Geri yükleme | `Button variant="ghost"` |
| Aralıklar | `spacing.lg` |

Fiyat metni **mağazadan** gelir (§1.3); "99 ₺/ay" yer tutucudur.

**Abone olmuş kullanıcıda aynı sayfa** şunu gösterir: `verified` rozeti,
"Aboneliğin etkin", yenileme tarihi, otomatik yenileme durumu ve
**"Aboneliği yönet"** düğmesi (§6.3). Satın alma düğmesi gösterilmez.

Durumlar: yükleniyor · hazır · satın alınıyor (düğme kilitli) · beklemede
(`PENDING`) · abone · ödemesiz dönem uyarısı · hata.

### 6.3 Zorunlu beyanlar — politika

Google'ın abonelik politikası (answer 9900533) ekranda şunları **açıkça**
istiyor; eksikse uygulama reddedilir:

| Gereklilik | Nerede karşılanıyor |
|---|---|
| Ücret ve **faturalandırma sıklığı** | Düğme metni + alt bilgi |
| **Otomatik yenileme** beyanı | Alt bilgi. Politikanın ihlal örneği birebir bu: *"Monthly subscriptions that do not inform users they will be automatically renewed and charged every month."* |
| Nasıl iptal edileceği | Alt bilgi + "Aboneliği yönet" düğmesi |
| Uygulama içinden iptale erişim | **Zorunlu.** `deepLinkToSubscriptions({ skuAndroid: 'remove_ads' })` → `https://play.google.com/store/account/subscriptions?sku=remove_ads&package=com.bebiqa.app` |
| Tam Türkçe yerelleştirme | Fiyat ve şartlar tamamen Türkçe; politika *"incompletely localized"* durumunu ihlal sayıyor |
| Geri yükleme desteği | *"All developer apps are required to support Restore."* |

Kullanıcı **ek bir işlem yapmadan** bu bilgileri görebilmeli — açılır bir
pencerenin ya da "Detaylar" bağlantısının arkasına konamaz.

İade beklentisi: Google'ın genel politikası, iptal eden kullanıcıya **içinde
bulunulan dönem için iade yapılmaması** ve erişimin dönem sonuna kadar
sürmesi yönünde (§2.3'teki `CANCELED` satırıyla tutarlı).

---

## 7. Akışlar ve kenar durumlar

### 7.1 Geri yükleme

`getAvailablePurchases()` → kullanıcıda duran abonelikler →
`/purchases/restore` ile doğrulanır → hak kurulur. Açılışta sessizce değil,
kullanıcı düğmeye bastığında çalıştırılır.

### 7.2 Uygulama açılışı

Her açılışta `/entitlements/me` tazelenir. Abonelik **uygulama kapalıyken**
yenilendiği/bittiği için istemci kendi başına güncel durumu bilemez; sunucu
RTDN ile zaten günceldir.

### 7.3 Beklemede kalan ödeme (`PENDING`)

Nakit/havale gibi yöntemlerde satın alma beklemede kalabiliyor. Hak verilmez,
onay gönderilmez, ekranda "Ödemen onaylanmayı bekliyor" gösterilir. Onaylanınca
RTDN gelir. Test için "Slow test card, approves after a few minutes".

### 7.4 Ödemesiz dönem (grace period)

Kart limiti dolmuş bir kullanıcı: erişim **sürer**, ama uygulamada nazik bir
uyarı gösterilmeli ("Ödeme alınamadı, Google tekrar deneyecek").

**Süre: 7 gün** (§1.2). Bu bir varsayım, aksi söylenmedi — kartı geçici olarak
sorunlu bir kullanıcıya bir hafta tanımak, o haftayı ücretsiz vermekle
kıyaslandığında makul bir denge. Düzelmezse hesap beklemesine geçiyor ve orada
erişim kesiliyor. Google hesap beklemesi süresini **60 gün eksi ödemesiz
dönem** olarak hesaplıyor, yani toplam kurtarma penceresi 60 gün olarak
kalıyor.

### 7.5 Hata kodları

`UserCancelled` (sessizce geç — iptal hata değil), `AlreadyOwned` (geri yükleme
akışına yönlendir), `NetworkError` / `ServiceDisconnected` (tekrar dene),
`NotPrepared` (bağlantı kurulmadan çağrı), `ItemUnavailable` (ürün konsolda
yayında değil). Yardımcılar: `isUserCancelledError`, `isRecoverableError`,
`getUserFriendlyErrorMessage`.

### 7.6 Hesap uyuşmazlığı

Abonelik **Google hesabına**, hak **Bebiqa hesabına** bağlanıyor:

- Aynı telefonda iki Bebiqa hesabı → token zaten kullanılmış (`UNIQUE`),
  ikinci hesaba hak **verilmez**; kullanıcıya "bu abonelik başka bir hesapta
  kullanılıyor" denir.
- Telefon değişti, aynı Google hesabı → geri yükleme çalışır.
- Aynı Bebiqa hesabı, farklı Google hesabı → sunucudaki hak zaten duruyor.

---

## 8. Riskler

| Risk | Etki | Azaltma |
|---|---|---|
| `expo-iap` SDK 58'de doğrulanmamış | Derleme kırılır | İlk iş duman testi (§1.6). Yedek: RevenueCat |
| Sunucu doğrulaması atlanır | Hak sahte istekle alınır | `/purchases/verify` olmadan hak yazan yol bırakılmaz |
| İlk satın alma onaylanmaz | **3 gün sonra otomatik iade** | Onay sunucudan (§1.8); lisans testçisinde 3 dakikada doğrulanır |
| `offerToken` gönderilmez | Kullanıcı yanlış plana abone olur | Her zaman `fetchProducts()` çıktısından |
| RTDN bildirimi kaybolur | Hak durumu sessizce yanlış kalır | RTDN **ve** günlük doğrulama birlikte (§2.4) |
| Grace period'da erişim kesilir | Ödemesi geçici aksayan kullanıcı cezalandırılır, kötü yorum | §2.3 tablosu birebir uygulanır |
| İptal edende erişim hemen kesilir | Parasını ödediği ay yanar | `CANCELED` → `expiryTime`a kadar erişim |
| `linkedPurchaseToken` yok sayılır | Yeniden abone olanda çift kayıt | §2.5 |
| Çevrimdışı önbellek süresiz geçerli sayılır | Uçak modunda bedava kullanım | `expires_at` + 3 gün tolerans (§4.1) |
| Elle verilen hak RTDN ile silinir | Destek için verilen hak kaybolur | `source = 'manual'` ayrımı (§3) |
| Fiyat koda gömülür | Yanlış fiyat, politika sorunu | Fiyat `fetchProducts()` çıktısından |
| Vergili tutar beklenenden yüksek çıkar | 99 ₺ bekleyen kullanıcı ~119 ₺ görür | Karar bilinçli (§1.3); kesin rakam Console'da teyit edilecek, ekranda her zaman mağazanın verdiği fiyat yazıyor |
| Duraklatma kapalıyken `PAUSED` durumu gelir | Ele alınmazsa yanlış hak | Durum yine de kodlanıyor (§1.2, §2.3) |

---

## 9. Test planı

1. **Duman testi (§1.6):** paket kurulur, Android derlemesi ayakta mı.
2. **Lisans test hesabı** tanımlanır, uygulama dahili test kanalına yüklenir.
3. **Fiziksel cihaz** zorunlu.
4. Senaryolar:
   - başarılı abonelik ("Test instrument, always approves")
   - reddedilen ödeme ("always declines")
   - beklemede kalan ödeme ("Slow test card…")
   - kullanıcı iptali → hata gösterilmemeli
   - **onay testi:** sunucu onayı kapatılıp 3 dakika beklenir → iade olmalı
   - **yenileme** (test hızlandırmasıyla) → `expires_at` ilerliyor mu
   - **iptal** → erişim dönem sonuna kadar sürüyor mu
   - **ödemesiz dönem** → erişim sürüyor + uyarı görünüyor mu
   - **hesap beklemesi** → erişim kesiliyor mu
   - **kurtarma** → erişim geri geliyor mu
   - uygulamayı silip kurma + geri yükleme
   - sunucu kapalıyken satın alma → hak verilmemeli, onay gitmemeli
   - çevrimdışı: `expires_at` geçtikten 3 gün sonra reklamlar geri geliyor mu
   - **panelden elle hak verme/alma** ve abonelikle çakışmaması
5. **Reklam tarafı:** hak verildikten sonra `adDebugState()` ile
   `initialized: false`; banner alanının kaybolduğu ve alt çubuğun aşağı
   kaydığı görülür; 14 ekrandaki `withSaveFeedback()` kaydetmelerinde reklam
   çıkmaz. Hak kalkınca reklamların **geri geldiği** de doğrulanır.

---

## 10. Uygulama sırası

| # | İş | Nerede | Durum |
|---|---|---|---|
| 1 | `expo-iap` duman testi (SDK 58 uyumu) | istemci | **bitti** — derlendi, Play Billing APK'da |
| 2 | Play Console: subscription + base plan (`monthly`, 99 ₺ vergi hariç, **duraklatma kapalı**, grace 7 gün) + lisans testçisi | konsol | **sende** (Ek A · A1, A2) |
| 3 | `029_subscriptions.sql` | sunucu | **bitti** — 4 tablo uygulandı |
| 4 | Play Developer API hizmet hesabı + `subscriptionsv2:get` + `subscriptions.acknowledge` | sunucu | **sende** (Ek A · A3), sonra kod |
| 5 | `/purchases/product` ve `/entitlements/me` | sunucu | **bitti** |
| 5b | `POST /purchases/verify` ve `/restore` | sunucu | adım 4'ü bekliyor |
| 6 | RTDN: Pub/Sub + `POST /purchases/rtdn` + günlük emniyet doğrulaması | sunucu | adım 4'ü bekliyor (konsol yarısı: Ek A · A4) |
| 7 | `/admin/purchases` paneli (abone listesi + **elle hak verme**) | sunucu | **bitti** |
| 8 | `useEntitlementStore` | istemci | **bitti** |
| 8b | `purchaseService` (expo-iap satın alma akışı) | istemci | adım 2+4'ü bekliyor |
| 9 | Reklam kapıları (`suppression.ts`, `bannerVisible`, ters yön) | istemci | **bitti** — cihazda doğrulandı |
| 10 | `RemoveAdsScreen` + banner (§6.1) + navigasyon + `AccountDrawer` satırı | istemci | **bitti** (satın alma düğmesi kilitli) |
| 11 | İkonlar sözlüğe | istemci | **bitti** |
| 12 | Uçtan uca test (§9) | — | elle hak yolu **bitti**; mağaza yolu bekliyor |
| 13 | **iOS:** App Store Connect aboneliği + StoreKit doğrulaması | ertelendi | — |
| 14 | `TEKNIK_DOKUMAN.md` yeni bölüm + `Reklam.md` çapraz başvuru | belge | bekliyor |

Adım 3-7 ile 8-11 paralel yürüyebilir; arada tek bağımlılık uçların
sözleşmesi.

**Birinci teslim: elle hak verme yolu (26 Kasım 2026).** Mağazaya hiç
dokunmayan tam bir zincir çalışıyor — panelden bir kullanıcıya hak veriliyor,
uygulama `GET /entitlements/me` ile okuyor, reklam kapıları kapanıyor, hak
geri alınınca reklamlar geri geliyor. Bu, mağaza tarafı beklerken özelliğin
geri kalanının gerçek cihazda sınanmasını sağladı ve ileride destek
tarafının kullanacağı yol da zaten bu.

Mağaza yolu eklendiğinde değişmeyecek olan şey: hak kararı tek yerde
(`lib/subscriptions.ts`), kaynaklar ayrı tablolarda. Abonelik doğrulaması
`purchases` tablosuna yazacak; `effectiveEntitlement` zaten iki kaynağı
birleştiriyor ve bu testlerle sabit.

---

## 11. Bilinçli olarak YAPILMAYANLAR

- **Sanal POS / kendi ödeme sayfamız yok** — karar (§0). Politika zaten
  yasaklıyor; kullanıcıyı uygulama içinden başka bir ödemeye yönlendirmek de
  yasak.
- **iOS şimdilik yok** — karar. Kütüphane ikisini de destekliyor, StoreKit işi
  adım 13.
- **Deneme süresi / indirimli ilk ay yok.** Play'de "offer" olarak eklenebilir
  ama ayrı bir beyan ve test yükü getirir; istenirse sonra eklenir.
- **Yıllık plan yok.** Tek base plan: `monthly`.
- **Duraklatma (pause) yok** — karar (§1.2). Kullanıcının tek seçeneği iptal;
  iptal edende erişim dönem sonuna kadar sürüyor. Durum yine de kodlanıyor.
- **"Ömür boyu" ifadesi yok** — karar, ayrıca aylık abonelikte yanlış beyan
  olurdu.
- **RevenueCat yok** (§1.4) — yalnızca yedek plan.
- **Reklamsızlığa ek ayrıcalık yok.** Referanstaki "yeni özelliklere erken
  erişim" vaadi *yerine getirilmesi gereken bir söz* olurdu.
- **`ad_settings` tablosuna dokunulmuyor.** Hak kullanıcıya ait, reklam ayarı
  sistem geneli; aynı tabloya koymak iki doğruluk kaynağını karıştırırdı.

---

## 12. Verilen kararlar ve kalan iki varsayım

**Karara bağlananlar** (26 Kasım 2026):

| Konu | Karar | Nerede |
|---|---|---|
| Ürün ve fiyat | Aylık abonelik, **99 ₺ vergi hariç** | §1.3 |
| Duraklatma (pause) | **Kapalı** | §1.2 |
| RTDN | **Birinci fazda**, günlük doğrulama emniyet ağı olarak kalıyor | §2.4 |
| iOS | Ertelendi | §10 adım 13 |
| Elle hak verme | Panelde olacak | §3 |
| Sayfa banner'ı | Özgün tasarım | §6.1 |

**Kalan iki varsayım** — aksi söylenmezse böyle uygulanacak, ikisi de sonradan
tek satırlık değişiklik:

1. **Ödemesiz dönem (grace period): 7 gün.** Kartı geçici olarak sorunlu
   kullanıcıya bir hafta tanımak ile o haftayı ücretsiz vermek arasındaki
   denge. Hesap beklemesi süresi Google tarafından 60 gün eksi bu süre olarak
   hesaplanıyor (§7.4).
2. **Banner tonu: `colors.primarySoft`** (§6.1). Alternatifler
   `moduleTint.babies` (`#CCE0F8`) ve `moduleTint.growth` (`#D8D0EC`) — ikisi
   de ana ekrandaki pastel aileyle daha güçlü bağ kurar. Tasarım uygulanırken
   ekranda görülüp seçilebilir.

**Kurulumda teyit edilecek** (karar değil, doğrulama): Console'un gösterdiği
"kullanıcının göreceği fiyat" — vergili tutarın beklenen aralıkta olduğu
(§1.3). Test yenileme süreleri artık belirsiz değil, §1.9'da yazılı.

---

### Kaynaklar

**Google (birincil):**

- Abonelikler (genel) — https://developer.android.com/google/play/billing/subscriptions
- Abonelik yaşam döngüsü (onay, durumlar, grace/hold) — https://developer.android.com/google/play/billing/lifecycle/subscriptions
- Play Billing entegrasyonu — https://developer.android.com/google/play/billing/integrate
- `purchases.subscriptionsv2` (durum enumları, `expiryTime`, `linkedPurchaseToken`) — https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.subscriptionsv2
- Anlık geliştirici bildirimleri (RTDN) — https://developer.android.com/google/play/billing/rtdn-reference
- Console: abonelik oluşturma ve yönetme — https://support.google.com/googleplay/android-developer/answer/140504
- **Abonelikler politikası** (ekrandaki zorunlu beyanlar) — https://support.google.com/googleplay/android-developer/answer/9900533
- Ödemeler politikası — https://support.google.com/googleplay/android-developer/answer/9858738
- Test etme (yenileme hızlandırma tablosu, test kartları) — https://developer.android.com/google/play/billing/test
- Lisans testçisi (Console menü yolu) — https://support.google.com/googleplay/android-developer/answer/6062777
- Play Developer API'ye erişim: hizmet hesabı ve izinler — https://developers.google.com/android-publisher/getting_started
- Faturalandırmaya hazırlık (API erişimi + RTDN kurulumu) — https://developer.android.com/google/play/billing/getting-ready
- Pub/Sub push ve push isteğinin doğrulanması — https://cloud.google.com/pubsub/docs/authenticate-push-subscriptions

**Expo / kütüphane:**

- Expo, "Using in-app purchases" — https://docs.expo.dev/guides/in-app-purchases.md
- Expo SDK 58 API dizini — https://docs.expo.dev/versions/v58.0.0/
- OpenIAP / `expo-iap` kurulumu — https://openiap.dev/docs/setup/expo
- `requestPurchase` (`subscriptionOffers`, `offerToken`) — https://openiap.dev/docs/apis/request-purchase
- `getActiveSubscriptions` — https://openiap.dev/docs/apis/get-active-subscriptions
- Abonelik yaşam döngüsü (istemci sınırları) — https://openiap.dev/docs/lifecycle/subscription
- `deepLinkToSubscriptions` — https://openiap.dev/docs/apis/deep-link-to-subscriptions
- `finishTransaction` — https://openiap.dev/docs/apis/finish-transaction
- Hata kodları — https://openiap.dev/docs/errors

---

## Ek A — Sende olan işler

§10'un **2., 4. ve 6.** adımlarının konsol yarısı. Aşağıdaki menü yolları,
izin adları ve hesap adresleri Google'ın kendi sayfalarından birebir alındı
(26 Kasım 2026) — ezberden yazılmadı, çünkü Play Console menüsü taşınıyor.

### A1 — Aboneliği oluştur

**Monetize with Play → Products → Subscriptions → Create subscription**

1. **Product ID: `remove_ads`.** Kaydettikten sonra **değiştirilemez**, ürünü
   silsen bile aynı kimlik yeniden kullanılamaz. Kodda bu dize sabit; farklı
   yazarsan uygulama ürünü hiç bulamaz.
2. Name + Benefits → §1.2'deki tablo (benefits en fazla **4 madde × 40
   karakter**).
3. **Add base plan** → ID `monthly`, tip **Auto-renewing**, billing period
   **Monthly**. Base plan olmadan abonelik kullanıcıya görünmez.
4. Fiyat → Türkiye → **99**. Console vergiyi üstüne kendisi ekliyor:
   **ekranda çıkan "kullanıcının göreceği fiyat" rakamını bana söyle** —
   §1.3'te teyit bekleyen değer tam olarak bu.
5. **Grace period: 7 gün** (§7.4) ve **duraklatmayı kapat** — varsayılan açık
   geliyor, kapatmak bilinçli bir tık istiyor (§1.2).
6. Hem aboneliği hem base plan'ı **Activate** et. Taslak kalırsa
   `fetchProducts()` boş döner; "ürün bulunamadı" hatasının en sık sebebi bu.

### A2 — Lisans testçisi

**Manage account → Play apps settings → Monetization settings → License
testing** → Email lists (ya da Google Groups) → **Save changes**

- **Kendi yayıncı hesabın zaten testçi sayılıyor** — başka bir hesapla test
  etmeyeceksen bu adımı atlayabilirsin.
- Testçide vergi hesaplanmıyor, test kartları açılıyor ve onaylanmayan satın
  alma 3 gün değil **3 dakikada** iade oluyor; §1.8'deki onay akışı ancak
  böyle gerçekten denenebiliyor.
- **Beklenmesi gereken tuhaflık:** duraklatma ve yeniden abone olma, testçi
  hesaplarda **Console'da kapatılmış olsa bile her zaman açık**. A1'de
  kapattığın duraklatmayı test cihazında göreceksin — hata değil. Kod o
  durumu yine de ele alıyor (§1.2), yoksa test sırasında sessizce yanlış hak
  verirdi.

### A3 — Sunucunun Google'a abonelik sorabilmesi

Eskiden geliştirici hesabını Cloud projesine bağlamak gerekiyordu, **artık
gerekmiyor**: *"You no longer need to link your developer account to a Google
Cloud Project in order to access the Google Play Developer API."* O adımı
arama.

1. Cloud projesi — varsa mevcut olanı kullan, yoksa
   `console.cloud.google.com/projectcreate`.
2. **Google Play Android Developer API** sayfasında **Enable**.
3. **IAM & Admin → Service Accounts → Create service account**, sonra o
   hesabın **Keys → Add key → JSON** ile anahtarını indir.
4. Play Console → **Users & permissions → Invite new users** → hizmet
   hesabının e-posta adresi → **iki izin**: *View financial data, orders, and
   cancellation survey responses* ve *Manage orders and subscriptions* →
   **Invite user**. İkisi birlikte gerekiyor; ilki olmadan durum okunmuyor.
5. JSON'u sunucuda **depo dışına** koy, yolunu `.env`'e yaz:
   `GOOGLE_PLAY_SA_KEY_PATH=...`. Panele **konmaz** (§2.2) — bu bir dağıtım
   ayarı, iş kuralı değil. Git'e girerse anahtar yanmış sayılır; Cloud'dan
   iptal edip yenisini üretmek gerekir.

Yayılma süresi Google'ın belgelerinde yazılı değil. İlk çağrı 401/403 dönerse
birkaç dakika bekleyip tekrar dene — yapılandırmayı kurcalamadan.

### A4 — RTDN (anlık bildirimler)

1. Cloud Console → **Pub/Sub → Create topic**. Ad serbest, örn. `play-rtdn`.
2. Konuyu aç → izinler → **`google-play-developer-notifications@system.gserviceaccount.com`**
   ekle → rol **Pub/Sub Publisher** → **Save**. (Kuruluşunda "domain
   restricted sharing" ilkesi varsa bu hesap için istisna gerekiyor.)
3. Play Console → uygulamayı seç → **Monetize → Monetization setup** →
   sayfanın en üstündeki **Real-time developer notifications** → **Enable
   real-time notifications** → Topic name alanına tam ad:
   `projects/<proje-id>/topics/play-rtdn` → **Get notifications for
   subscriptions and all voided purchases** → **Save changes**.
4. **Send Test Message**'a bas. Başarısız olursa iki sebepten biridir: konu
   adı yanlış yazılmış ya da 2. adımdaki izin verilmemiş. Başka bir yerde
   arama.
5. **Push subscription'ı ben ucu yazdıktan sonra kur** (önce kurarsan
   bildirimler 404'e düşer ve yeniden teslim kuyruğu şişer): Create
   subscription → Delivery type **Push** → Endpoint URL
   `https://www.bebiqa.app/api/v1/purchases/rtdn` → **Enable authentication**
   işaretle → bir hizmet hesabı seç (A3'teki olabilir).
   - O kutu **işaretlenmezse uç dünyaya açık kalır**: herhangi biri bize
     "şu abonelik iptal oldu" diye istek atabilir. İşaretliyse istek
     `Authorization: Bearer <JWT>` ile geliyor, sunucu `email` ve `aud`
     taleplerini doğruluyor; imzasız istek kabul edilmeyecek.
   - Bu kutu Pub/Sub'ın kendi aracısına bir izin istiyor:
     `service-<proje-numarası>@gcp-sa-pubsub.iam.gserviceaccount.com` hesabına
     projede **`iam.serviceAccountTokenCreator`** rolü.

### Bana ne göndereceksin

| Değer | Nereden | Niçin |
|---|---|---|
| Kullanıcının göreceği **vergili** fiyat | A1 · 4 | §1.3'ün teyidi |
| Cloud proje **kimliği** ve **numarası** | A3 · 1 | Konu adı + Pub/Sub aracısı |
| Hizmet hesabı JSON'unun sunucudaki yolu | A3 · 5 | `GOOGLE_PLAY_SA_KEY_PATH` |
| Pub/Sub konusunun tam adı | A4 · 1 | Doğrulama |
| Test message sonucu | A4 · 4 | RTDN zinciri ayakta mı |

**Bunları beklerken iş durmuyor.** Abonelik doğrulaması ve RTDN dışındaki tüm
akış — ekran, banner, navigasyon, reklam kapıları, panel — **elle hak verme**
yoluyla uçtan uca yazılıp test edilebilir (§3): panelden bir kullanıcıya hak
verip reklamların gerçekten kesildiği görülür. A1/A3/A4 geldiğinde üstüne
yalnızca mağaza doğrulaması biniyor.
