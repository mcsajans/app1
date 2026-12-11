import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '../../components/Icon';
import type { TrackerFieldType } from '../../core/api/modules';
import { colors, radius, spacing, typography } from '../../core/theme';
import {
  FIELD_LABEL_MAX, FIELD_OPTION_MAX, FIELD_TYPE_CHOICES, FIELD_UNIT_MAX, MAX_FIELDS, MAX_OPTIONS,
  fieldTypeLabel, isChoiceType, newFieldDraft, type FieldDraft,
} from './trackerFields';

/**
 * Takip sisteminin **veri alanları** düzenleyicisi (kurulum ve düzenleme
 * penceresi).
 *
 * "+ Veri alanı ekle" beş türü gösterir: Tarih & Saat, Metin, Çoktan
 * Seçmeli, Çoklu Seçim, Sayı. Seçilen türün kartında alan adı (zorunlu),
 * sayıda isteğe bağlı birim, seçmeli türlerde seçenek listesi girilir.
 *
 * Yer tutucular bilinçli olarak nötr ("Alan adı", "Seçenek 1"): hazır alan
 * ya da örnek ad önerilmez (AGENTS.md, sağlık içeriği yasağı).
 */
export function TrackerFieldsEditor({
  value,
  onChange,
  disabled,
  /** Kayıtlı alanların anahtarları: silinirken veri kaybı uyarısı için. */
  savedKeys = [],
}: {
  value: FieldDraft[];
  onChange: (next: FieldDraft[]) => void;
  disabled?: boolean;
  savedKeys?: readonly string[];
}) {
  const [choosing, setChoosing] = useState(false);

  const update = (key: string, patch: Partial<FieldDraft>) =>
    onChange(value.map((f) => (f.key === key ? { ...f, ...patch } : f)));

  const add = (type: TrackerFieldType) => {
    onChange([...value, newFieldDraft(type, value.map((f) => f.key))]);
    setChoosing(false);
  };

  const remove = (field: FieldDraft) => {
    const drop = () => onChange(value.filter((f) => f.key !== field.key));
    if (!savedKeys.includes(field.key)) {
      drop();
      return;
    }
    Alert.alert(
      'Veri alanını kaldır',
      `"${field.label || fieldTypeLabel(field.type)}" kaldırılırsa bu alana girilmiş değerler artık gösterilmez.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Kaldır', style: 'destructive', onPress: drop },
      ],
    );
  };

  const move = (index: number, delta: -1 | 1) => {
    const j = index + delta;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[index], next[j]] = [next[j], next[index]];
    onChange(next);
  };

  return (
    <View style={s.wrap}>
      {value.map((field, index) => (
        <View key={field.key} style={s.field}>
          <View style={s.fieldHead}>
            <View style={s.typeBadge}>
              <Icon name={FIELD_TYPE_CHOICES.find((c) => c.type === field.type)?.icon ?? 'note'} size={16} color={colors.primary} />
              <Text style={s.typeText}>{fieldTypeLabel(field.type)}</Text>
            </View>
            <View style={s.headActions}>
              {value.length > 1 ? (
                <>
                  <Pressable
                    onPress={() => move(index, -1)}
                    disabled={disabled || index === 0}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Yukarı taşı"
                    style={index === 0 ? s.dim : null}
                  >
                    <View style={s.up}><Icon name="chevron" size={18} color={colors.textSoft} /></View>
                  </Pressable>
                  <Pressable
                    onPress={() => move(index, 1)}
                    disabled={disabled || index === value.length - 1}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="Aşağı taşı"
                    style={index === value.length - 1 ? s.dim : null}
                  >
                    <View style={s.down}><Icon name="chevron" size={18} color={colors.textSoft} /></View>
                  </Pressable>
                </>
              ) : null}
              <Pressable
                onPress={() => remove(field)}
                disabled={disabled}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={`${index + 1}. veri alanını kaldır`}
              >
                <Icon name="close" size={18} color={colors.textSoft} />
              </Pressable>
            </View>
          </View>

          <TextInput
            style={s.input}
            value={field.label}
            onChangeText={(t) => update(field.key, { label: t })}
            placeholder="Alan adı"
            placeholderTextColor={colors.textFaint}
            maxLength={FIELD_LABEL_MAX}
            editable={!disabled}
            autoCapitalize="sentences"
          />

          {field.type === 'number' ? (
            <TextInput
              style={s.input}
              value={field.unit}
              onChangeText={(t) => update(field.key, { unit: t })}
              placeholder="Birim (isteğe bağlı)"
              placeholderTextColor={colors.textFaint}
              maxLength={FIELD_UNIT_MAX}
              editable={!disabled}
              autoCapitalize="none"
            />
          ) : null}

          {isChoiceType(field.type) ? (
            <View style={s.options}>
              <Text style={s.hint}>
                {field.type === 'single'
                  ? 'Seçenekler — veri girerken biri seçilir'
                  : 'Seçenekler — veri girerken bir ya da daha fazlası seçilir'}
              </Text>
              {field.options.map((opt, oi) => (
                <View key={oi} style={s.optionRow}>
                  <Icon
                    name={field.type === 'single' ? 'fieldSingle' : 'fieldMulti'}
                    size={16}
                    color={colors.textFaint}
                  />
                  <TextInput
                    style={[s.input, s.optionInput]}
                    value={opt}
                    onChangeText={(t) =>
                      update(field.key, { options: field.options.map((o, i) => (i === oi ? t : o)) })}
                    placeholder={`Seçenek ${oi + 1}`}
                    placeholderTextColor={colors.textFaint}
                    maxLength={FIELD_OPTION_MAX}
                    editable={!disabled}
                    autoCapitalize="sentences"
                  />
                  {field.options.length > 2 ? (
                    <Pressable
                      onPress={() => update(field.key, { options: field.options.filter((_, i) => i !== oi) })}
                      disabled={disabled}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel={`Seçenek ${oi + 1}'i kaldır`}
                    >
                      <Icon name="close" size={16} color={colors.textSoft} />
                    </Pressable>
                  ) : null}
                </View>
              ))}
              {field.options.length < MAX_OPTIONS ? (
                <Pressable
                  onPress={() => update(field.key, { options: [...field.options, ''] })}
                  disabled={disabled}
                  style={({ pressed }) => [s.addOption, pressed && s.pressed]}
                  accessibilityRole="button"
                >
                  <Icon name="plus" size={16} color={colors.primary} />
                  <Text style={s.addOptionText}>Seçenek ekle</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      ))}

      {choosing ? (
        <View style={s.chooser}>
          <Text style={s.hint}>Alan türünü seç</Text>
          <View style={s.typeGrid}>
            {FIELD_TYPE_CHOICES.map((c) => (
              <Pressable
                key={c.type}
                onPress={() => add(c.type)}
                disabled={disabled}
                style={({ pressed }) => [s.typeChoice, pressed && s.pressed]}
                accessibilityRole="button"
              >
                <Icon name={c.icon} size={22} color={colors.primary} />
                <Text style={s.typeChoiceText}>{c.label}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={() => setChoosing(false)} hitSlop={8} accessibilityRole="button">
            <Text style={s.cancel}>Vazgeç</Text>
          </Pressable>
        </View>
      ) : value.length < MAX_FIELDS ? (
        <Pressable
          onPress={() => setChoosing(true)}
          disabled={disabled}
          style={({ pressed }) => [s.addRow, pressed && s.pressed]}
          accessibilityRole="button"
        >
          <Icon name="plus" size={18} color={colors.primary} />
          <Text style={s.addRowText}>Veri alanı ekle</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { gap: spacing.sm },
  hint: { ...typography.small, color: colors.textSoft },
  field: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
  },
  fieldHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  up: { transform: [{ rotate: '-90deg' }] },
  down: { transform: [{ rotate: '90deg' }] },
  dim: { opacity: 0.3 },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  typeText: { ...typography.tiny, color: colors.primary, fontWeight: '700' },
  input: {
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    ...typography.body,
    color: colors.text,
  },
  options: { gap: spacing.xs },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  optionInput: { flex: 1, height: 42 },
  addOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xs },
  addOptionText: { ...typography.small, color: colors.primary, fontWeight: '700' },
  chooser: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderStyle: 'dashed',
  },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  typeChoice: {
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  typeChoiceText: { ...typography.small, color: colors.text, fontWeight: '700' },
  cancel: { ...typography.small, color: colors.textSoft, textAlign: 'center', fontWeight: '600' },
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
