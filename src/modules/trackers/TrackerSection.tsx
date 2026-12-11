import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { ModuleTile } from '../../components/home';
import { Icon, hasLibraryGlyph } from '../../components/Icon';
import { Card } from '../../components/ui';
import type { Id } from '../../core/api/endpoints';
import { trackerService, type Tracker } from '../../core/api/modules';
import { navigateTo } from '../../core/navigation/navigationRef';
import { colors, radius, shadow, spacing, typography } from '../../core/theme';
import { trackerGlyph } from './iconCatalog';
import { progressLabel } from './trackerFormat';
import { TrackerFormSheet } from './TrackerFormSheet';
import { ActionSheet, paletteOf, trackerErrorText } from './trackerUi';
import { useTrackerStore } from './useTrackerStore';

/**
 * Ana ekrandaki "Takip Sistemi" bölümü.
 *
 * Başlıktaki + kurulum penceresini açar; kurulan her takip sistemi Hızlı
 * İşlemler kutularıyla **aynı** karede (aynı 4 sütun, aynı ölçü) listelenir.
 * Karede ilerleme ("3/8") ve geciken öğe varsa kırmızı nokta durur.
 *
 * Modül panelden kapatıldığında bu bileşen hiç çizilmez (HomeScreen).
 */
export function TrackerSection({ babyId, canEdit }: { babyId: Id; canEdit: boolean }) {
  const storeBaby = useTrackerStore((s) => s.babyId);
  const trackers = useTrackerStore((s) => s.trackers);
  const loading = useTrackerStore((s) => s.loading);
  const error = useTrackerStore((s) => s.error);
  const load = useTrackerStore((s) => s.load);
  const afterWrite = useTrackerStore((s) => s.afterWrite);

  const [open, setOpen] = useState(false);
  /** Her açılışta form sıfırdan kurulsun diye anahtar değişir. */
  const [formKey, setFormKey] = useState(0);
  /** Pencere düzenleme kipindeyse düzenlenen takip sistemi; kurulumda null. */
  const [editing, setEditing] = useState<Tracker | null>(null);
  /** Basılı tutulan kutunun menüsü (Aç / Düzenle / Sil). */
  const [menuFor, setMenuFor] = useState<Tracker | null>(null);

  /*
   * Ekran odağa her geldiğinde tazelenir: ilk açılış, bebek değişimi ve
   * başka cihazdan yapılan değişiklikler aynı yoldan. (`useFocusEffect` ilk
   * odakta da çalışıyor; ayrı bir `useEffect` çift istek atardı.)
   */
  useFocusEffect(
    useCallback(() => {
      void load(babyId);
    }, [babyId, load]),
  );

  const list = storeBaby === babyId ? trackers : [];

  const startCreate = () => {
    setEditing(null);
    setFormKey((k) => k + 1);
    setOpen(true);
  };

  const startEdit = (t: Tracker) => {
    setEditing(t);
    setFormKey((k) => k + 1);
    setOpen(true);
  };

  /**
   * Ana sayfadan silme. Detay ekranındaki ⋮ → Sil ile aynı onay metni ve aynı
   * uç; silmeden sonra `afterWrite` listeyi tazeler ve planlı bildirimleri
   * yeniden kurar (silinen sistemin alarmları düşer).
   */
  const confirmRemove = (t: Tracker) =>
    Alert.alert(
      'Takip sistemini sil',
      `"${t.name}" ve içindeki tüm öğeler silinsin mi? Bu işlem geri alınamaz.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => void (async () => {
            try {
              await trackerService.remove(t.id);
              await afterWrite(babyId);
            } catch (err) {
              Alert.alert('Silinemedi', trackerErrorText(err));
            }
          })(),
        },
      ],
    );

  return (
    <>
      <View style={s.sectionRow}>
        <Text style={s.section}>Takip Sistemi</Text>
        {canEdit ? (
          <Pressable
            onPress={startCreate}
            style={({ pressed }) => [s.addBtn, pressed && s.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Takip sistemi kur"
            hitSlop={8}
          >
            <Icon name="plus" size={22} color={colors.surface} />
          </Pressable>
        ) : null}
      </View>

      {list.length === 0 ? (
        <Pressable
          onPress={canEdit ? startCreate : undefined}
          disabled={!canEdit}
          style={({ pressed }) => (pressed ? s.pressed : null)}
          accessibilityRole={canEdit ? 'button' : undefined}
        >
          <Card>
            <Text style={s.hint}>
              {loading ? 'Yükleniyor…' : error ? `Takip sistemleri alınamadı — ${error}` : 'Henüz takip sistemi yok.'}
            </Text>
            {canEdit && !loading && !error ? (
              <Text style={s.cta}>Kendi takvimini kurmak için dokun</Text>
            ) : null}
          </Card>
        </Pressable>
      ) : (
        <View style={s.grid}>
          {list.map((t) => (
            <ModuleTile
              key={t.id}
              tint={paletteOf(t.color).tint}
              icon="trackers"
              glyph={trackerGlyph(t.icon, hasLibraryGlyph)}
              label={t.name}
              badge={progressLabel(t.done_count, t.total_count)}
              alert={t.overdue_count > 0}
              accessibilityHint={
                t.overdue_count > 0 ? `${t.overdue_count} geciken öğe` : undefined
              }
              onPress={() => navigateTo('trackerDetail', { trackerId: t.id })}
              onLongPress={canEdit ? () => setMenuFor(t) : undefined}
            />
          ))}
        </View>
      )}
      {canEdit && list.length > 0 ? (
        <Text style={s.hint}>Düzenlemek veya silmek için kutuya basılı tut.</Text>
      ) : null}

      <ActionSheet
        visible={menuFor !== null}
        title={menuFor?.name ?? ''}
        onClose={() => setMenuFor(null)}
        actions={
          menuFor
            ? [
                {
                  key: 'open', label: 'Aç', icon: 'eye',
                  onPress: () => navigateTo('trackerDetail', { trackerId: menuFor.id }),
                },
                { key: 'edit', label: 'Düzenle', icon: 'note', onPress: () => startEdit(menuFor) },
                {
                  key: 'delete', label: 'Sil', icon: 'trash', destructive: true,
                  onPress: () => confirmRemove(menuFor),
                },
              ]
            : []
        }
      />

      <TrackerFormSheet
        key={formKey}
        visible={open}
        babyId={babyId}
        editing={editing}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

const s = StyleSheet.create({
  // Başlık ve ızgara ölçüleri HomeScreen'deki Hızlı İşlemler ile aynı.
  section: { ...typography.h2, color: colors.text, flexShrink: 1 },
  sectionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  addBtn: {
    width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', ...shadow.card,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, rowGap: spacing.lg },
  hint: { ...typography.small, color: colors.textSoft },
  cta: { ...typography.small, color: colors.primary, fontWeight: '700' },
  pressed: { opacity: 0.7 },
});
