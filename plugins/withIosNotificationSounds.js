const { withXcodeProject } = require('expo/config-plugins');
const { setNotificationSounds } = require('expo-notifications/plugin/build/withNotificationsIOS');

/**
 * iOS bildirim sesleri — yalnızca iOS paketine `.wav` kopyaları ekler.
 *
 * **Neden ayrı eklenti:** iOS (`UNNotificationSound`) yalnızca doğrusal PCM /
 * IMA4 / µLaw / aLaw içeren `.wav`, `.aiff`, `.caf` dosyalarını çalar; `.mp3`
 * verilirse bildirim **varsayılan sesle** gelir (Expo belgesi de `.wav`
 * öneriyor). `expo-notifications`'ın `sounds` dizisi ise dosyaları **iki
 * platforma birden** kopyalar: `.wav`'ları oraya eklemek Android'de
 * `res/raw/bildirimN.mp3` ile `bildirimN.wav` çakışması (aynı kaynak adı →
 * derleme hatası) ya da gereksiz ~0,8 MB demekti.
 *
 * Bu yüzden `.mp3`'ler `sounds`'ta kalır (Android kanalları onları kullanır),
 * `.wav`'lar burada yalnızca iOS hedefine kaynak olarak eklenir. Kopyalama
 * için `expo-notifications`'ın kendi iOS yardımcısını kullanıyoruz — aynı
 * Xcode grubuna, aynı yöntemle.
 *
 * Bildirim içeriği hangi uzantıyı isteyeceğini `soundCatalog.ts` →
 * `osSoundFile()` ile platforma göre seçer. Dosyalar:
 * `assets/notification/ios/*.wav`, `.mp3`'lerden ffmpeg ile üretildi
 * (22,05 kHz mono 16 bit PCM) — kaynak `.mp3` değişirse yeniden üretilmeli.
 */
const IOS_SOUNDS = [1, 2, 3, 5, 6, 7, 8].map(
  (n) => `./assets/notification/ios/bildirim${n}.wav`,
);

module.exports = function withIosNotificationSounds(config) {
  return withXcodeProject(config, (cfg) => {
    cfg.modResults = setNotificationSounds(cfg.modRequest.projectRoot, {
      sounds: IOS_SOUNDS,
      project: cfg.modResults,
      projectName: cfg.modRequest.projectName,
    });
    return cfg;
  });
};
