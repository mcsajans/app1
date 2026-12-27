/**
 * Bildirim sesleri ve tekrar sayıları — tek kaynak
 * (`modules_doc/notification-voice.md` §2.1).
 *
 * **Sesler uygulamanın içine gömülüdür**, sunucudan indirilmez. Şartname bunu
 * açıkça istiyor (§2.2.4) ve gerekçesi sağlam: bir bildirim sesi internet
 * kesintisinde de, uygulama soğuk başlarken de **anında** çalmak zorunda.
 * Adresten indirilen bir ses, ebeveynin en çok ihtiyaç duyduğu anda (gece,
 * kötü bağlantı) sessiz kalırdı. Şartnamedeki
 * `https://.../uploads/notification/bildirimN.mp3` adresleri bu yüzden
 * yalnızca **kaynak dosyanın nereden geldiğini** gösteriyor; çalışma anında
 * kullanılmıyorlar.
 *
 * Dosyalar iki ayrı yoldan çalıyor ve ikisi de aynı listeden besleniyor:
 *
 *  1. **Uygulama ayaktayken** — `alertSound.ts`, `expo-audio` ile
 *     yerel varlığı (`soundAssets.ts`; Android'de `res/raw` kopyası) çalar ve **tekrar sayısını** uygular.
 *  2. **İşletim sistemi bildirimi olarak** — `scheduler.ts`, Android kanalına
 *     ve bildirim içeriğine dosya **adını** verir. Dosyalar
 *     `app.json` → `expo-notifications` → `sounds` dizisi sayesinde
 *     `res/raw` (Android) ve ana pakete (iOS) kopyalanır.
 *
 * > **Tekrar sayısı yalnızca 1. yolda uygulanabilir.** İşletim sistemine
 * > teslim edilen bir bildirim sesini bir kez çalar; "4 tekrar" için 4 ayrı
 * > bildirim planlamak gerekirdi ve bu, iOS'un 64'lük bekleyen bildirim
 * > bütçesini tüketirdi (bkz. `scheduler.ts` → `MAX_SCHEDULED`). Uygulama
 * > kapalıyken tek çalma olur; kullanıcı uygulamayı açtığında geri kalan
 * > uyarılar ekranda zaten duruyor.
 */

import type { AudioSource } from 'expo-audio';
import { Platform } from 'react-native';

import { SOUND_SOURCES, type SoundFile } from './soundAssets';

/**
 * İşletim sistemi bildirimine verilecek dosya adı.
 *
 * iOS bildirimleri `.mp3` çalmaz (yalnızca wav/aiff/caf); orada
 * `plugins/withIosNotificationSounds.js`'in pakete koyduğu `.wav` kopyası
 * istenir. Android kanalları `sounds` dizisindeki `.mp3`'ü kullanır.
 */
function osSoundFile(name: SoundFile): string {
  return Platform.OS === 'ios' ? `${name}.wav` : `${name}.mp3`;
}

/** Hangi olay hangi sesi çalar. */
export type AlertKind =
  /** Bildirim kutusuna yeni satır düştü. */
  | 'inbox'
  /** Beslenme sayacı (biberon/emzirme/sağma) çalışırken periyodik. */
  | 'feedingTick'
  /** Uyku sayacı çalışırken periyodik. */
  | 'sleepTick'
  /** Zamanlı/periyodik hatırlatıcı. */
  | 'reminder'
  /** Görev saati geldi. */
  | 'taskDue'
  /** Görev gecikti — tamamlanana kadar tekrarlar. */
  | 'taskOverdue'
  /** Takip Sistemi: öğe günü yaklaştı ya da tekrarlayan hatırlatma. */
  | 'tracker';

export type AlertSpec = {
  /**
   * Uygulama içi çalmanın kaynağı (`soundAssets.ts` / `.android.ts`).
   * iOS'ta `require()` edilmiş varlık; Android'de `res/raw`'daki bildirim
   * kopyasının adı — aynı dosya pakete iki kez girmesin diye.
   */
  asset: AudioSource;
  /**
   * İşletim sistemi bildirimi için dosya **adı** (yol değil).
   *
   * Expo belgesi bunu açıkça söylüyor: `sounds` dizisine eklenen dosyaya
   * yalnızca temel adıyla başvurulur. Uzantı platforma göre değişir —
   * `osSoundFile()`.
   */
  file: string;
  /** Şartnamedeki tekrar sayısı (§2.1). */
  repeat: number;
  /** Ekranda ve kayıtta görünen kısa ad. */
  label: string;
};

export const ALERTS: Readonly<Record<AlertKind, AlertSpec>> = {
  inbox: {
    asset: SOUND_SOURCES.bildirim8,
    file: osSoundFile('bildirim8'),
    repeat: 2,
    label: 'Bildirim menüsü',
  },
  feedingTick: {
    asset: SOUND_SOURCES.bildirim3,
    file: osSoundFile('bildirim3'),
    repeat: 1,
    label: 'Beslenme sayacı',
  },
  sleepTick: {
    asset: SOUND_SOURCES.bildirim1,
    file: osSoundFile('bildirim1'),
    repeat: 1,
    label: 'Uyku sayacı',
  },
  reminder: {
    asset: SOUND_SOURCES.bildirim2,
    file: osSoundFile('bildirim2'),
    repeat: 4,
    label: 'Hatırlatıcı',
  },
  taskDue: {
    asset: SOUND_SOURCES.bildirim5,
    file: osSoundFile('bildirim5'),
    repeat: 4,
    label: 'Görev zamanı',
  },
  taskOverdue: {
    asset: SOUND_SOURCES.bildirim6,
    file: osSoundFile('bildirim6'),
    repeat: 4,
    label: 'Gecikmiş görev',
  },
  /*
   * Takip Sistemi kendi sesini taşır: önceden hatırlatıcı sesini
   * (`bildirim2`) paylaşıyordu ve beslenme hatırlatıcısıyla karışıyordu.
   * `bildirim7` (3,1 sn) zaten paketli ve boştaydı — yeni derleme gerekmez.
   */
  tracker: {
    asset: SOUND_SOURCES.bildirim7,
    file: osSoundFile('bildirim7'),
    repeat: 3,
    label: 'Takip hatırlatması',
  },
};

/*
 * `bildirim4.mp3` (1.0.0'daki aşı uyarısı) hiçbir olaya bağlı olmadığı için
 * 1.0.2'den beri pakete **girmiyor** (`app.json` → `sounds`'tan çıkarıldı,
 * ~0,23 MB). Dosya `assets/notification`'da duruyor; bir olaya atanırsa
 * `sounds` dizisine ve `soundAssets*.ts`'e eklenmeli (yeni derleme gerekir —
 * zaten her sürüm yeni derlemedir).
 */

/** Periyodik sayaç sesleri — şartnamedeki aralıklar (§2.1). */
export const TICK_INTERVAL_MS: Readonly<Record<'feeding' | 'sleep', number>> = {
  /** Beslenme: sayaç aktifken her 5 dakikada 1. */
  feeding: 5 * 60_000,
  /** Uyku: sayaç aktifken her 30 dakikada 1. */
  sleep: 30 * 60_000,
};

/** Gecikmiş görev uyarısının tekrar aralığı (§2.2.3). */
export const OVERDUE_INTERVAL_MS = 5 * 60_000;

/**
 * Gecikmiş görev döngüsünün güvenlik zaman aşımı (§2.2.3).
 *
 * Şartname "veya maksimum 24 saatlik güvenlik zamanaşımı" diyor: kullanıcı
 * görevi hiç kapatmazsa uyarı sonsuza kadar çalmasın.
 */
export const OVERDUE_MAX_MS = 24 * 60 * 60_000;
