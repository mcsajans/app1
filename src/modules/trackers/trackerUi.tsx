import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { BottomSheet } from '../../components/BottomSheet';
import { TimeField } from '../../components/DateTimeField';
import { Icon, LibraryIcon, libraryGlyphNames, type IconName } from '../../components/Icon';
import { TRACKER_COLORS, type TrackerColor, type TrackerRepeat } from '../../core/api/modules';
import { colors, radius, spacing, trackerPalette, typography } from '../../core/theme';
import { ApiError, errorText } from '../../core/api/client';
import { searchGlyphs } from './iconCatalog';
import {
  REPEAT_FREQ_CHOICES, REPEAT_MONTH_DAY_MAX, TRACKER_OFFSET_CHOICES, WEEKDAY_CHOICES,
  defaultRepeat, describeFieldErrors,
} from './trackerFormat';

/**
 * Takip Sistemi ekranlarının ortak parçaları: palet çözümü, renk/ikon/
 * hatırlatma seçicileri ve eylem sayfası.
 */

/**
 * Hata metni: 422'de ilk alan hatası (öğe numarasıyla), diğer durumlarda
 * sunucunun Türkçe mesajı (sınır aşımı, yetki…).
 */
export function trackerErrorText(err: unknown): string {
  if (err instanceof ApiError) return describeFieldErrors(err.fields) ?? err.message;
  return errorText(err);
}

/** Palet anahtarı → tema tonları; bilinmeyen ya da boş anahtar maviye düşer. */
export function paletteOf(color: string | null | undefined) {
  return trackerPalette[(color ?? '') as TrackerColor] ?? trackerPalette.blue;
}

/** Renk seçici: sekiz pastel daire, seçili olanın içinde tik. */
export function ColorChips({
  value,
  onChange,
  disabled,
}: {
  value: TrackerColor;
  onChange: (c: TrackerColor) => void;
  disabled?: boolean;
}) {
  return (
    <View style={s.row}>
      {TRACKER_COLORS.map((c) => {
        const on = c === value;
        const tone = trackerPalette[c];
        return (
          <Pressable
            key={c}
            onPress={() => onChange(c)}
            disabled={disabled}
            hitSlop={4}
            style={[s.swatch, { backgroundColor: tone.tint }, on && { borderColor: tone.strong }]}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, disabled }}
            accessibilityLabel={`Renk: ${COLOR_LABELS[c]}`}
          >
            {on ? <Icon name="tick" size={18} color={colors.text} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const COLOR_LABELS: Record<TrackerColor, string> = {
  blue: 'mavi', yellow: 'sarı', lavender: 'lavanta', mint: 'nane',
  pink: 'pembe', peach: 'şeftali', sage: 'adaçayı', lilac: 'leylak',
};

/** Izgarada bir seferde gösterilen ikon sayısı; "Daha fazla göster" bir o kadar ekler. */
const ICON_PAGE = 48;

/**
 * İkon seçici: kütüphaneden (Material Design Icons, ~7400 ikon) arama ile.
 *
 * Arama kutusu boşken nötr bir başlangıç seçkisi görünür; yazınca hem
 * İngilizce ad parçasıyla ("star", "car") hem Türkçe karşılıkla ("kalp",
 * "oyuncak") aranır. Sağlık çağrışımlı ikonlar listede hiç yoktur
 * (`iconCatalog.ts`). Seçili ikon sonuçlarda değilse listenin başına eklenir
 * ki seçim görünür kalsın.
 *
 * Ayrı bir sayfa yerine form içinde açık duruyor: kurulum penceresi zaten
 * bir alt sayfa, üstüne ikinci bir sayfa açmak ve kaydırma alanı içinde
 * sanal liste kullanmak sorun çıkarıyordu.
 */
export function IconPicker({
  value,
  tint,
  onChange,
  disabled,
}: {
  value: string;
  tint: string;
  onChange: (glyph: string) => void;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(ICON_PAGE);

  const results = useMemo(() => searchGlyphs(libraryGlyphNames(), query, 2000), [query]);
  const visible = useMemo(() => {
    const page = results.slice(0, shown);
    return page.includes(value) || query.trim() ? page : [value, ...page.filter((g) => g !== value)];
  }, [results, shown, value, query]);

  const onQuery = (q: string) => {
    setQuery(q);
    setShown(ICON_PAGE);
  };

  return (
    <View style={s.picker}>
      <View style={s.searchBox}>
        <Icon name="search" size={20} color={colors.textFaint} />
        <TextInput
          value={query}
          onChangeText={onQuery}
          placeholder="İkon ara: kalp, oyuncak, araba, star…"
          placeholderTextColor={colors.textFaint}
          style={s.searchInput}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          editable={!disabled}
          accessibilityLabel="İkon ara"
        />
        {query ? (
          <Pressable onPress={() => onQuery('')} hitSlop={8} accessibilityLabel="Aramayı temizle">
            <Icon name="close" size={18} color={colors.textSoft} />
          </Pressable>
        ) : null}
      </View>

      <Text style={s.pickerHint}>
        {query.trim()
          ? results.length > 0
            ? `${results.length} ikon bulundu`
            : 'Bu aramayla ikon bulunamadı. Başka bir kelime dene.'
          : 'Önerilenler — tüm kütüphane için ara'}
      </Text>

      <View style={s.row}>
        {visible.map((g) => {
          const on = g === value;
          return (
            <Pressable
              key={g}
              onPress={() => onChange(g)}
              disabled={disabled}
              style={[s.iconChip, on && { backgroundColor: tint, borderColor: colors.primary }]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, disabled }}
              accessibilityLabel={`İkon: ${g.replace(/-/g, ' ')}`}
            >
              <LibraryIcon glyph={g} size={22} color={on ? colors.text : colors.textSoft} />
            </Pressable>
          );
        })}
      </View>

      {results.length > shown ? (
        <Pressable
          onPress={() => setShown((n) => n + ICON_PAGE)}
          style={({ pressed }) => [s.more, pressed && s.pressed]}
          accessibilityRole="button"
        >
          <Text style={s.moreText}>Daha fazla göster ({results.length - shown})</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Hatırlatma seçimi — çoklu; hiçbiri seçili değilse hatırlatma yok. */
export function OffsetChips({
  value,
  onChange,
  disabled,
}: {
  value: readonly number[];
  onChange: (next: number[]) => void;
  disabled?: boolean;
}) {
  return (
    <View style={s.row}>
      {TRACKER_OFFSET_CHOICES.map((o) => {
        const on = value.includes(o.value);
        return (
          <Pressable
            key={o.value}
            onPress={() =>
              onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value])
            }
            disabled={disabled}
            style={[s.chip, on && s.chipOn]}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on, disabled }}
          >
            <Text style={[s.chipText, on && s.chipTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const MONTH_DAYS = Array.from({ length: REPEAT_MONTH_DAY_MAX }, (_, i) => i + 1);

/**
 * Tekrarlayan hatırlatma seçicisi: Yok / Her gün / Her hafta / Her ay, sonra
 * sıklığa göre haftanın günü ya da ayın günü ve saat.
 */
export function RepeatPicker({
  value,
  onChange,
  disabled,
}: {
  value: TrackerRepeat | null;
  onChange: (next: TrackerRepeat | null) => void;
  disabled?: boolean;
}) {
  return (
    <View style={s.repeat}>
      <View style={s.row}>
        {REPEAT_FREQ_CHOICES.map((o) => {
          const on = (value?.freq ?? null) === o.value;
          return (
            <Pressable
              key={o.value ?? 'none'}
              onPress={() => onChange(o.value === null ? null : defaultRepeat(o.value, value))}
              disabled={disabled}
              style={[s.chip, on && s.chipOn]}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, disabled }}
            >
              <Text style={[s.chipText, on && s.chipTextOn]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {value?.freq === 'weekly' ? (
        <View style={s.row}>
          {WEEKDAY_CHOICES.map((d) => {
            const on = value.weekday === d.value;
            return (
              <Pressable
                key={d.value}
                onPress={() => onChange({ ...value, weekday: d.value })}
                disabled={disabled}
                style={[s.dayCell, on && s.chipOn]}
                accessibilityRole="radio"
                accessibilityLabel={d.label}
                accessibilityState={{ selected: on, disabled }}
              >
                <Text style={[s.chipText, on && s.chipTextOn]}>{d.short}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {value?.freq === 'monthly' ? (
        <View style={s.row}>
          {MONTH_DAYS.map((d) => {
            const on = value.day === d;
            return (
              <Pressable
                key={d}
                onPress={() => onChange({ ...value, day: d })}
                disabled={disabled}
                style={[s.dayCell, on && s.chipOn]}
                accessibilityRole="radio"
                accessibilityLabel={`Ayın ${d}. günü`}
                accessibilityState={{ selected: on, disabled }}
              >
                <Text style={[s.chipText, on && s.chipTextOn]}>{d}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {value ? (
        <TimeField
          value={value.time}
          onChange={(t) => onChange({ ...value, time: t })}
          disabled={disabled}
        />
      ) : null}
    </View>
  );
}

export type SheetAction = {
  key: string;
  label: string;
  icon: IconName;
  destructive?: boolean;
  onPress: () => void;
};

/**
 * Küçük eylem sayfası — bir satıra dokununca açılan seçenekler. Eylem
 * seçildiğinde önce sayfa kapanır, sonra eylem çalışır (eylem bir onay
 * penceresi açıyorsa iki pencere üst üste binmesin).
 */
export function ActionSheet({
  visible,
  title,
  subtitle,
  actions,
  onClose,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  actions: SheetAction[];
  onClose: () => void;
}) {
  return (
    <BottomSheet visible={visible} title={title} subtitle={subtitle} onClose={onClose}>
      <View style={s.actions}>
        {actions.map((a, index) => (
          <Pressable
            key={a.key}
            onPress={() => {
              onClose();
              a.onPress();
            }}
            style={({ pressed }) => [
              s.action,
              index > 0 && s.actionDivider,
              pressed && s.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={a.label}
          >
            <Icon
              name={a.icon}
              size={22}
              color={a.destructive ? colors.danger : colors.text}
            />
            <Text style={[s.actionText, a.destructive && s.actionDanger]}>{a.label}</Text>
          </Pressable>
        ))}
      </View>
    </BottomSheet>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconChip: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Chip görünümü `components/records.tsx` → `Chips` ile aynı.
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  repeat: { gap: spacing.sm },
  dayCell: {
    width: 40,
    height: 36,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { ...typography.small, color: colors.textSoft },
  chipTextOn: { color: colors.primary, fontWeight: '700' },
  actions: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginTop: spacing.xs,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    minHeight: 52,
  },
  actionDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  actionText: { ...typography.body, color: colors.text, fontWeight: '600' },
  actionDanger: { color: colors.danger },
  pressed: { opacity: 0.7 },
  picker: { gap: spacing.sm },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
    backgroundColor: colors.surfaceSoft, paddingHorizontal: spacing.md, minHeight: 48,
  },
  searchInput: { flex: 1, ...typography.body, color: colors.text, paddingVertical: spacing.sm },
  pickerHint: { ...typography.tiny, color: colors.textSoft },
  more: {
    alignSelf: 'center', paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.pill, backgroundColor: colors.primarySoft,
  },
  moreText: { ...typography.small, color: colors.primary, fontWeight: '700' },
});
