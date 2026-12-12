import React, { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';

import { Icon } from '../../components/Icon';
import { moduleReportService } from '../../core/api/modules';
import { useSaveFeedbackStore } from '../../core/feedback/useSaveFeedbackStore';
import { useAsyncData } from '../../core/hooks/useAsyncData';
import { navigateTo } from '../../core/navigation/navigationRef';
import { useBabyStore } from '../../core/stores/useBabyStore';
import { colors, radius, spacing, typography } from '../../core/theme';
import { todayLines, type ReportModuleKey } from './moduleReportFormat';

/** Kart kendini en geç bu aralıkla tazeler (açık kalan ekranda gece yarısı geçişi dâhil). */
const REFRESH_MS = 60_000;

/**
 * Uyku, beslenme ve bez ekranlarının üstündeki "Bugün" kartı
 * (görev listesi G1.1). Sayılar `GET /reports/:module?period=daily`
 * ucundan gelir; rapor ekranındaki "Günlük" sekmesiyle aynı kaynak.
 *
 * Tazelenme: ekrana dönüldüğünde, her başarılı kayıttan sonra (kaydetme
 * geri bildirimi "tamam"a geçtiğinde), `reloadKey` değiştiğinde (ekran
 * kendi listesini yenilediğinde — silme dâhil) ve dakikada bir.
 */
export function ModuleTodayCard({
  module,
  reloadKey,
  compact,
}: {
  module: ReportModuleKey;
  /** Ekranın kendi verisi değiştiğinde değişen herhangi bir değer. */
  reloadKey?: unknown;
  /** Beslenme kabuğunda sekmelerin altında ince şerit olarak. */
  compact?: boolean;
}) {
  const babyId = useBabyStore((s) => s.selectedId);
  const report = useAsyncData(
    () => (babyId ? moduleReportService.get(module, babyId, 'daily') : Promise.resolve(null)),
    [babyId, module],
  );
  const { reload } = report;

  // `reloadKey` ilk render'da da değişmiş sayılmasın — ilk yükleme zaten yapılıyor.
  const firstKey = useRef(true);
  const keyJson = JSON.stringify(reloadKey ?? null);
  useEffect(() => {
    if (firstKey.current) {
      firstKey.current = false;
      return;
    }
    reload();
  }, [keyJson, reload]);

  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  useEffect(() => {
    let last = useSaveFeedbackStore.getState().phase;
    const unsub = useSaveFeedbackStore.subscribe((st) => {
      if (st.phase === 'done' && last !== 'done') reload();
      last = st.phase;
    });
    const timer = setInterval(reload, REFRESH_MS);
    return () => {
      unsub();
      clearInterval(timer);
    };
  }, [reload]);

  if (!babyId) return null;

  const lines = report.data ? todayLines(module, report.data.totals) : null;

  return (
    <Pressable
      onPress={() => navigateTo('moduleReport', { module })}
      style={({ pressed }) => [s.card, compact && s.compact, pressed && s.pressed]}
      accessibilityRole="button"
      accessibilityLabel={lines ? `${lines.headline}. Raporu aç` : 'Raporu aç'}
    >
      <View style={s.icon}>
        <Icon name="reports" size={compact ? 18 : 22} color={colors.primary} />
      </View>
      <View style={s.body}>
        <Text style={s.kicker}>BUGÜN</Text>
        <Text style={[s.headline, compact && s.headlineCompact]} numberOfLines={2}>
          {lines ? lines.headline : report.error ? 'Özet yüklenemedi' : 'Yükleniyor…'}
        </Text>
        {lines?.detail ? <Text style={s.detail} numberOfLines={2}>{lines.detail}</Text> : null}
      </View>
      <Icon name="chevron" size={20} color={colors.textFaint} />
    </Pressable>
  );
}

/**
 * Ekranın sağ üst köşesine rapor düğmesi koyar (görev listesi G1.2).
 * Modül ekranları native-stack başlığıyla açıldığı için başlık seçeneği
 * ekranın içinden ayarlanır.
 */
export function useReportHeaderButton(module: ReportModuleKey): void {
  const navigation = useNavigation();
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => navigateTo('moduleReport', { module })}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Raporu aç"
          style={s.headerBtn}
        >
          <Icon name="reports" size={24} color={colors.text} />
        </Pressable>
      ),
    });
  }, [navigation, module]);
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  compact: {
    marginHorizontal: spacing.md,
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
  },
  pressed: { opacity: 0.75 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  kicker: { ...typography.tiny, color: colors.primary, fontWeight: '800', letterSpacing: 0.6 },
  headline: { ...typography.body, color: colors.text, fontWeight: '700' },
  headlineCompact: { ...typography.small, fontWeight: '700' },
  detail: { ...typography.small, color: colors.textSoft },
  headerBtn: { paddingHorizontal: spacing.xs },
});
