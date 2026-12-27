/**
 * Uygulama içi uyarı seslerinin kaynağı — Android.
 *
 * **Neden `require()` yok:** `app.json` → `expo-notifications` → `sounds`
 * dizisi her dosyayı zaten `res/raw/bildirimN.mp3` olarak pakete koyuyor
 * (işletim sistemi bildirimi için şart). `require()` edilirse Metro aynı
 * dosyayı bir kez daha `res/raw/assets_notification_bildirimN.mp3` olarak
 * gömüyordu — indirme boyutuna ~0,8 MB'lık birebir kopya.
 *
 * Bunun yerine `res/raw`'daki kopyaya **adıyla** başvuruyoruz: şemasız bir
 * URI'yi `expo-audio` (Android, `AudioModule.isRawResource`) ham kaynak adı
 * sayar ve `getIdentifier(ad, "raw")` ile çözer. Metro'nun release paketinde
 * kendi varlıkları için verdiği URI de tam olarak bu biçimde.
 *
 * Ad `sounds` dizisinde yoksa ses çalmaz (hata vermez) — liste
 * `soundAssets.ts`'teki `SoundFile` ile aynı tutulmalı.
 */
import type { AudioSource } from 'expo-audio';

import type { SoundFile } from './soundAssets';

export type { SoundFile } from './soundAssets';

export const SOUND_SOURCES: Readonly<Record<SoundFile, AudioSource>> = {
  bildirim1: { uri: 'bildirim1' },
  bildirim2: { uri: 'bildirim2' },
  bildirim3: { uri: 'bildirim3' },
  bildirim5: { uri: 'bildirim5' },
  bildirim6: { uri: 'bildirim6' },
  bildirim7: { uri: 'bildirim7' },
  bildirim8: { uri: 'bildirim8' },
};
