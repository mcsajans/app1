import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BottomSheet } from '../../components/BottomSheet';
import { DateField, TimeField } from '../../components/DateTimeField';
import { Button, ButtonRow, FormError } from '../../components/ui';
import {
  localDate, trackerService, type Tracker, type TrackerItem,
} from '../../core/api/modules';
import { withSaveFeedback } from '../../core/feedback/withSaveFeedback';
import { colors, radius, spacing, typography } from '../../core/theme';
import {
  ITEM_NOTE_MAX, ITEM_TITLE_MAX, effectiveOffsets, newSyncUuid, normalizeTime, offsetsLabel,
} from './trackerFormat';
import { OffsetChips, trackerErrorText } from './trackerUi';

/**
 * Tek öğe ekleme / düzenleme sayfası (detay ekranından).
 *
 * Hatırlatma varsayılan olarak takip sisteminin ayarını **devralır**
 * (`notification_offsets: null`). Kullanıcı bir seçeneğe dokunduğu anda öğe
 * kendi ayarına geçer; "Takip sisteminin ayarı" ile geri dönülür.
 *
 * Ebeveyn her açılışta `key` değiştirerek formu sıfırlar.
 */
export function TrackerItemSheet({
  visible,
  tracker,
  editing,
  defaultDate,
  onClose,
  onSaved,
}: {
  visible: boolean;
  tracker: Tracker;
  editing: TrackerItem | null;
  /** Yeni öğenin önerilen tarihi. */
  defaultDate?: string;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}) {
  const [title, setTitle] = useState(editing?.title ?? '');
  const [date, setDate] = useState(editing?.planned_date ?? defaultDate ?? localDate());
  const [time, setTime] = useState<string | null>(normalizeTime(editing?.planned_time));
  const [note, setNote] = useState(editing?.note ?? '');
  const [inherit, setInherit] = useState(editing ? editing.notification_offsets === null : true);
  const [offsets, setOffsets] = useState<number[]>(
    effectiveOffsets(editing?.notification_offsets, tracker.default_offsets),
  );
  const [syncUuid] = useState(newSyncUuid);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inherited = effectiveOffsets(null, tracker.default_offsets);

  const save = async () => {
    if (!title.trim()) {
      setError('Öğeye bir ad ver.');
      return;
    }
    setBusy(true);
    setError(null);
    const fields = {
      title: title.trim(),
      planned_date: date,
      planned_time: time,
      note: note.trim() || null,
      notification_offsets: inherit ? null : offsets,
    };
    try {
      await withSaveFeedback<unknown>(() =>
        editing
          ? trackerService.updateItem(editing.id, fields)
          : trackerService.addItems(tracker.id, [{ sync_uuid: syncUuid, ...fields }]),
      );
      await onSaved();
      onClose();
    } catch (err) {
      setError(trackerErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      busy={busy}
      avoidKeyboard
      onClose={onClose}
      title={editing ? 'Öğeyi düzenle' : 'Öğe ekle'}
      subtitle={tracker.name}
    >
      <View style={s.card}>
        <Text style={s.label}>Öğe adı *</Text>
        <TextInput
          style={s.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Ör. İlk adım"
          placeholderTextColor={colors.textFaint}
          maxLength={ITEM_TITLE_MAX}
          editable={!busy}
          autoCapitalize="sentences"
        />

        <View style={s.whenRow}>
          <View style={s.whenDate}>
            <DateField label="Tarih" value={date} onChange={setDate} disabled={busy} />
          </View>
          <View style={s.whenTime}>
            <TimeField
              label="Saat"
              value={time}
              placeholder="İsteğe bağlı"
              onChange={setTime}
              onClear={() => setTime(null)}
              disabled={busy}
            />
          </View>
        </View>

        <Text style={s.label}>Not</Text>
        <TextInput
          style={[s.input, s.multiline]}
          value={note}
          onChangeText={setNote}
          placeholder="Eklemek istediğin ayrıntı…"
          placeholderTextColor={colors.textFaint}
          maxLength={ITEM_NOTE_MAX}
          multiline
          textAlignVertical="top"
          editable={!busy}
        />

        <Text style={s.label}>Hatırlatma</Text>
        <Pressable
          onPress={() => {
            setInherit(true);
            setOffsets(inherited);
          }}
          disabled={busy}
          style={[s.chip, inherit && s.chipOn]}
          accessibilityRole="radio"
          accessibilityState={{ selected: inherit, disabled: busy }}
        >
          <Text style={[s.chipText, inherit && s.chipTextOn]}>Takip sisteminin ayarı</Text>
        </Pressable>
        <OffsetChips
          // Devralırken seçili görünenler takip sisteminin ayarı; ilk
          // dokunuş öğeyi kendi ayarına geçirir ve oradan değiştirir.
          value={inherit ? inherited : offsets}
          onChange={(next) => {
            setInherit(false);
            setOffsets(next);
          }}
          disabled={busy}
        />
        <Text style={s.hint}>{offsetsLabel(inherit ? inherited : offsets)}</Text>
      </View>

      {error ? <FormError message={error} /> : null}

      <ButtonRow>
        <Button
          label={busy ? 'Kaydediliyor…' : editing ? 'Değişiklikleri kaydet' : 'Kaydet'}
          onPress={() => void save()}
          disabled={busy}
        />
        <Button label="Vazgeç" variant="ghost" onPress={onClose} disabled={busy} />
      </ButtonRow>
    </BottomSheet>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  label: { ...typography.small, color: colors.textSoft, fontWeight: '600', marginTop: spacing.xs },
  hint: { ...typography.small, color: colors.textSoft },
  input: {
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: spacing.md,
    ...typography.body,
    color: colors.text,
  },
  multiline: { height: 88, paddingTop: spacing.sm },
  whenRow: { flexDirection: 'row', gap: spacing.sm },
  whenDate: { flex: 3 },
  whenTime: { flex: 2 },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  chipText: { ...typography.small, color: colors.textSoft },
  chipTextOn: { color: colors.primary, fontWeight: '700' },
});
