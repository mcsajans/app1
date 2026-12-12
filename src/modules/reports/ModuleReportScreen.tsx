import React, { useLayoutEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { StatTile } from '../../components/records';
import { DateField, toDateValue } from '../../components/DateTimeField';
import { Card, EmptyState, FormError, Loading, Screen, SectionTitle } from '../../components/ui';
import {
  moduleReportService, type ModuleReportPoint, type ReportRange,
} from '../../core/api/modules';
import { useAsyncData } from '../../core/hooks/useAsyncData';
import type { RootStackParamList } from '../../core/navigation/navigationRef';
import { useBabyStore } from '../../core/stores/useBabyStore';
import { colors, radius, spacing, typography } from '../../core/theme';
import {
  MODULE_REPORT_MAX_DAYS, REPORT_MODULE_TITLES, REPORT_PERIOD_KEYS, REPORT_PERIOD_LABELS,
  customRangeDays, durationText, rangeTitle, totalTiles,
  type ReportModuleKey, type ReportPeriodKey,
} from './moduleReportFormat';

type Props = NativeStackScreenProps<RootStackParamList, 'moduleReport'>;

type Metric = { key: string; label: string; color: string; format: (v: number) => string };

/**
 * Grafik serileri — modüle göre. Beslenmede birimler farklı (ml, süre,
 * adet) olduğu için seriler üst üste değil, çiple seçilerek gösterilir.
 */
const METRICS: Record<ReportModuleKey, Metric[][]> = {
  sleep: [[
    { key: 'night_sec', label: 'Gece', color: colors.trackSleep, format: durationText },
    { key: 'nap_sec', label: 'Gündüz', color: colors.primary, format: durationText },
  ]],
  feeding: [
    [{ key: 'bottle_ml', label: 'Biberon (ml)', color: colors.warning, format: (v) => `${Math.round(v)} ml` }],
    [{ key: 'breast_sec', label: 'Emzirme (süre)', color: colors.trackFeeding, format: durationText }],
    [{ key: 'count', label: 'Öğün sayısı', color: colors.primary, format: (v) => String(v) }],
  ],
  diaper: [[
    { key: 'wet_count', label: 'Çiş', color: colors.trackSleep, format: (v) => String(v) },
    { key: 'dirty_count', label: 'Kaka', color: colors.trackDiaper, format: (v) => String(v) },
  ]],
};

const DAY_MS = 86_400_000;

/**
 * Modül içi rapor ekranı (görev listesi G1.2) — uyku, beslenme veya bez.
 *
 * Hızlı sekmeler: Günlük | Haftalık | Aylık | Yıllık; "Özel" ise iki tarih
 * kutusuyla serbest aralık (en fazla 366 gün). Pencere sunucuda çözülür
 * (`GET /reports/:module`), ekran başlığı sunucunun döndürdüğü tarihleri yazar.
 */
export default function ModuleReportScreen({ route, navigation }: Props) {
  const module = route.params.module;
  const babyId = useBabyStore((s) => s.selectedId);
  const babyName = useBabyStore((s) => s.selected()?.firstName ?? '');

  const [period, setPeriod] = useState<ReportPeriodKey>('daily');
  const [start, setStart] = useState<string | null>(() => toDateValue(new Date(Date.now() - 6 * DAY_MS)));
  const [end, setEnd] = useState<string | null>(() => toDateValue(new Date()));
  const [metricIdx, setMetricIdx] = useState(0);

  useLayoutEffect(() => {
    navigation.setOptions({ title: REPORT_MODULE_TITLES[module] });
  }, [navigation, module]);

  const customDays = customRangeDays(start, end);
  const customError = period !== 'custom'
    ? null
    : customDays === null
      ? 'Başlangıç ve bitiş tarihini seç; bitiş başlangıçtan önce olamaz.'
      : customDays > MODULE_REPORT_MAX_DAYS
        ? `Aralık en fazla ${MODULE_REPORT_MAX_DAYS} gün olabilir (seçilen: ${customDays}).`
        : null;

  const range: ReportRange | null = period === 'custom' && start && end ? { startDate: start, endDate: end } : null;
  const canLoad = babyId !== null && customError === null;

  const report = useAsyncData(
    () => (canLoad ? moduleReportService.get(module, babyId!, period, range) : Promise.resolve(null)),
    [module, babyId, period, range?.startDate, range?.endDate, canLoad],
  );

  const metrics = METRICS[module];
  const series = metrics[Math.min(metricIdx, metrics.length - 1)] ?? [];
  const data = report.data;

  const tiles = useMemo(
    () => (data ? totalTiles(module, data.totals, data.days) : []),
    [data, module],
  );

  if (!babyId) {
    return (
      <Screen>
        <EmptyState icon="reports" title="Önce bir bebek profili ekle" detail="Raporlar seçili bebeğin kayıtlarından üretilir." />
      </Screen>
    );
  }

  return (
    <Screen>
      {/* ── Dönem sekmeleri ── */}
      <View style={s.tabs} accessibilityRole="tablist">
        {REPORT_PERIOD_KEYS.map((p) => {
          const on = p === period;
          return (
            <Pressable
              key={p}
              onPress={() => setPeriod(p)}
              style={[s.tab, on && s.tabOn]}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <Text style={[s.tabText, on && s.tabTextOn]} numberOfLines={1}>{REPORT_PERIOD_LABELS[p]}</Text>
            </Pressable>
          );
        })}
      </View>

      {period === 'custom' ? (
        <Card>
          <Text style={s.label}>Özel tarih aralığı</Text>
          <View style={s.dateRow}>
            <View style={s.dateCol}>
              <DateField label="Başlangıç" value={start} onChange={setStart} maximumDate={new Date()} />
            </View>
            <View style={s.dateCol}>
              <DateField label="Bitiş" value={end} onChange={setEnd} maximumDate={new Date()} />
            </View>
          </View>
          {customError ? <Text style={s.warn}>{customError}</Text> : (
            <Text style={s.hint}>{customDays} gün · en fazla {MODULE_REPORT_MAX_DAYS} gün</Text>
          )}
        </Card>
      ) : null}

      {report.error ? <FormError message={report.error} /> : null}

      {!data ? (
        report.loading ? <Loading /> : null
      ) : (
        <>
          <SectionTitle hint={babyName ? `${babyName} · ${data.days} gün` : `${data.days} gün`}>
            {rangeTitle(data.start_date, data.end_date)}
          </SectionTitle>

          <View style={s.tileGrid}>
            {tiles.map((t) => (
              <View key={t.label} style={s.tileCell}>
                <StatTile label={t.label} value={t.value} hint={t.hint} />
              </View>
            ))}
          </View>

          <Card>
            {metrics.length > 1 ? (
              <View style={s.metricRow}>
                {metrics.map((m, i) => {
                  const on = i === metricIdx;
                  return (
                    <Pressable key={m[0]!.key} onPress={() => setMetricIdx(i)} style={[s.metricChip, on && s.metricChipOn]}>
                      <Text style={[s.metricText, on && s.metricTextOn]}>{m[0]!.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
            <Text style={s.chartTitle}>
              {data.granularity === 'hour' ? 'Saat saat' : data.granularity === 'day' ? 'Gün gün' : 'Ay ay'}
            </Text>
            <BarChart series={series} points={data.series} />
          </Card>

          <Text style={s.footnote}>
            Rapor, bu bebek için girilen kayıtların özetidir.
          </Text>
        </>
      )}
    </Screen>
  );
}

/**
 * Yan yana sütunlar (yığılmamış). Harici grafik kütüphanesi yok: `View`
 * yükseklikleriyle çizim (genel Raporlar ekranıyla aynı yaklaşım). Uzun
 * pencerede etiketler seyreltilir; sütunların hepsi çizilir.
 */
function BarChart({ series, points }: { series: Metric[]; points: ModuleReportPoint[] }) {
  const max = Math.max(1, ...points.flatMap((p) => series.map((sr) => Number(p[sr.key] ?? 0))));
  const every = Math.max(1, Math.ceil(points.length / 8));
  const barWidth = points.length > 31 ? 3 : points.length > 14 ? 5 : 8;

  return (
    <View>
      <View style={s.chart}>
        {points.map((p, i) => (
          <View key={p.key} style={s.barCol}>
            <View style={s.barStack}>
              {series.map((sr) => {
                const v = Number(p[sr.key] ?? 0);
                const h = v === 0 ? 2 : Math.max(3, Math.round((v / max) * 110));
                return <View key={sr.key} style={[s.bar, { width: barWidth, height: h, backgroundColor: sr.color }]} />;
              })}
            </View>
            <Text style={s.barLabel} numberOfLines={1}>
              {i % every === 0 ? p.label : ''}
            </Text>
          </View>
        ))}
      </View>
      <View style={s.legend}>
        {series.map((sr) => (
          <View key={sr.key} style={s.legendItem}>
            <View style={[s.legendDot, { backgroundColor: sr.color }]} />
            <Text style={s.legendText}>{sr.label}</Text>
          </View>
        ))}
        <Text style={s.legendMax}>en yüksek: {series[0]?.format(max) ?? max}</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    padding: 4,
    gap: 4,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.pill },
  tabOn: { backgroundColor: colors.primary },
  tabText: { ...typography.small, color: colors.textSoft, fontWeight: '600' },
  tabTextOn: { color: colors.surface, fontWeight: '700' },
  label: { ...typography.small, color: colors.textSoft, fontWeight: '700' },
  hint: { ...typography.tiny, color: colors.textFaint, marginTop: spacing.xs },
  warn: { ...typography.tiny, color: colors.danger, fontWeight: '700', marginTop: spacing.xs },
  dateRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  dateCol: { flex: 1 },
  tileGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tileCell: { width: '48%', flexGrow: 1 },
  metricRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm },
  metricChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metricChipOn: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  metricText: { ...typography.small, color: colors.textSoft },
  metricTextOn: { color: colors.primary, fontWeight: '700' },
  chartTitle: { ...typography.small, color: colors.textSoft, fontWeight: '700' },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 1, height: 140, marginTop: spacing.sm },
  barCol: { flex: 1, alignItems: 'center', gap: 2, overflow: 'visible' },
  barStack: { flexDirection: 'row', alignItems: 'flex-end', gap: 1, height: 116 },
  bar: { borderRadius: 2 },
  barLabel: { ...typography.tiny, color: colors.textFaint, fontSize: 9, width: 40, textAlign: 'center' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm, flexWrap: 'wrap' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: radius.pill },
  legendText: { ...typography.tiny, color: colors.textSoft },
  legendMax: { ...typography.tiny, color: colors.textFaint, marginLeft: 'auto' },
  footnote: { ...typography.tiny, color: colors.textFaint, textAlign: 'center' },
});
