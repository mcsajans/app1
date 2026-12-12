import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';

import { ActionSheet } from '../trackers/trackerUi';
import { BottomSheet } from '../../components/BottomSheet';
import { Icon, type IconName } from '../../components/Icon';
import { FormError, Loading } from '../../components/ui';
import { errorText } from '../../core/api/client';
import {
  taskService, trackerService, type Reminder, type Task,
} from '../../core/api/modules';
import { navigateTo } from '../../core/navigation/navigationRef';
import {
  fireAtLabel, offsetLabel, toScheduledEntries, type ScheduledEntry,
} from '../../core/notifications/scheduledList';
import { onTaskClosed } from '../../core/notifications/taskAlarms';
import { useNotificationStore } from '../../core/notifications/useNotificationStore';
import { colors, radius, spacing, typography } from '../../core/theme';

const KIND_META: Record<ScheduledEntry['kind'], { label: string; icon: IconName }> = {
  reminder: { label: 'Hatırlatıcı', icon: 'reminders' },
  task: { label: 'Görev', icon: 'tasks' },
  tracker: { label: 'Takip Sistemi', icon: 'trackers' },
};

/**
 * Cihazda planlı tüm bildirimlerin listesi (görev listesi G3).
 *
 * Her satır: ne olduğu (tür + başlık), hangi bebek için olduğu, çalacağı
 * tarih/saat ve tekrar periyodu. Satıra dokununca:
 *
 *   - **Düzenle** → hatırlatıcı formu / görevler ekranı / takip sistemi ekranı
 *   - **Sil** → kaynak kaydı sunucudan siler, ardından tam eşitleme cihazdaki
 *     yerel alarmları iptal edip kalanları yeniden kurar. Tek bir alarmı
 *     iptal edip kaydı bırakmak işe yaramazdı: sonraki eşitleme onu geri kurardı.
 *
 * Planlayıcı yalnızca **seçili bebeğin** kayıtlarını cihaza kurar
 * (useNotificationStore.sync), bu yüzden listedeki her satırın bebeği odur.
 */
export function ScheduledNotificationsSheet({
  visible,
  babyId,
  babyName,
  reminders,
  repeatOf,
  canEdit,
  onClose,
  onEditReminder,
  onDeleteReminder,
}: {
  visible: boolean;
  babyId: number;
  babyName: string;
  reminders: Reminder[];
  /** Hatırlatıcının tekrar özeti ("Her gün", "Pzt, Çar") — ekranla aynı metin. */
  repeatOf: (r: Reminder) => string;
  canEdit: boolean;
  onClose: () => void;
  onEditReminder: (r: Reminder) => void;
  /** Ekranın kendi silme akışı (onay + takvim kaydı + sunucu + yeniden planlama). */
  onDeleteReminder: (r: Reminder) => void;
}) {
  const report = useNotificationStore((s) => s.report);
  const sync = useNotificationStore((s) => s.sync);

  const [entries, setEntries] = useState<ScheduledEntry[] | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [action, setAction] = useState<ScheduledEntry | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  // Açıldığında ve her yeniden planlamadan sonra cihazdan okunur.
  useEffect(() => {
    if (!visible) return;
    let alive = true;
    void Promise.all([
      Notifications.getAllScheduledNotificationsAsync(),
      taskService.list(babyId, { status: ['pending', 'in_progress'] }).catch(() => ({ tasks: [] as Task[] })),
    ]).then(([list, t]) => {
      if (!alive) return;
      const at = new Date();
      setNow(at);
      setEntries(toScheduledEntries(list as never, at));
      setTasks(t.tasks);
    }).catch((e) => alive && setError(errorText(e)));
    return () => { alive = false; };
  }, [visible, babyId, report]);

  const reminderOf = (e: ScheduledEntry) => (e.kind === 'reminder' ? reminders.find((r) => r.id === e.sourceId) ?? null : null);

  const repeatText = (e: ScheduledEntry): string => {
    if (e.triggerRepeat) return e.triggerRepeat;
    const r = reminderOf(e);
    // Tek seferlikte tekrar özeti tarihi yazıyor; tarih zaten bir üst satırda.
    if (r) return r.recurrence_type === 'none' ? 'Tek seferlik' : repeatOf(r);
    if (e.kind === 'task') return e.overdue ? 'Gecikme uyarısı' : 'Tek seferlik';
    return 'Tek seferlik';
  };

  const removeEntry = (e: ScheduledEntry) => {
    if (e.kind === 'reminder') {
      const r = reminderOf(e);
      if (r) onDeleteReminder(r);
      return;
    }
    const what = e.kind === 'task'
      ? 'Görev silinsin mi? Planlı tüm uyarıları da kaldırılır.'
      : e.trackerRepeat
        ? 'Takip sisteminin tekrarlayan hatırlatması kapatılsın mı?'
        : 'Takip öğesi silinsin mi? Planlı uyarıları da kaldırılır.';
    Alert.alert('Bildirimi sil', `"${e.title}"\n\n${what}`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: e.trackerRepeat ? 'Kapat' : 'Sil',
        style: 'destructive',
        onPress: () => {
          setError(null);
          const run = async () => {
            if (e.kind === 'task') {
              const task = tasks.find((t) => t.id === e.sourceId);
              if (task) await onTaskClosed(task, false);
              await taskService.remove(e.sourceId);
            } else if (e.trackerRepeat) {
              await trackerService.update(e.sourceId, { repeat_reminder: null });
            } else {
              await trackerService.removeItem(e.sourceId);
            }
            // Tam eşitleme: kalan alarmlar yeniden kurulur, silinenin yerel alarmı iptal olur.
            await sync(babyId);
          };
          void run().catch((err) => setError(errorText(err)));
        },
      },
    ]);
  };

  const editEntry = (e: ScheduledEntry) => {
    if (e.kind === 'reminder') {
      const r = reminderOf(e);
      if (r) onEditReminder(r);
      return;
    }
    onClose();
    if (e.kind === 'task') navigateTo('tasks');
    else if (e.trackerId) navigateTo('trackerDetail', { trackerId: e.trackerId });
  };

  return (
    <>
      <BottomSheet
        visible={visible}
        onClose={onClose}
        title="Planlı bildirimler"
        subtitle={`${babyName ? `${babyName} için ` : ''}cihaza kurulu bildirimler, çalma sırasına göre.`}
      >
        {error ? <FormError message={error} /> : null}
        {entries === null ? (
          <Loading />
        ) : entries.length === 0 ? (
          <Text style={s.hint}>Cihazda planlı bildirim yok.</Text>
        ) : (
          <View style={s.list}>
            {entries.map((e) => {
              const meta = KIND_META[e.kind];
              return (
                <Pressable
                  key={e.id}
                  onPress={canEdit ? () => setAction(e) : undefined}
                  disabled={!canEdit}
                  style={({ pressed }) => [s.row, pressed && canEdit ? s.pressed : null]}
                  accessibilityRole={canEdit ? 'button' : undefined}
                  accessibilityLabel={`${meta.label}: ${e.title}, ${fireAtLabel(e.at, now)}`}
                >
                  <View style={s.icon}>
                    <Icon name={meta.icon} size={20} color={colors.primary} />
                  </View>
                  <View style={s.body}>
                    <Text style={s.kind}>
                      {meta.label}{e.trackerRepeat ? ' · tekrarlayan' : ''} · {babyName || 'Seçili bebek'}
                    </Text>
                    <Text style={s.title} numberOfLines={2}>{e.title}</Text>
                    <Text style={s.when}>{fireAtLabel(e.at, now)}</Text>
                    <Text style={s.detail}>
                      {repeatText(e)}
                      {e.offsetMin ? ` · ${offsetLabel(e.offsetMin)}` : ''}
                    </Text>
                  </View>
                  {canEdit ? <Icon name="more" size={20} color={colors.textFaint} /> : null}
                </Pressable>
              );
            })}
          </View>
        )}
      </BottomSheet>

      <ActionSheet
        visible={action !== null}
        title={action?.title ?? ''}
        subtitle={action ? fireAtLabel(action.at, now) : undefined}
        onClose={() => setAction(null)}
        actions={action ? [
          { key: 'edit', label: 'Düzenle', icon: 'note', onPress: () => editEntry(action) },
          {
            key: 'delete',
            label: action.trackerRepeat ? 'Tekrarlayan hatırlatmayı kapat' : 'Sil',
            icon: 'trash',
            destructive: true,
            onPress: () => removeEntry(action),
          },
        ] : []}
      />
    </>
  );
}

const s = StyleSheet.create({
  hint: { ...typography.small, color: colors.textSoft },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  pressed: { opacity: 0.7 },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  kind: { ...typography.tiny, color: colors.textSoft, fontWeight: '700' },
  title: { ...typography.body, color: colors.text, fontWeight: '600' },
  when: { ...typography.small, color: colors.primary, fontWeight: '700' },
  detail: { ...typography.tiny, color: colors.textSoft },
});
