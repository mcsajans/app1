> **Uygulandı (27 Aralık 2026).** Bu dosyadaki adımlar tamamlandı ve güncel
> hâli `modules_doc/yayina-cikis.md` §12'de (Android + iOS tek rehber).
> Buradaki bazı öneriler bilinçli olarak farklı uygulandı: `appVersionSource`
> `local` kaldı (Android ile tek kaynak), `resourceClass` `medium` (`m-medium`
> güncel belgelerde yok), `eas-cli` global kurulmuyor (`npx eas-cli@latest`),
> `remote-notification` arka plan modu eklenmedi (uzak bildirim yok).
> Güncel rehber olarak onu kullan.

# Bebiqa — Windows'tan Expo (EAS Build) ile iOS Derleme & App Store Connect Yayınlama Rehberi

Bu doküman, **Bebiqa** (React Native) projesinin Windows ortamından Mac cihazı olmadan **Expo EAS Build** (`@mcsajans` organizasyonu) kullanılarak iOS (`.ipa`) paketinin üretilmesi ve **App Store Connect / TestFlight**'a gönderilmesi için adım adım teknik uygulama talimatlarını içerir.

## Proje & Hesap Bilgileri
- **Expo Organizasyonu (Slug):** `mcsajans`
- **Expo Panel URL:** `https://expo.dev/accounts/mcsajans`
- **Mobil Uygulama Dizini:** `/app` (`package.json`, `app.json` veya `app.config.js` dosyasının bulunduğu dizin)
- **Hedef Platform:** iOS (`App Store / TestFlight`)
- **Bundle Identifier (Önerilen):** `com.bebiqa.app` (Android `applicationId` ile tutarlı olmalıdır)
- **Dokümantasyon Kuralı:** Yapılan tüm yapılandırma ve sürüm değişiklikleri projenin kök dizinindeki `teknik_dokuman.md` dosyasına kaydedilecektir.

---

## Adım 1: Dizin Kontrolü ve `eas-cli` Kurulumu
1. Mobil uygulamanın bulunduğu `/app` dizinine geçin.
2. `package.json`, `app.json` (veya `app.config.js`) dosyalarının mevcut olduğunu doğrulayın.
3. Global olarak `eas-cli` aracını kurun (veya güncelleyin):
   ```bash
   npm install -g eas-cli
   ```
4. Expo hesabına giriş durumunu kontrol edin (`eas whoami`). Giriş yapılmamışsa `eas login` komutunu çalıştırıp kullanıcının giriş yapmasını bekleyin.

---

## Adım 2: `app.json` / `app.config.js` iOS ve İzin Kontrolleri
Build başlatmadan önce iOS tarafında App Store incelemesinde red veya derleme hatası almamak için `app.json` dosyasındaki aşağıdaki alanları kontrol edin ve eksikse ekleyin/güncelleyin:

- **`expo.owner`:** `"mcsajans"` (Projenin doğrudan kurumsal organizasyona bağlı olması için)
- **`expo.ios.bundleIdentifier`:** `"com.bebiqa.app"` (Android paket adıyla aynı veya mevcut App Store Connect kaydıyla birebir eşleşen ID)
- **`expo.ios.supportsTablet`:** `false` (Tablet ekran görüntüsü zorunluluğuna takılmamak için; eğer iPad desteği planlanmıyorsa `false` bırakın)
- **`expo.ios.infoPlist` İzinleri:**
  - `GADApplicationIdentifier`: Google AdMob iOS App ID değeri (`ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY`)
  - `NSUserTrackingUsageDescription`: `"Bebiqa, size daha uygun reklamlar sunabilmek ve deneyiminizi iyileştirmek için izin ister."`
  - `NSCameraUsageDescription`: `"Bebek profil fotoğrafı çekmek için kamera erişimi gereklidir."`
  - `NSPhotoLibraryUsageDescription`: `"Bebek profil fotoğrafı seçmek için galeri erişimi gereklidir."`
  - `UIBackgroundModes`: Ninni/beyaz gürültü ve arka plan bildirimleri için `["audio", "remote-notification"]` (yalnızca projede kullanılıyorsa)
- **Yerel Bildirim Sesleri:** `bildirim1.mp3` – `bildirim8.mp3` dosyalarının iOS bundle içerisine doğru dahil edildiğini doğrulayın.

---

## Adım 3: Projeyi `mcsajans` Organizasyonuna Bağlama (`eas init`)
1. `/app` dizininde şu komutu çalıştırın:
   ```bash
   eas init
   ```
2. Terminalde hesap sorulduğunda **`mcsajans`** organizasyonunu seçin ve proje oluşturma onayına **`y`** yanıtı verin.
3. `app.json` içine `extra.eas.projectId` alanının otomatik eklendiğini doğrulayın.

---

## Adım 4: `eas.json` Yapılandırma Dosyasını Oluşturma
`eas build:configure` komutunu çalıştırın veya `/app` dizininde aşağıdaki `eas.json` dosyasını oluşturun:

```json
{
  "cli": {
    "version": ">= 12.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": false
      }
    },
    "production": {
      "autoIncrement": true,
      "ios": {
        "resourceClass": "m-medium"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

---

## Adım 5: İlk iOS Build (`.ipa`) ve Apple Developer Bağlantısı
1. Windows terminalinden bulut iOS derlemesini başlatın:
   ```bash
   eas build --platform ios --profile production
   ```
2. **İnteraktif Apple Girişi (Kullanıcı Etkileşimi Gerekir):**
   - Komut Apple ID (e-posta), şifre ve 2FA doğrulama kodu isteyecektir.
   - Apple Distribution Certificate ve Provisioning Profile sorulduğunda **`Y` (Yes - Expo'nun otomatik yönetmesi)** seçeneğini onaylayın.
3. Derleme bulutta tamamlandığında `.ipa` indirme bağlantısını ve Expo build URL'sini not edin.

---

## Adım 6: App Store Connect (TestFlight) Gönderimi
1. Derleme başarılı olduktan sonra `.ipa` paketini doğrudan App Store Connect'e gönderin:
   ```bash
   eas submit --platform ios --profile production
   ```
2. **Doğrulama:**
   - `App Store Connect > Apps > Bebiqa > TestFlight` sekmesinde yeni derlemenin işlendiğini (`Processing` -> `Ready to Submit`) kontrol edin.
3. Yapılan tüm iOS EAS yapılandırma adımlarını ve `projectId` bilgisini `teknik_dokuman.md` dosyasına kaydedin.

---

## Claude Code İçin Uygulama Talimatı
Yukarıdaki adımları sırayla uygula:
1. Önce `/app` dizinindeki `package.json` ve `app.json` (veya `app.config.js`) dosyalarını incele.
2. `expo.owner`, `ios.bundleIdentifier` ve eksik `Info.plist` izinlerini (AdMob, Kamera, Galeri, Arka Plan Ses) kontrol edip kullanıcıya raporla/güncelle.
3. `eas.json` dosyasını oluştur veya güncelle.
4. `eas login`, `eas init` ve `eas build --platform ios --profile production` komutları kullanıcı etkileşimi (şifre / 2FA) gerektirdiği için bu adımlara geldiğinde çalıştırılacak komutları net olarak belirt ve kullanıcı onayını bekle.
5. Yapılan değişiklikleri `teknik_dokuman.md` dosyasına işle.