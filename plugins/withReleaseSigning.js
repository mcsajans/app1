const { withAppBuildGradle } = require('expo/config-plugins');

/**
 * Release (üretim) imzalama yapılandırması.
 *
 * Expo şablonunun ürettiği `android/app/build.gradle` dosyasında release
 * derlemesi **debug keystore** ile imzalanır:
 *
 *   release {
 *       // Caution! In production, you need to generate your own keystore file.
 *       signingConfig signingConfigs.debug
 *   }
 *
 * Debug anahtarıyla imzalanmış bir `.aab` Play Console tarafından reddedilir.
 * `android/` dizini `.gitignore`'dadır ve `expo prebuild` ile sıfırdan
 * üretilir; bu yüzden build.gradle'ı elle düzeltmek kalıcı olmaz — düzeltme
 * burada durur.
 *
 * Anahtar bilgileri koda veya depoya **yazılmaz**, Gradle özelliklerinden
 * okunur. Değerler depo dışındaki kullanıcı dosyasına konur:
 *
 *   C:\Users\<kullanıcı>\.gradle\gradle.properties
 *     BEBIQA_UPLOAD_STORE_FILE=C:/keystores/bebiqa-upload.jks
 *     BEBIQA_UPLOAD_STORE_PASSWORD=...
 *     BEBIQA_UPLOAD_KEY_ALIAS=bebiqa-upload
 *     BEBIQA_UPLOAD_KEY_PASSWORD=...
 *
 * Özellikler tanımlı değilse imzalama debug anahtarına düşer (geliştirmede
 * `--variant release` denemeleri bozulmasın diye) ama Gradle uyarı basar.
 * Ayrıntı: ../modules_doc/yayina-cikis-android.md §5
 *
 * Not: Groovy tek tırnaklı dizeleri bozmamak için aşağıdaki metinlerde
 * kesme işareti kullanılmaz.
 */
const MARKER = 'BEBIQA_UPLOAD_STORE_FILE';

const SIGNING_CONFIG = [
  '',
  '        release {',
  '            // bkz. plugins/withReleaseSigning.js -- degerler ~/.gradle/gradle.properties dosyasindan gelir',
  "            if (project.hasProperty('BEBIQA_UPLOAD_STORE_FILE')) {",
  "                storeFile file(project.property('BEBIQA_UPLOAD_STORE_FILE'))",
  "                storePassword project.property('BEBIQA_UPLOAD_STORE_PASSWORD')",
  "                keyAlias project.property('BEBIQA_UPLOAD_KEY_ALIAS')",
  "                keyPassword project.property('BEBIQA_UPLOAD_KEY_PASSWORD')",
  '            }',
  '        }',
].join('\n');

const RELEASE_BUILD_TYPE = [
  "            if (project.hasProperty('BEBIQA_UPLOAD_STORE_FILE')) {",
  '                signingConfig signingConfigs.release',
  '            } else {',
  "                logger.warn('UYARI: BEBIQA_UPLOAD_* tanimli degil; release derlemesi DEBUG anahtariyla imzalaniyor ve Play Console tarafindan reddedilir.')",
  '                signingConfig signingConfigs.debug',
  '            }',
].join('\n');

module.exports = function withReleaseSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') return cfg;
    if (cfg.modResults.contents.includes(MARKER)) return cfg;

    let contents = cfg.modResults.contents;

    // 1) signingConfigs blogunun sonuna release girdisini ekle.
    const debugConfig = /(signingConfigs\s*\{[\s\S]*?keyPassword 'android'\s*\n\s*\})/;
    if (!debugConfig.test(contents)) {
      throw new Error(
        'withReleaseSigning: app/build.gradle icinde signingConfigs.debug blogu bulunamadi.',
      );
    }
    contents = contents.replace(debugConfig, (m) => m + SIGNING_CONFIG);

    // 2) buildTypes.release icindeki debug imzasini degistir (iki yorum satiri dahil).
    const releaseSigning =
      /[ \t]*\/\/ Caution! In production[^\n]*\n[ \t]*\/\/ see https:\/\/reactnative\.dev\/docs\/signed-apk-android\.\n[ \t]*signingConfig signingConfigs\.debug/;
    if (!releaseSigning.test(contents)) {
      throw new Error(
        'withReleaseSigning: buildTypes.release icindeki signingConfig satiri bulunamadi.',
      );
    }
    contents = contents.replace(releaseSigning, RELEASE_BUILD_TYPE);

    cfg.modResults.contents = contents;
    return cfg;
  });
};
