#!/usr/bin/env bash
#
# Bebiqa — Play icin imzali yerel surum derlemesi.
#
# NEDEN BU BETIK VAR
# ------------------
# Yerel Gradle derlemesi `eas.json`'i HIC okumaz. Adres elle verilmezse Expo
# `.env.local`'i yukler, orada gelistirme adresleri vardir ve `config.ts`
# gomulu bir canli adres tutmadigi icin olusan paket kullanicinin telefonunda
# hicbir istek atamaz. Derleme basarili gorundugu icin ariza sessizdir.
# Bu betik adresi zorlar ve pakete gercekten girdigini dogrular.
#
# Kullanim (Git Bash):
#   bash scripts/build-release.sh          # .aab  (Play'e yuklenen)
#   bash scripts/build-release.sh --apk    # .apk  (cihazda deneme)
#
# Ayrinti: modules_doc/yayina-cikis-android.md §6

set -euo pipefail

# ── Uretim adresi — tek kaynak ────────────────────────────────────────────
PROD_API_URL="${PROD_API_URL:-https://babylog.mcsajans.com}"
PROD_API_CANONICAL_URL="${PROD_API_CANONICAL_URL:-$PROD_API_URL}"

# ── Arac yollari ──────────────────────────────────────────────────────────
JAVA_HOME="${JAVA_HOME:-/c/Program Files/Android/Android Studio/jbr}"
ANDROID_HOME="${ANDROID_HOME:-$HOME/AppData/Local/Android/Sdk}"
export JAVA_HOME ANDROID_HOME

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
KEYTOOL="$JAVA_HOME/bin/keytool.exe"

[ -x "$KEYTOOL" ] || { echo "HATA: keytool bulunamadi: $KEYTOOL" >&2; exit 1; }
[ -d "$ANDROID_HOME" ] || { echo "HATA: Android SDK bulunamadi: $ANDROID_HOME" >&2; exit 1; }
[ -d "$REPO/android" ] || { echo "HATA: android/ yok. Once: npx expo prebuild --platform android --clean" >&2; exit 1; }

GP="$HOME/.gradle/gradle.properties"
if ! grep -q '^BEBIQA_UPLOAD_STORE_FILE=' "$GP" 2>/dev/null; then
  echo "HATA: $GP icinde BEBIQA_UPLOAD_* tanimli degil." >&2
  echo "      Imzalama debug anahtarina duser ve Play paketi reddeder (bkz. §5)." >&2
  exit 1
fi

VERIFY_ONLY=0
if [ "${1:-}" = "--verify-only" ]; then VERIFY_ONLY=1; shift; fi

if [ "${1:-}" = "--apk" ]; then
  TASK=assembleRelease
  ARTIFACT="$REPO/android/app/build/outputs/apk/release/app-release.apk"
  BUNDLE_ENTRY=assets/index.android.bundle
else
  TASK=bundleRelease
  ARTIFACT="$REPO/android/app/build/outputs/bundle/release/app-release.aab"
  BUNDLE_ENTRY=base/assets/index.android.bundle
fi

echo "== Adres   : $PROD_API_URL"
echo "== Gorev   : $TASK"
echo

if [ "$VERIFY_ONLY" -eq 0 ]; then
  # Gradle, ortam degiskenini girdi saymaz: JS paketi "guncel" gorunup eski
  # adresle kalabilir. Ilgili ciktilari silerek yeniden paketlemeye zorluyoruz.
  rm -rf "$REPO/android/app/build/generated/assets/react" \
         "$REPO/android/app/build/intermediates/assets/release" \
         "$(dirname "$ARTIFACT")"

  export EXPO_PUBLIC_API_URL="$PROD_API_URL"
  export EXPO_PUBLIC_API_CANONICAL_URL="$PROD_API_CANONICAL_URL"
  # Canli sunucuda vhost basligi kullanilmaz; .env.local'den sizmasin.
  export EXPO_PUBLIC_API_HOST_HEADER=""

  ( cd "$REPO/android" && ./gradlew "$TASK" --no-daemon )
fi

echo
echo "== Dogrulama"
[ -f "$ARTIFACT" ] || { echo "HATA: cikti olusmadi: $ARTIFACT" >&2; exit 1; }

PROD_HOST="${PROD_API_URL#*://}"

# JS paketi Hermes bayt kodudur: ikili veri. `$(unzip -p ...)` komut ikamesi
# null baytlari atar ve arama sessizce yaniltici olur, bu yuzden gecici bir
# dosyaya cikarip dosya uzerinde ariyoruz.
TMP_JS="$(mktemp)"
trap 'rm -f "$TMP_JS"' EXIT
unzip -p "$ARTIFACT" "$BUNDLE_ENTRY" > "$TMP_JS"

fail=0
if grep -aqF "$PROD_HOST" "$TMP_JS"; then
  echo "  [ok] '$PROD_HOST' pakette var"
else
  echo "  HATA: pakette '$PROD_HOST' yok" >&2; fail=1
fi

# .env.local'den sizabilecek gelistirme adresleri.
for bad in bebektakip.test localhost:4000; do
  if grep -aqF "$bad" "$TMP_JS"; then
    echo "  HATA: pakette gelistirme adresi var: $bad" >&2; fail=1
  else
    echo "  [ok] '$bad' pakette yok"
  fi
done
# Not: 10.0.2.2 kodda sabit yedek olarak gecer (src/core/config.ts), aranmaz.

# Imza: .aab her zaman JAR (v1) imzalidir, keytool okur. APK ise minSdk 24+
# oldugu icin yalnizca v2/v3 imzalanir ve keytool orada hicbir sey goremez;
# o yuzden APK apksigner ile dogrulanir.
if [ "$TASK" = "assembleRelease" ]; then
  APKSIGNER="$(ls -1 "$ANDROID_HOME"/build-tools/*/apksigner.bat 2>/dev/null | sort -V | tail -1)"
  [ -n "$APKSIGNER" ] || { echo "  HATA: apksigner bulunamadi ($ANDROID_HOME/build-tools)" >&2; exit 1; }
  CERTS="$("$APKSIGNER" verify --print-certs "$ARTIFACT" 2>/dev/null || true)"
  OWNER="$(printf '%s' "$CERTS" | grep -m1 'certificate DN:' || true)"
  SHA="$(printf '%s' "$CERTS" | grep -m1 'certificate SHA-256 digest:' || true)"
else
  OWNER="$("$KEYTOOL" -printcert -jarfile "$ARTIFACT" 2>/dev/null | grep -m1 'Owner:' || true)"
  SHA="$("$KEYTOOL" -printcert -jarfile "$ARTIFACT" 2>/dev/null | grep -m1 'SHA256:' | tr -d ' 	' || true)"
fi

case "$OWNER" in
  *"CN=Bebiqa"*) echo "  [ok] imza sahibi: ${OWNER##*: }" ;;
  *) echo "  HATA: beklenmeyen imza sahibi: ${OWNER:-yok}" >&2; fail=1 ;;
esac
echo "  ${SHA:-SHA256 okunamadi}"

[ "$fail" -eq 0 ] || { echo; echo "DOGRULAMA BASARISIZ — bu paketi yukleme." >&2; exit 1; }

echo
echo "HAZIR: $ARTIFACT"
