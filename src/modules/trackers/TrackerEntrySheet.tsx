import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BottomSheet } from '../../components/BottomSheet';
import { DateField, MomentField, TimeField } from '../../components/DateTimeField';
import { Button, ButtonRow, FormError } from '../../components/ui';
import {
  trackerService, type Tracker, type TrackerEntry, type TrackerField,
} from '../../core/api/modules';
import { withSaveFeedback } from '../../core/feedback/withSaveFeedback';
import { colors, radius, spacing, typography } from '../../core/theme';
import { ITEM_NOTE_MAX, newSyncUuid } from './trackerFormat';
import {
  ENTRY_TEXT_MAX, draftToValues, emptyEntryDraft, entryToDraft, joinDateTime, localParts,
  splitDateTime, type EntryDraft,
} from './trackerFields';
import { trackerErrorText } from './trackerUi';

/**
 * Veri girişi / düzenleme sayfası (takip sisteminin ekranından).
 *
 * Takip sisteminin alan tanımlarından form üretir: metin kutusu, sayı
 * kutusu (birimiyle), tarih & saat seçicisi, tek seçim ve çoklu seçim
 * çipleri. Boş bırakılan alan gönderilmez; en az bir alan ya da not gerekir.
 *
 * Ebeveyn her açılışta `key` değiştirerek formu sıfırlar.
 */
export function TrackerEntrySheet({
  visible,
  tracker,
  editing,
  onClose,
  onSaved,
}: {
  visible: boolean;
  tracker: Tracker;
  editing: TrackerEntry | null;
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}) {
  const fields = tracker.fields ?? [];
  const [draft, setDraft] = useState<EntryDraft>(
    editing ? entryToDraft(fields, editing) : emptyEntryDraft(fields),
  );
  const [recordedAt, setRecordedAt] = useState<number>(
    () => (editing ? Date.parse(editing.recorded_at) : Date.now()),
  );
  const [note, setNote] = useState(editing?.note ?? '');
  const [syncUuid] = useState(newSyncUuid);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = (key: string, v: string | string[]) => setDraft((d) => ({ ...d, [key]: v }));

  const save = async () => {
    const { values, error: problem } = draftToValues(fields, draft);
    if (problem) {
      setError(problem);
      return;
    }
    if (!Object.keys(values).length && !note.trim()) {
      setError('En az bir alanı doldur.');
      return;
    }
    if (!Number.isFinite(recordedAt)) {
      setError('Kayıt zamanını seç.');
      return;
    }
    setBusy(true);
    setError(null);
    const body = {
      recorded_at: new Date(recordedAt).toISOString(),
      values,
      note: note.trim() || null,
    };
    try {
      await withSaveFeedback<unknown>(() =>
        editing
          ? trackerService.updateEntry(editing.id, body)
          : trackerService.addEntry(tracker.id, { sync_uuid: syncUuid, ...body }),
      );
      await onSaved();
      onClose();
    } catch (err) {
      setError(trackerErrorText(err));
    } finally {
      setBusy(false);
    }
  };

  const renderField = (f: TrackerField) => {
    const v = draft[f.key];
    switch (f.type) {
      case 'text':
        return (
          <TextInput
            style={[s.input, s.multiline]}
            value={typeof v === 'string' ? v : ''}
            onChangeText={(t) => set(f.key, t)}
            placeholder="Değer gir"
            placeholderTextColor={colors.textFaint}
            maxLength={ENTRY_TEXT_MAX}
            multiline
            textAlignVertical="top"
            editable={!busy}
          />
        );
      case 'number':
        return (
          <View style={s.numberRow}>
            <TextInput
              style={[s.input, s.numberInput]}
              value={typeof v === 'string' ? v : ''}
              onChangeText={(t) => set(f.key, t.replace(/[^0-9,.\-]/g, ''))}
              placeholder="0"
              placeholderTextColor={colors.textFaint}
              keyboardType="decimal-pad"
              maxLength={20}
              editable={!busy}
            />
            {f.unit ? <Text style={s.unit}>{f.unit}</Text> : null}
          </View>
        );
      case 'datetime': {
        const { date, time } = splitDateTime(v);
        return (
          <View style={s.whenRow}>
            <View style={s.whenDate}>
              <DateField
                value={date}
                onChange={(d) => set(f.key, joinDateTime(d, time ?? localParts(new Date()).time))}
                onClear={date ? () => set(f.key, '') : undefined}
                disabled={busy}
              />
            </View>
            <View style={s.whenTime}>
              <TimeField
                value={time}
                placeholder="Saat"
                onChange={(t) => set(f.key, joinDateTime(date ?? localParts(new Date()).date, t))}
                disabled={busy}
              />
            </View>
          </View>
        );
      }
      case 'single':
      case 'multi': {
        const picked = f.type === 'multi'
          ? (Array.isArray(v) ? v : [])
          : (typeof v === 'string' && v ? [v] : []);
        return (
          <View style={s.chips}>
            {(f.options ?? []).map((o) => {
              const on = picked.includes(o);
              return (
                <Pressable
                  key={o}
                  onPress={() => {
                    if (f.type === 'single') set(f.key, on ? '' : o);
                    else set(f.key, on ? picked.filter((x) => x !== o) : [...picked, o]);
                  }}
                  disabled={busy}
                  style={[s.chip, on && s.chipOn]}
                  accessibilityRole={f.type === 'single' ? 'radio' : 'checkbox'}
                  accessibilityState={f.type === 'single' ? { selected: on } : { checked: on }}
                >
                  <Text style={[s.chipText, on && s.chipTextOn]}>{o}</Text>
                </Pressable>
              );
            })}
          </View>
        );
      }
      default:
        return null;
    }
  };

  return (
    <BottomSheet
      visible={visible}
      busy={busy}
      avoidKeyboard
      onClose={onClose}
      title={editing ? 'Veriyi düzenle' : 'Veri gir'}
      subtitle={tracker.name}
    >
      <View style={s.card}>
        <MomentField label="Kayıt zamanı" value={recordedAt} onChange={setRecordedAt} disabled={busy} />

        {fields.map((f) => (
          <View key={f.key} style={s.fieldBlock}>
            <Text style={s.label}>
              {f.label}
              {f.type === 'multi' ? <Text style={s.labelHint}>  · birden fazla seçilebilir</Text> : null}
            </Text>
            {renderField(f)}
          </View>
        ))}

        <View style={s.fieldBlock}>
          <Text style={s.label}>Not</Text>
          <TextInput
            style={[s.input, s.multiline]}
            value={note}
            onChangeText={setNote}
            placeholder="İsteğe bağlı"
            placeholderTextColor={colors.textFaint}
            maxLength={ITEM_NOTE_MAX}
            multiline
            textAlignVertical="top"
            editable={!busy}
          />
        </View>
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
    gap: spacing.md,
  },
  fieldBlock: { gap: spacing.xs },
  label: { ...typography.small, color: colors.textSoft, fontWeight: '600' },
  labelHint: { ...typography.tiny, color: colors.textFaint, fontWeight: '400' },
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
  numberRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  numberInput: { flex: 1 },
  unit: { ...typography.body, color: colors.textSoft, fontWeight: '600' },
  whenRow: { flexDirection: 'row', gap: spacing.sm },
  whenDate: { flex: 3 },
  whenTime: { flex: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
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
