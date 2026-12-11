import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BottomSheet } from '../../components/BottomSheet';
import { DateField, TimeField } from '../../components/DateTimeField';
import { Icon, LibraryIcon, hasLibraryGlyph } from '../../components/Icon';
import { Button, ButtonRow, FormError } from '../../components/ui';
import type { Id } from '../../core/api/endpoints';
import {
  TRACKER_COLORS, localDate, trackerService,
  type Tracker, type TrackerColor, type TrackerRepeat,
} from '../../core/api/modules';
import { withSaveFeedback } from '../../core/feedback/withSaveFeedback';
import { colors, radius, spacing, typography } from '../../core/theme';
import {
  DEFAULT_TRACKER_COLOR, DEFAULT_TRACKER_OFFSETS,
  ITEM_TITLE_MAX, TRACKER_NAME_MAX, draftToInputs, newSyncUuid,
  nextDraftDate, offsetsLabel, repeatLabel, sanitizeRepeat, validateDraft, type ItemDraft,
} from './trackerFormat';
import { trackerGlyph } from './iconCatalog';
import { cleanFields, fieldToDraft, type FieldDraft } from './trackerFields';
import { TrackerFieldsEditor } from './TrackerFieldsEditor';
import {
  ColorChips, IconPicker, OffsetChips, RepeatPicker, paletteOf, trackerErrorText,
} from './trackerUi';
import { useTrackerStore } from './useTrackerStore';

const asColor = (c: string | null | undefined): TrackerColor =>
  (TRACKER_COLORS as readonly string[]).includes(c ?? '') ? (c as TrackerColor) : DEFAULT_TRACKER_COLOR;
/** Saklanan değer (eski kısa anahtar da olabilir) → kütüphane adı. */
const asIcon = (i: string | null | undefined): string => trackerGlyph(i, hasLibraryGlyph);

let rowSeq = 0;
const newRow = (date: string): ItemDraft => ({ key: `r${++rowSeq}`, title: '', date, time: null });

/**
 * Takip Sistemi kurulum / düzenleme penceresi.
 *
 * Kurulumda ad, renk, ikon, hatırlatma ve **takvim** aynı pencerede girilir;
 * "Kaydet" tek bir istekle takip sistemini ve öğelerini birlikte oluşturur.
 * Düzenlemede takvim satırları gösterilmez — öğeler detay ekranında tek tek
 * yönetiliyor.
 *
 * Ebeveyn her açılışta `key` değiştirerek formu sıfırlar; böylece alanlar
 * yalnızca ilk render'da başlangıç değerlerinden kurulur.
 */
export function TrackerFormSheet({
  visible,
  babyId,
  editing,
  onClose,
}: {
  visible: boolean;
  babyId: Id;
  /** Doluysa düzenleme kipi. */
  editing: Tracker | null;
  onClose: () => void;
}) {
  const afterWrite = useTrackerStore((s) => s.afterWrite);

  const [name, setName] = useState(editing?.name ?? '');
  const [color, setColor] = useState<TrackerColor>(asColor(editing?.color));
  const [icon, setIcon] = useState<string>(asIcon(editing?.icon));
  const [offsets, setOffsets] = useState<number[]>(
    editing ? (editing.default_offsets ?? [...DEFAULT_TRACKER_OFFSETS]) : [...DEFAULT_TRACKER_OFFSETS],
  );
  const [repeat, setRepeat] = useState<TrackerRepeat | null>(sanitizeRepeat(editing?.repeat_reminder));
  const [rows, setRows] = useState<ItemDraft[]>([]);
  const [fieldDrafts, setFieldDrafts] = useState<FieldDraft[]>(
    () => (editing?.fields ?? []).map(fieldToDraft),
  );
  const savedFieldKeys = (editing?.fields ?? []).map((f) => f.key);
  /** Aynı formun yeniden denenmesi sunucuda ikinci kayıt açmasın. */
  const [syncUuid] = useState(newSyncUuid);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tone = paletteOf(color);

  const updateRow = (key: string, patch: Partial<ItemDraft>) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const save = async () => {
    const problem = validateDraft(name, editing ? [] : rows);
    if (problem) {
      setError(problem);
      return;
    }
    const cleaned = cleanFields(fieldDrafts);
    if (cleaned.error) {
      setError(cleaned.error);
      return;
    }
    setBusy(true);
    setError(null);
    const fields = {
      name: name.trim(), color, icon, default_offsets: offsets, repeat_reminder: repeat,
      fields: cleaned.fields,
    };
    try {
      await withSaveFeedback<unknown>(() =>
        editing
          ? trackerService.update(editing.id, fields)
          : trackerService.create(babyId, { sync_uuid: syncUuid, ...fields, items: draftToInputs(rows) }),
      );
      await afterWrite(babyId);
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
      title={editing ? 'Takip sistemini düzenle' : 'Takip Sistemi Kur'}
      subtitle={editing
        ? 'Öğeleri ve verileri takip sisteminin kendi ekranından ekleyip düzenleyebilirsin.'
        : 'Adını, takvimini ve veri alanlarını sen belirle; her öğe için hatırlatma alırsın.'}
    >
      <View style={s.card}>
        <Text style={s.label}>Ad *</Text>
        <View style={s.nameRow}>
          {/* Ana ekrandaki karenin küçük önizlemesi. */}
          <View style={[s.preview, { backgroundColor: tone.tint }]}>
            <LibraryIcon glyph={icon} size={24} color={colors.text} />
          </View>
          <TextInput
            style={[s.input, s.nameInput]}
            value={name}
            onChangeText={setName}
            placeholder="Ör. Diş çıkarma, Kreş hazırlığı"
            placeholderTextColor={colors.textFaint}
            maxLength={TRACKER_NAME_MAX}
            editable={!busy}
            autoCapitalize="sentences"
          />
        </View>

        <Text style={s.label}>Renk</Text>
        <ColorChips value={color} onChange={setColor} disabled={busy} />

        <Text style={s.label}>İkon</Text>
        <IconPicker value={icon} tint={tone.tint} onChange={setIcon} disabled={busy} />

        <Text style={s.label}>Tekrarlayan hatırlatma</Text>
        <RepeatPicker value={repeat} onChange={setRepeat} disabled={busy} />
        <Text style={s.hint}>{repeatLabel(repeat) ?? 'Düzenli hatırlatma yok'}</Text>

        <Text style={s.label}>Öğe hatırlatması</Text>
        <OffsetChips value={offsets} onChange={setOffsets} disabled={busy} />
        <Text style={s.hint}>
          {offsets.length ? `${offsetsLabel(offsets)}. Saati olmayan öğeler 09:00'da hatırlatılır.` : 'Hatırlatma yok'}
        </Text>
      </View>

      {!editing ? (
        <View style={s.card}>
          <View style={s.calendarHead}>
            <Text style={s.cardTitle}>Takvim</Text>
            <Text style={s.hint}>{rows.length ? `${rows.length} öğe` : 'İsteğe bağlı'}</Text>
          </View>

          {rows.length === 0 ? (
            <Text style={s.hint}>
              Tarihli öğeleri şimdi ekleyebilir ya da daha sonra takip sisteminin ekranından girebilirsin.
            </Text>
          ) : null}

          {rows.map((row, index) => (
            <View key={row.key} style={s.itemRow}>
              <View style={s.itemHead}>
                <Text style={s.itemIndex}>{index + 1}. öğe</Text>
                <Pressable
                  onPress={() => setRows((prev) => prev.filter((r) => r.key !== row.key))}
                  disabled={busy}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={`${index + 1}. öğeyi kaldır`}
                >
                  <Icon name="close" size={18} color={colors.textSoft} />
                </Pressable>
              </View>
              <TextInput
                style={s.input}
                value={row.title}
                onChangeText={(t) => updateRow(row.key, { title: t })}
                placeholder="Ör. İlk adım"
                placeholderTextColor={colors.textFaint}
                maxLength={ITEM_TITLE_MAX}
                editable={!busy}
                autoCapitalize="sentences"
              />
              <View style={s.whenRow}>
                <View style={s.whenDate}>
                  <DateField
                    value={row.date}
                    onChange={(d) => updateRow(row.key, { date: d })}
                    disabled={busy}
                  />
                </View>
                <View style={s.whenTime}>
                  <TimeField
                    value={row.time}
                    placeholder="Saat (isteğe bağlı)"
                    onChange={(t) => updateRow(row.key, { time: t })}
                    onClear={() => updateRow(row.key, { time: null })}
                    disabled={busy}
                  />
                </View>
              </View>
            </View>
          ))}

          <Pressable
            onPress={() => setRows((prev) => [...prev, newRow(nextDraftDate(prev, localDate()))])}
            disabled={busy}
            style={({ pressed }) => [s.addRow, pressed && s.pressed]}
            accessibilityRole="button"
          >
            <Icon name="plus" size={18} color={colors.primary} />
            <Text style={s.addRowText}>Öğe ekle</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={s.card}>
        <View style={s.calendarHead}>
          <Text style={s.cardTitle}>Veri alanları</Text>
          <Text style={s.hint}>{fieldDrafts.length ? `${fieldDrafts.length} alan` : 'İsteğe bağlı'}</Text>
        </View>
        {fieldDrafts.length === 0 ? (
          <Text style={s.hint}>
            Takip ederken kaydetmek istediğin bilgilerin alanlarını tanımla: tarih & saat, metin,
            çoktan seçmeli, çoklu seçim ya da sayı. Verileri takip sisteminin ekranından girersin.
          </Text>
        ) : null}
        <TrackerFieldsEditor
          value={fieldDrafts}
          onChange={setFieldDrafts}
          disabled={busy}
          savedKeys={savedFieldKeys}
        />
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
  cardTitle: { ...typography.h3, color: colors.text },
  label: { ...typography.small, color: colors.textSoft, fontWeight: '600', marginTop: spacing.xs },
  hint: { ...typography.small, color: colors.textSoft },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  preview: {
    width: 50,
    height: 50,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameInput: { flex: 1 },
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
  calendarHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  itemRow: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
  },
  itemHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  itemIndex: { ...typography.tiny, color: colors.textSoft, fontWeight: '700' },
  whenRow: { flexDirection: 'row', gap: spacing.sm },
  whenDate: { flex: 3 },
  whenTime: { flex: 2 },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.primary,
  },
  addRowText: { ...typography.small, color: colors.primary, fontWeight: '700' },
  pressed: { opacity: 0.7 },
});
