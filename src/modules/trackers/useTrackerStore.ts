import { create } from 'zustand';

import { errorText } from '../../core/api/client';
import type { Id } from '../../core/api/endpoints';
import { trackerService, type Tracker } from '../../core/api/modules';
import { useNotificationStore } from '../../core/notifications/useNotificationStore';

/**
 * Takip sistemleri listesinin paylaşılan hâli.
 *
 * Ana ekrandaki kareler ve detay ekranı aynı listeyi gösteriyor; detayda
 * yapılan bir değişiklik (öğe tamamlama, ad değiştirme) ana ekrana dönüldüğünde
 * ayrı bir istek beklemeden görünsün diye liste burada tutulur.
 *
 * Görevler ve hatırlatıcılar gibi **çevrimiçi** çalışır: yerel SQLite
 * önbelleği yok, yazma işlemleri doğrudan sunucuya gider.
 */
type TrackerState = {
  /** Listenin ait olduğu bebek; bebek değişince eski liste gösterilmez. */
  babyId: Id | null;
  trackers: Tracker[];
  loading: boolean;
  error: string | null;
  load: (babyId: Id | null) => Promise<void>;
  /**
   * Her yazmadan sonra: liste tazelenir ve cihazdaki bildirimler yeniden
   * planlanır (tarih, saat ya da durum değişmiş olabilir).
   */
  afterWrite: (babyId: Id) => Promise<void>;
};

let seq = 0;

export const useTrackerStore = create<TrackerState>((set, get) => ({
  babyId: null,
  trackers: [],
  loading: false,
  error: null,

  load: async (babyId) => {
    const mine = ++seq;
    if (babyId === null) {
      set({ babyId: null, trackers: [], loading: false, error: null });
      return;
    }
    // Bebek değiştiyse önceki bebeğin kareleri bir an bile görünmesin.
    if (get().babyId !== babyId) set({ babyId, trackers: [] });
    set({ loading: true });
    try {
      const { trackers } = await trackerService.list(babyId);
      if (mine !== seq) return;
      set({ babyId, trackers, loading: false, error: null });
    } catch (err) {
      if (mine !== seq) return;
      set({ loading: false, error: errorText(err) });
    }
  },

  afterWrite: async (babyId) => {
    // Bildirim eşitlemesi beklenmez: izin yoksa ya da ağ yavaşsa ekranın
    // tazelenmesini geciktirmemeli. Hata kendi deposunda görünür kalıyor.
    void useNotificationStore.getState().sync(babyId).catch(() => undefined);
    await get().load(babyId);
  },
}));
