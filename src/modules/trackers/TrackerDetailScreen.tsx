import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Icon, LibraryIcon, hasLibraryGlyph } from '../../components/Icon';
import { ReadOnlyBanner, useCanEdit } from '../../components/permission';
import { Button, Card, EmptyState, FormError, Loading, Screen } from '../../components/ui';
import { showAdAfterAction } from '../../core/ads/adService';
import {
  localDate, trackerService, type TrackerEntry, type TrackerItem,
} from '../../core/api/modules';
import { useAsyncData } from '../../core/hooks/useAsyncData';
import type { RootStackParamList } from '../../core/navigation/navigationRef';
import { useBabyStore } from '../../core/stores/useBabyStore';
import { colors, radius, shadow, spacing, typography } from '../../core/theme';
import {
  effectiveOffsets, groupItems, isItemOverdue, itemDateLabel,
  offsetsLabel, progressRatio, reminderSummary,
} from './trackerFormat';
import { trackerGlyph } from './iconCatalog';
import { TrackerFormSheet } from './TrackerFormSheet';
import { TrackerItemSheet } from './TrackerItemSheet';
import { TrackerEntrySheet } from './TrackerEntrySheet';
import { entryLines, recordedAtLabel } from './trackerFields';
import { ActionSheet, paletteOf, trackerErrorText, type SheetAction } from './trackerUi';
import { useTrackerStore } from './useTrackerStore';

type Props = NativeStackScreenProps<RootStackParamList, 'trackerDetail'>;

/**
 * Tek bir takip sisteminin ekranı: ilerleme, Geciken / Yaklaşan /
 * Tamamlanan-Atlanan grupları ve öğe eylemleri.
 *
 * Görüntüleyici yetkisinde salt okunur: eylem sayfaları ve "Öğe ekle"
 * çizilmez (asıl engel sunucuda).
 */
export default function TrackerDetailScreen({ route, navigation }: Props) {
  const { trackerId } = route.params;
  const babyId = useBabyStore((s) => s.selected()?.id ?? null);
  const canEdit = useCanEdit();
  const afterWrite = useTrackerStore((s) => s.afterWrite);

  const data = useAsyncData(() => trackerService.items(trackerId), [trackerId]);
  const tracker = data.data?.tracker ?? null;
  const items = useMemo(() => data.data?.items ?? [], [data.data]);
  /*
   * Veri kayıtları ayrı uçtan. Eski sunucu (uç yok) ya da ağ hatası boş
   * liste sayılır: öğe listesi bu yüzden düşmemeli.
   */
  const entriesData = useAsyncData(
    () => trackerService.entries(trackerId).catch(() => ({ entries: [] as TrackerEntry[] })),
    [trackerId],
  );
  const entries = entriesData.data?.entries ?? [];

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editKey, setEditKey] = useState(0);
  const [actionItem, setActionItem] = useState<TrackerItem | null>(null);
  /** Öğe formu: `false` kapalı, `null` yeni öğe, dolu ise düzenleme. */
  const [itemForm, setItemForm] = useState<TrackerItem | null | false>(false);
  const [itemKey, setItemKey] = useState(0);
  /** Veri formu: `false` kapalı, `null` yeni kayıt, dolu ise düzenleme. */
  const [entryForm, setEntryForm] = useState<TrackerEntry | null | false>(false);
  const [entryKey, setEntryKey] = useState(0);
  const [actionEntry, setActionEntry] = useState<TrackerEntry | null>(null);
  const [showAllEntries, setShowAllEntries] = useState(false);

  const now = new Date();
  const groups = groupItems(items, now);
  const tone = paletteOf(tracker?.color);
  const done = items.filter((i) => i.status === 'done').length;
  const total = items.length;

  // Başlık takip sisteminin adı; menü yalnızca yazma yetkisi olana.
  useEffect(() => {
    navigation.setOptions({
      title: tracker?.name ?? 'Takip Sistemi',
      headerRight: canEdit && tracker
        ? () => (
            <Pressable
              onPress={() => setMenuOpen(true)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Takip sistemi seçenekleri"
            >
              <Icon name="more" size={24} color={colors.text} />
            </Pressable>
          )
        : undefined,
    });
  }, [navigation, tracker, canEdit]);

  /** Her yazmadan sonra: ekran, ana ekran listesi ve bildirimler tazelenir. */
  const refresh = async () => {
    data.reload();
    entriesData.reload();
    if (babyId !== null) await afterWrite(babyId);
  };

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await refresh();
    } catch (err) {
      setError(trackerErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  const complete = (item: TrackerItem) =>
    void run(async () => {
      await trackerService.complete(item.id);
      // Kayıt önce ve `await` ile; reklam beklenmez ve kaydı etkilemez.
      showAdAfterAction('complete');
    });

  const removeItem = (item: TrackerItem) =>
    Alert.alert('Öğeyi sil', `"${item.title}" silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => void run(() => trackerService.removeItem(item.id)) },
    ]);

  const removeTracker = () => {
    if (!tracker) return;
    Alert.alert(
      'Takip sistemini sil',
      `"${tracker.name}" ve içindeki tüm öğeler silinsin mi? Bu işlem geri alınamaz.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => void (async () => {
            setBusy(true);
            setError(null);
            try {
              await trackerService.remove(tracker.id);
              if (babyId !== null) await afterWrite(babyId);
              navigation.goBack();
            } catch (err) {
              setError(trackerErrorText(err));
              setBusy(false);
            }
          })(),
        },
      ],
    );
  };

  const openEntryForm = (entry: TrackerEntry | null) => {
    setEntryKey((k) => k + 1);
    setEntryForm(entry);
  };

  const removeEntry = (entry: TrackerEntry) =>
    Alert.alert('Veriyi sil', `${recordedAtLabel(entry.recorded_at)} kaydı silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: () => void run(() => trackerService.removeEntry(entry.id)) },
    ]);

  const openItemForm = (item: TrackerItem | null) => {
    setItemKey((k) => k + 1);
    setItemForm(item);
  };

  const itemActions = (item: TrackerItem): SheetAction[] => [
    ...(item.status === 'pending'
      ? [
          { key: 'done', label: 'Yapıldı', icon: 'check' as const, onPress: () => complete(item) },
          {
            key: 'skip', label: 'Atlandı', icon: 'skipped' as const,
            onPress: () => void run(() => trackerService.skip(item.id)),
          },
        ]
      : [
          {
            key: 'reopen', label: 'Geri al', icon: 'undo' as const,
            onPress: () => void run(() => trackerService.reopen(item.id)),
          },
        ]),
    { key: 'edit', label: 'Düzenle', icon: 'note' as const, onPress: () => openItemForm(item) },
    { key: 'delete', label: 'Sil', icon: 'trash' as const, destructive: true, onPress: () => removeItem(item) },
  ];

  if (data.loading && !data.data) {
    return (
      <Screen>
        <Card>
          <Loading label="Takip sistemi yükleniyor…" />
        </Card>
      </Screen>
    );
  }

  if (!tracker) {
    return (
      <Screen>
        <Card>
          <EmptyState
            icon="trackers"
            title="Takip sistemi açılamadı"
            detail={data.error ?? 'Silinmiş olabilir.'}
          />
          <Button label="Tekrar dene" variant="ghost" onPress={data.reload} />
        </Card>
      </Screen>
    );
  }

  const fields = tracker.fields ?? [];

  // Yeni öğe için önerilen tarih: son yaklaşan öğenin günü, yoksa bugün.
  const suggestedDate = groups.upcoming[groups.upcoming.length - 1]?.planned_date ?? localDate();

  const renderRow = (item: TrackerItem) => {
    const late = isItemOverdue(item, now);
    const closed = item.status !== 'pending';
    return (
      <Pressable
        key={item.id}
        onPress={canEdit ? () => setActionItem(item) : undefined}
        disabled={!canEdit || busy}
        style={({ pressed }) => [s.row, pressed && canEdit ? s.pressed : null]}
        accessibilityRole={canEdit ? 'button' : undefined}
        accessibilityLabel={`${item.title}, ${itemDateLabel(item, now)}`}
      >
        <View
          style={[
            s.status,
            item.status === 'done' && s.statusDone,
            item.status === 'skipped' && s.statusSkipped,
            late && s.statusLate,
          ]}
        >
          {item.status === 'done' ? <Icon name="tick" size={14} color={colors.surface} /> : null}
          {item.status === 'skipped' ? <Icon name="close" size={12} color={colors.surface} /> : null}
        </View>
        <View style={s.rowBody}>
          <Text style={[s.rowTitle, closed && s.rowTitleClosed]} numberOfLines={2}>
            {item.title}
          </Text>
          <Text style={[s.rowMeta, late && s.rowMetaLate]} numberOfLines={1}>
            {itemDateLabel(item, now)}
            {item.status === 'skipped' ? ' · atlandı' : ''}
            {item.notification_offsets !== null ? ` · ${offsetsLabel(effectiveOffsets(item.notification_offsets, null))}` : ''}
          </Text>
          {item.note ? <Text style={s.rowNote} numberOfLines={2}>{item.note}</Text> : null}
        </View>
        {canEdit ? <Icon name="chevron" size={20} color={colors.textFaint} /> : null}
      </Pressable>
    );
  };

  const renderEntry = (entry: TrackerEntry) => {
    const lines = entryLines(fields, entry);
    return (
      <Pressable
        key={entry.id}
        onPress={canEdit ? () => setActionEntry(entry) : undefined}
        disabled={!canEdit || busy}
        style={({ pressed }) => [s.row, s.entryRow, pressed && canEdit ? s.pressed : null]}
        accessibilityRole={canEdit ? 'button' : undefined}
        accessibilityLabel={`Veri, ${recordedAtLabel(entry.recorded_at, now)}`}
      >
        <View style={s.rowBody}>
          <Text style={s.entryWhen}>{recordedAtLabel(entry.recorded_at, now)}</Text>
          {lines.map((l) => (
            <Text key={l.key} style={s.entryLine}>
              <Text style={s.entryLabel}>{l.label}: </Text>
              {l.text}
            </Text>
          ))}
          {entry.note ? <Text style={s.rowNote} numberOfLines={3}>{entry.note}</Text> : null}
          {!lines.length && !entry.note ? <Text style={s.rowNote}>Gösterilecek alan yok</Text> : null}
        </View>
        {canEdit ? <Icon name="chevron" size={20} color={colors.textFaint} /> : null}
      </Pressable>
    );
  };

  const group = (title: string, list: TrackerItem[], tint?: string) =>
    list.length > 0 ? (
      <View style={s.group}>
        <View style={s.groupHead}>
          <Text style={[s.groupTitle, tint ? { color: tint } : null]}>{title}</Text>
          <Text style={s.groupCount}>{list.length}</Text>
        </View>
        <View style={s.list}>{list.map(renderRow)}</View>
      </View>
    ) : null;

  return (
    <Screen>
      <ReadOnlyBanner />
      {error ? <FormError message={error} /> : null}

      {/* ── Özet ── */}
      <View style={s.summary}>
        <View style={s.summaryHead}>
          <View style={[s.summaryIcon, { backgroundColor: tone.tint }]}>
            <LibraryIcon glyph={trackerGlyph(tracker.icon, hasLibraryGlyph)} size={28} color={colors.text} />
          </View>
          <View style={s.summaryText}>
            <Text style={s.summaryTitle} numberOfLines={2}>{tracker.name}</Text>
            <Text style={s.summaryMeta}>
              {total ? `${done}/${total} tamamlandı` : 'Henüz öğe yok'}
              {groups.overdue.length ? ` · ${groups.overdue.length} geciken` : ''}
            </Text>
          </View>
        </View>
        <View style={s.track}>
          <View
            style={[s.fill, { width: `${progressRatio(done, total) * 100}%`, backgroundColor: tone.strong }]}
          />
        </View>
        <View style={s.reminderRow}>
          <Icon name="bell" size={16} color={colors.textSoft} />
          <Text style={s.summaryMeta}>
            {reminderSummary(tracker.repeat_reminder, tracker.default_offsets)}
          </Text>
        </View>
      </View>

      {/* ── Veriler ── */}
      {fields.length > 0 || entries.length > 0 ? (
        <View style={s.group}>
          <View style={s.groupHead}>
            <Text style={s.groupTitle}>Veriler</Text>
            {entries.length ? <Text style={s.groupCount}>{entries.length}</Text> : null}
          </View>
          {canEdit && fields.length > 0 ? (
            <Button label="+ Veri gir" onPress={() => openEntryForm(null)} disabled={busy} />
          ) : null}
          {entries.length === 0 ? (
            <Card>
              <Text style={s.hint}>
                {canEdit ? 'Henüz veri girilmedi. İlk kaydı "Veri gir" ile ekle.' : 'Henüz veri girilmedi.'}
              </Text>
            </Card>
          ) : (
            <View style={s.list}>
              {(showAllEntries ? entries : entries.slice(0, ENTRY_PREVIEW)).map(renderEntry)}
              {entries.length > ENTRY_PREVIEW ? (
                <Pressable
                  onPress={() => setShowAllEntries((v) => !v)}
                  style={({ pressed }) => [s.more, pressed && s.pressed]}
                  accessibilityRole="button"
                >
                  <Text style={s.moreText}>
                    {showAllEntries ? 'Daha az göster' : `Tümünü göster (${entries.length})`}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          )}
        </View>
      ) : canEdit ? (
        <Card>
          <Text style={s.hint}>
            Veri kaydetmek için menüden “Düzenle” ile veri alanları ekle (tarih & saat, metin,
            çoktan seçmeli, çoklu seçim, sayı).
          </Text>
        </Card>
      ) : null}

      {canEdit ? (
        <Button label="+ Öğe ekle" onPress={() => openItemForm(null)} disabled={busy} />
      ) : null}

      {total === 0 ? (
        <Card>
          <Text style={s.hint}>
            {canEdit
              ? 'Takvime ilk öğeyi ekle; günü yaklaşınca hatırlatılırsın.'
              : 'Bu takip sisteminde henüz öğe yok.'}
          </Text>
        </Card>
      ) : null}

      {group('Geciken', groups.overdue, colors.danger)}
      {group('Yaklaşan', groups.upcoming)}
      {group('Tamamlanan / Atlanan', groups.closed)}

      {/* ── Sayfalar ── */}
      <ActionSheet
        visible={menuOpen}
        title={tracker.name}
        onClose={() => setMenuOpen(false)}
        actions={[
          {
            key: 'edit', label: 'Düzenle', icon: 'note',
            onPress: () => {
              setEditKey((k) => k + 1);
              setEditOpen(true);
            },
          },
          { key: 'delete', label: 'Sil', icon: 'trash', destructive: true, onPress: removeTracker },
        ]}
      />

      <ActionSheet
        visible={actionItem !== null}
        title={actionItem?.title ?? ''}
        subtitle={actionItem ? itemDateLabel(actionItem, now) : undefined}
        onClose={() => setActionItem(null)}
        actions={actionItem ? itemActions(actionItem) : []}
      />

      {babyId !== null ? (
        <TrackerFormSheet
          key={`edit-${editKey}`}
          visible={editOpen}
          babyId={babyId}
          editing={tracker}
          onClose={() => {
            setEditOpen(false);
            data.reload();
          }}
        />
      ) : null}

      <ActionSheet
        visible={actionEntry !== null}
        title="Veri"
        subtitle={actionEntry ? recordedAtLabel(actionEntry.recorded_at, now) : undefined}
        onClose={() => setActionEntry(null)}
        actions={actionEntry ? [
          { key: 'edit', label: 'Düzenle', icon: 'note', onPress: () => openEntryForm(actionEntry) },
          { key: 'delete', label: 'Sil', icon: 'trash', destructive: true, onPress: () => removeEntry(actionEntry) },
        ] : []}
      />

      {fields.length > 0 ? (
        <TrackerEntrySheet
          key={`entry-${entryKey}`}
          visible={entryForm !== false}
          tracker={tracker}
          editing={entryForm || null}
          onClose={() => setEntryForm(false)}
          onSaved={refresh}
        />
      ) : null}

      <TrackerItemSheet
        key={`item-${itemKey}`}
        visible={itemForm !== false}
        tracker={tracker}
        editing={itemForm || null}
        defaultDate={suggestedDate}
        onClose={() => setItemForm(false)}
        onSaved={refresh}
      />
    </Screen>
  );
}

/** Ekranda ilk gösterilen veri kaydı sayısı; fazlası "Tümünü göster" ile. */
const ENTRY_PREVIEW = 5;

const s = StyleSheet.create({
  pressed: { opacity: 0.7 },
  entryRow: { alignItems: 'flex-start' },
  entryWhen: { ...typography.small, color: colors.textSoft, fontWeight: '700' },
  entryLine: { ...typography.body, color: colors.text },
  entryLabel: { color: colors.textSoft },
  more: { alignItems: 'center', paddingVertical: spacing.sm },
  moreText: { ...typography.small, color: colors.primary, fontWeight: '700' },
  hint: { ...typography.small, color: colors.textSoft },

  summary: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  summaryHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  summaryIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryText: { flex: 1, gap: 2 },
  summaryTitle: { ...typography.h3, color: colors.text },
  summaryMeta: { ...typography.small, color: colors.textSoft },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },

  group: { gap: spacing.sm, marginTop: spacing.xs },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  groupTitle: { ...typography.h3, color: colors.text },
  groupCount: {
    ...typography.tiny,
    color: colors.textSoft,
    fontWeight: '700',
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    overflow: 'hidden',
  },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.card,
  },
  status: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDone: { backgroundColor: colors.success, borderColor: colors.success },
  statusSkipped: { backgroundColor: colors.textFaint, borderColor: colors.textFaint },
  statusLate: { borderColor: colors.danger },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { ...typography.h3, color: colors.text },
  rowTitleClosed: { color: colors.textSoft },
  rowMeta: { ...typography.small, color: colors.textSoft },
  rowMetaLate: { color: colors.danger, fontWeight: '600' },
  rowNote: { ...typography.tiny, color: colors.textFaint },
});
