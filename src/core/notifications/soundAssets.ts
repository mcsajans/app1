/**
 * Uygulama içi uyarı seslerinin kaynağı — iOS (ve varsayılan).
 *
 * Android karşılığı `soundAssets.android.ts`; Metro platform uzantısına göre
 * hangisini paketleyeceğini seçer. Neden ikiye ayrıldığı orada anlatılıyor.
 *
 * Metro `require`'ı derleme sırasında çözer; yol **sabit** olmak zorunda.
 */
import type { AudioSource } from 'expo-audio';

export type SoundFile =
  | 'bildirim1'
  | 'bildirim2'
  | 'bildirim3'
  | 'bildirim5'
  | 'bildirim6'
  | 'bildirim7'
  | 'bildirim8';

export const SOUND_SOURCES: Readonly<Record<SoundFile, AudioSource>> = {
  bildirim1: require('../../../assets/notification/bildirim1.mp3'),
  bildirim2: require('../../../assets/notification/bildirim2.mp3'),
  bildirim3: require('../../../assets/notification/bildirim3.mp3'),
  bildirim5: require('../../../assets/notification/bildirim5.mp3'),
  bildirim6: require('../../../assets/notification/bildirim6.mp3'),
  bildirim7: require('../../../assets/notification/bildirim7.mp3'),
  bildirim8: require('../../../assets/notification/bildirim8.mp3'),
};
