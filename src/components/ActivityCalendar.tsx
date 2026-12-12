import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { Icon, type IconName } from './Icon';
import { Button, FormError, Loading } from './ui';
import { humanDuration } from './records';
import { errorText } from '../core/api/client';
import {
  bottleService, calendarService, diaperService, localDate, reminderService, sleepService,
  taskService, trackerService, type CalendarActivity, type CalendarDay,
} from '../core/api/modules';
import { useAsyncData } from '../core/hooks/useAsyncData';
import { navigateTo, openModule } from '../core/navigation/navigationRef';
import { onReminderClosed } from '../core/notifications/reminderAlarms';
import { onTaskClosed } from '../core/notifications/taskAlarms';
import { useNotificationStore } from '../core/notifications/useNotificationStore';
import { colors, radius, spacing, typography } from '../core/theme';
import { ActionSheet, type SheetAction } from '../modules/trackers/trackerUi';
import {
  CALENDAR_DOTS, WEEKDAY_HEADERS, activityTitle, monthGrid, monthTitle, shiftMonth, dayTitle,
  type DotKey,
} from './activityCalendarFormat';

/*
 * Aynı tarihe/hatırlatıcıya ikinci kez basıldığında da Hatırlatıcılar
 * ekranının formu açması için her yönlendirme yeni bir `nonce` taşır.
 */
let nonceSeq = 0;
const nextNonce = () => {
  nonceSeq += 1;
  return nonceSeq;
};

const DOT_COLOR: Record<DotKey, string> = {
  activities: colors.trackSleep,
  tasks: colors.warning,
  reminders: colors.primary,
  trackers: colors.trackDiaper,
};

const ACTIVITY_ICON: Record<CalendarActivity['kind'], IconName> = {
  feeding: 'feeding',
  sleep: 'sleep',
  diaper: 'diaper',
};

type Selected =
  | { type: 'activity'; item: CalendarActivity }
  | { type: 'task'; item: CalendarDay['tasks'][number] }
  | { type: 'reminder'; item: CalendarDay['reminders'][number] }
  | { type: 'tracker'; item: CalendarDay['tracker_items'][number] };

/**
 * Ana ekrandaki açılır/kapanır "Aylık Aktivite Takvimi" (görev listesi G4).
 *
 * Kapalı başlar (ana ekranı uzatmasın). Açılınca ay görünümü gelir; bakım
 * kaydı, görev, tarihli hatırlatıcı veya takip öğesi olan günler renkli
 * noktalarla işaretlenir. Bir güne dokununca o günün işleri altta listelenir;
 * her satırdan **Düzenle** / **Sil** yapılabilir ve "+ Bu tarihe hatırlatıcı
 * ekle" Hatırlatıcılar formunu o tarihe ön tanımlı açar.
 *
 * Sağlık modülleri 1.0.1'de kaldırıldı; takvimde aşı/ilaç yok (§22).
 */
export function ActivityCalendar({
  babyId,
  canEdit,
  remindersOn,
}: {
  babyId: number;
  canEdit: boolean;
  /** Hatırlatıcılar modülü kapalıysa "+ Bu tarihe hatırlatıcı ekle" gizlenir. */
  remindersOn: boolean;
}) {
  const today = localDate();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(today.slice(0, 7));
  const [date, setDate] = useState(today);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monthData = useAsyncData(
    () => (open ? calendarService.month(babyId, month) : Promise.resolve(null)),
    [open, babyId, month],
  );
  const dayData = useAsyncData(
    () => (open ? calendarService.day(babyId, date) : Promise.resolve(null)),
    [open, babyId, date],
  );
  const reloadMonth = monthData.reload;
  const reloadDay = dayData.reload;

  // Başka ekranda yapılan değişiklik dönüşte görünsün.
  useFocusEffect(useCallback(() => {
    reloadMonth();
    reloadDay();
  }, [reloadMonth, reloadDay]));

  const counts = new Map((monthData.data?.days ?? []).map((d) => [d.date, d]));
  const grid = monthGrid(month);
  const day = dayData.data;

  const refreshAll = async () => {
    reloadMonth();
    reloadDay();
    void useNotificationStore.getState().sync(babyId).catch(() => undefined);
  };

  const confirmDelete = (label: string, run: () => Promise<unknown>) => {
    Alert.alert('Sil', `${label} silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          setBusy(true);
          setError(null);
          void run()
            .then(refreshAll)
            .catch((e) => setError(errorText(e)))
            .finally(() => setBusy(false));
        },
      },
    ]);
  };

  const actionsFor = (sel: Selected): SheetAction[] => {
    const edit: SheetAction = { key: 'edit', label: 'Düzenle', icon: 'note', onPress: () => editItem(sel) };
    const del: SheetAction = { key: 'delete', label: 'Sil', icon: 'trash', destructive: true, onPress: () => deleteItem(sel) };
    return canEdit ? [edit, del] : [edit];
  };

  const editItem = (sel: Selected) => {
    switch (sel.type) {
      case 'activity': {
        const a = sel.item;
        if (a.kind === 'sleep') openModule('sleep');
        else if (a.kind === 'diaper') openModule('diaper');
        else if (a.subtype === 'breast') openModule('breastfeeding', 'feeding');
        else if (a.subtype === 'solid') openModule('solid', 'feeding');
        else openModule('bottle', 'feeding');
        return;
      }
      case 'task':
        navigateTo('tasks');
        return;
      case 'reminder':
        navigateTo('reminders', { editReminderId: sel.item.id, nonce: nextNonce() });
        return;
      case 'tracker':
        navigateTo('trackerDetail', { trackerId: sel.item.tracker_id });
    }
  };

  const deleteItem = (sel: Selected) => {
    switch (sel.type) {
      case 'activity': {
        const a = sel.item;
        const remove = a.kind === 'sleep'
          ? () => sleepService.remove(a.ref_id)
          : a.kind === 'diaper'
            ? () => diaperService.remove(a.ref_id)
            : () => bottleService.remove(a.ref_id); // DELETE /feedings/:id — tüm besleme türleri
        confirmDelete(`"${activityTitle(a)}" kaydı`, remove);
        return;
      }
      case 'task':
        confirmDelete(`"${sel.item.title}" görevi`, async () => {
          // Cihazdaki görev alarmları önce kalkar (Görevler ekranıyla aynı sıra).
          const { tasks } = await taskService.list(babyId, { status: ['pending', 'in_progress', 'completed'] });
          const full = tasks.find((t) => t.id === sel.item.id);
          if (full) await onTaskClosed(full, false);
          await taskService.remove(sel.item.id);
        });
        return;
      case 'reminder':
        confirmDelete(`"${sel.item.title}" hatırlatıcısı`, async () => {
          const { reminders } = await reminderService.list(babyId);
          const full = reminders.find((r) => r.id === sel.item.id);
          if (full) await onReminderClosed(full, false);
          await reminderService.remove(sel.item.id);
        });
        return;
      case 'tracker':
        confirmDelete(`"${sel.item.title}" öğesi`, () => trackerService.removeItem(sel.item.id));
    }
  };

  const selectedTitle = (sel: Selected): string => {
    switch (sel.type) {
      case 'activity': return activityTitle(sel.item);
      case 'task': return sel.item.title;
      case 'reminder': return sel.item.title;
      case 'tracker': return `${sel.item.tracker_name} › ${sel.item.title}`;
    }
  };

  const total = day
    ? day.activities.length + day.tasks.length + day.reminders.length + day.tracker_items.length
    : 0;

  return (
    <View style={s.wrap}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={({ pressed }) => [s.head, pressed && s.pressed]}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel="Aylık aktivite takvimi"
      >
        <Icon name="calendar" size={22} color={colors.primary} />
        <Text style={s.headTitle}>Aylık Aktivite Takvimi</Text>
        <View style={open ? s.chevronUp : s.chevronDown}>
          <Icon name="chevron" size={22} color={colors.textSoft} />
        </View>
      </Pressable>

      {open ? (
        <View style={s.body}>
          {/* ── Ay başlığı ── */}
          <View style={s.monthRow}>
            <Pressable onPress={() => setMonth((m) => shiftMonth(m, -1))} hitSlop={12} accessibilityLabel="Önceki ay">
              <View style={s.chevronLeft}><Icon name="chevron" size={24} color={colors.text} /></View>
            </Pressable>
            <Text style={s.monthTitle}>{monthTitle(month)}</Text>
            <Pressable onPress={() => setMonth((m) => shiftMonth(m, 1))} hitSlop={12} accessibilityLabel="Sonraki ay">
              <Icon name="chevron" size={24} color={colors.text} />
            </Pressable>
          </View>

          {/* ── Haftanın günleri + ızgara ── */}
          <View style={s.weekRow}>
            {WEEKDAY_HEADERS.map((w) => <Text key={w} style={s.weekday}>{w}</Text>)}
          </View>
          {grid.map((week, wi) => (
            <View key={wi} style={s.weekRow}>
              {week.map((cell, ci) => {
                if (!cell) return <View key={ci} style={s.cell} />;
                const c = counts.get(cell);
                const isSel = cell === date;
                const isToday = cell === today;
                return (
                  <Pressable
                    key={cell}
                    onPress={() => setDate(cell)}
                    style={[s.cell, isSel && s.cellSel]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSel }}
                    accessibilityLabel={dayTitle(cell)}
                  >
                    <Text style={[s.cellText, isToday && s.cellToday, isSel && s.cellTextSel]}>
                      {Number(cell.slice(8))}
                    </Text>
                    <View style={s.dots}>
                      {CALENDAR_DOTS.map((d) => (c && c[d.key] > 0
                        ? <View key={d.key} style={[s.dot, { backgroundColor: DOT_COLOR[d.key] }]} />
                        : null))}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}

          <View style={s.legend}>
            {CALENDAR_DOTS.map((d) => (
              <View key={d.key} style={s.legendItem}>
                <View style={[s.dot, { backgroundColor: DOT_COLOR[d.key] }]} />
                <Text style={s.legendText}>{d.label}</Text>
              </View>
            ))}
          </View>

          {/* ── Seçili gün ── */}
          <View style={s.dayHead}>
            <Text style={s.dayTitle}>{dayTitle(date)}</Text>
            {day ? <Text style={s.dayCount}>{total ? `${total} öğe` : 'Boş'}</Text> : null}
          </View>

          {remindersOn && canEdit ? (
            <Button
              label="+ Bu tarihe hatırlatıcı ekle"
              variant="ghost"
              onPress={() => navigateTo('reminders', { newOnDate: date, nonce: nextNonce() })}
              disabled={busy}
            />
          ) : null}

          {error ? <FormError message={error} /> : null}
          {monthData.error ? <FormError message={monthData.error} /> : null}

          {!day ? (
            dayData.loading ? <Loading /> : dayData.error ? <FormError message={dayData.error} /> : null
          ) : total === 0 ? (
            <Text style={s.hint}>Bu gün için kayıt ya da planlı iş yok.</Text>
          ) : (
            <View style={s.list}>
              {day.reminders.map((r) => (
                <Row
                  key={`r${r.id}`}
                  color={DOT_COLOR.reminders}
                  icon="reminders"
                  title={r.title}
                  detail={['Hatırlatıcı', r.fixed_times.join(', ') || null, r.is_active ? null : 'kapalı'].filter(Boolean).join(' · ')}
                  onPress={() => setSelected({ type: 'reminder', item: r })}
                />
              ))}
              {day.tasks.map((t) => (
                <Row
                  key={`t${t.id}`}
                  color={DOT_COLOR.tasks}
                  icon="tasks"
                  title={t.title}
                  detail={['Görev', clock(t.due_time), t.status === 'completed' ? 'tamamlandı' : null].filter(Boolean).join(' · ')}
                  onPress={() => setSelected({ type: 'task', item: t })}
                />
              ))}
              {day.tracker_items.map((i) => (
                <Row
                  key={`i${i.id}`}
                  color={DOT_COLOR.trackers}
                  icon="trackers"
                  title={`${i.tracker_name} › ${i.title}`}
                  detail={['Takip öğesi', i.planned_time, i.status === 'done' ? 'yapıldı' : i.status === 'skipped' ? 'atlandı' : null].filter(Boolean).join(' · ')}
                  onPress={() => setSelected({ type: 'tracker', item: i })}
                />
              ))}
              {day.activities.map((a) => (
                <Row
                  key={`a${a.kind}${a.ref_id}`}
                  color={DOT_COLOR.activities}
                  icon={ACTIVITY_ICON[a.kind]}
                  title={activityTitle(a)}
                  detail={[clock(a.started_at), a.duration_sec ? humanDuration(a.duration_sec) : null, a.amount_ml ? `${Math.round(a.amount_ml)} ml` : null].filter(Boolean).join(' · ')}
                  onPress={() => setSelected({ type: 'activity', item: a })}
                />
              ))}
            </View>
          )}
        </View>
      ) : null}

      <ActionSheet
        visible={selected !== null}
        title={selected ? selectedTitle(selected) : ''}
        subtitle={dayTitle(date)}
        onClose={() => setSelected(null)}
        actions={selected ? actionsFor(selected) : []}
      />
    </View>
  );
}

/** ISO an → yerel "SS:DD". */
function clock(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function Row({
  color, icon, title, detail, onPress,
}: { color: string; icon: IconName; title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [s.row, pressed && s.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${detail}`}
    >
      <View style={[s.rowBar, { backgroundColor: color }]} />
      <Icon name={icon} size={20} color={colors.textSoft} />
      <View style={s.rowBody}>
        <Text style={s.rowTitle} numberOfLines={1}>{title}</Text>
        {detail ? <Text style={s.rowDetail} numberOfLines={1}>{detail}</Text> : null}
      </View>
      <Icon name="more" size={18} color={colors.textFaint} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  wrap: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden' },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md },
  headTitle: { ...typography.body, color: colors.text, fontWeight: '700', flex: 1 },
  chevronDown: { transform: [{ rotate: '90deg' }] },
  chevronUp: { transform: [{ rotate: '-90deg' }] },
  chevronLeft: { transform: [{ rotate: '180deg' }] },
  pressed: { opacity: 0.7 },
  body: { paddingHorizontal: spacing.md, paddingBottom: spacing.md, gap: spacing.xs },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xs },
  monthTitle: { ...typography.body, color: colors.text, fontWeight: '700' },
  weekRow: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', ...typography.tiny, color: colors.textFaint, fontWeight: '700' },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: radius.md, minHeight: 44 },
  cellSel: { backgroundColor: colors.primarySoft },
  cellText: { ...typography.small, color: colors.text },
  cellToday: { color: colors.primary, fontWeight: '800' },
  cellTextSel: { fontWeight: '800' },
  dots: { flexDirection: 'row', gap: 2, marginTop: 3, height: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingVertical: spacing.xs },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendText: { ...typography.tiny, color: colors.textSoft },
  dayHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: spacing.sm },
  dayTitle: { ...typography.body, color: colors.text, fontWeight: '700' },
  dayCount: { ...typography.small, color: colors.textSoft },
  hint: { ...typography.small, color: colors.textSoft },
  list: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingRight: spacing.sm,
    overflow: 'hidden',
  },
  rowBar: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  rowBody: { flex: 1 },
  rowTitle: { ...typography.small, color: colors.text, fontWeight: '600' },
  rowDetail: { ...typography.tiny, color: colors.textSoft },
});
