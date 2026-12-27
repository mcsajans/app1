import React, { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from './BottomSheet';
import { Icon } from './Icon';
import { Button, ButtonRow, Field, FormError } from './ui';
import { ApiError, errorText } from '../core/api/client';
import { deleteMyAccount } from '../core/auth/accountDeletion';
import { PLAY_SUBSCRIPTIONS_URL, REMOVE_ADS_AVAILABLE } from '../core/purchases/types';
import { useEntitlementStore } from '../core/purchases/useEntitlementStore';
import { useBabyStore } from '../core/stores/useBabyStore';
import type { Baby } from '../core/types';
import { colors, radius, spacing, typography } from '../core/theme';

/**
 * "Hesabımı sil" penceresi (Google Play: uygulama içi hesap silme).
 *
 * Sunucu: `DELETE /api/v1/auth/me`. Akış bilerek üç adımlı: neyin olacağını
 * oku → şifreni yaz → son bir onay. Geri alınamayan bir işlem tek dokunuşla
 * yapılamamalı.
 *
 * Bebek listesi bellekteki depodan çiziliyor (ek istek yok). Karar
 * sunucudakiyle aynı: sahibi olduğun HER bebek (aileyle paylaşılsa bile)
 * kayıtlarıyla silinir; sahibi olmadığın bebeklerde yalnızca senin girdiğin
 * kayıtlar silinir ve üyeliğin kalkar.
 *
 * Reklam tetiği YOK.
 */
export function DeleteAccountSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const babies = useBabyStore((s) => s.babies);
  const entitlement = useEntitlementStore((s) => s.entitlement);
  const adsRemoved = useEntitlementStore((s) => s.adsRemoved());
  /** Elle verilmiş hakta iptal edilecek bir mağaza aboneliği yok. */
  const hasSubscription = adsRemoved && entitlement.source === 'subscription';

  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);

  // Her açılış temiz başlar: önceki denemenin şifresi ve hatası kalmasın.
  const [prevVisible, setPrevVisible] = useState(visible);
  if (prevVisible !== visible) {
    setPrevVisible(visible);
    if (visible) {
      setPassword('');
      setError(null);
      setFieldError(null);
      setBusy(false);
    }
  }

  const run = async () => {
    setBusy(true);
    setError(null);
    setFieldError(null);
    try {
      await deleteMyAccount(password);
      // Başarılıysa oturum kapandı; App.tsx giriş ekranına geçer ve pencere sökülür.
    } catch (err) {
      if (err instanceof ApiError && err.fields?.password) setFieldError(err.fields.password);
      else setError(errorText(err));
      setBusy(false);
    }
  };

  const confirm = () => {
    if (!password || busy) return;
    Alert.alert(
      'Hesabın kalıcı olarak silinsin mi?',
      'Bu işlem geri alınamaz.',
      [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Evet, sil', style: 'destructive', onPress: () => void run() },
      ],
    );
  };

  return (
    <BottomSheet
      visible={visible}
      title="Hesabımı sil"
      busy={busy}
      avoidKeyboard
      onClose={onClose}
    >
      <View style={s.badge}>
        <Icon name="warning" size={28} color={colors.danger} />
      </View>

      <Text style={s.lead}>
        Oluşturduğun tüm bebek profilleri, aileyle paylaşılmış olsalar bile tüm
        kayıtlarıyla silinir; aile üyeleri bu profillere erişemez. Başkalarının
        bebeklerine eklediğin kayıtlar da silinir. Bu işlem geri alınamaz.
      </Text>

      <View style={s.list}>
        {[
          'Hesabın ve kişisel bilgilerin (ad, e-posta, telefon) silinir.',
          'Başkalarının bebeklerindeki üyeliğin kalkar; o bebekler ve sahiplerinin kayıtları durur.',
          'Bu cihazdaki kopya, planlı bildirimler ve takvime eklenen hatırlatmalar da kaldırılır.',
        ].map((line) => (
          <View key={line} style={s.listRow}>
            <Text style={s.bullet}>•</Text>
            <Text style={s.listText}>{line}</Text>
          </View>
        ))}
      </View>

      {babies.length > 0 ? (
        <View style={s.babies}>
          {babies.map((b) => {
            const fate = fateOf(b);
            return (
              <View key={b.id} style={s.babyRow}>
                <Icon name="babies" size={20} color={colors.textSoft} />
                <View style={s.babyText}>
                  <Text style={s.babyName} numberOfLines={1}>
                    {b.firstName}
                    {b.lastName ? ` ${b.lastName}` : ''}
                  </Text>
                  {fate.detail ? <Text style={s.babyDetail}>{fate.detail}</Text> : null}
                </View>
                <Text style={[s.fate, fate.deleted && s.fateDeleted]}>{fate.label}</Text>
              </View>
            );
          })}
        </View>
      ) : null}

      {hasSubscription ? (
        <View style={s.subscription}>
          <Text style={s.subscriptionText}>
            Reklamsız aboneliğin hesapla birlikte <Text style={s.strong}>otomatik iptal
            edilmez</Text>. Ücretlendirilmemek için önce Google Play&apos;den iptal et.
          </Text>
          <Button
            label="Aboneliği yönet"
            variant="ghost"
            onPress={() => void Linking.openURL(PLAY_SUBSCRIPTIONS_URL)}
          />
        </View>
      ) : !REMOVE_ADS_AVAILABLE ? null : (
        // iOS'ta Google Play anılmaz (Guideline 2.3.10) — REMOVE_ADS_AVAILABLE.
        <Text style={s.keep}>
          Reklamsız abonelik aldıysan Google Play aboneliği hesapla birlikte iptal olmaz;
          Google Play &gt; Ödemeler ve abonelikler bölümünden iptal etmelisin.
        </Text>
      )}

      <Field
        label="Onaylamak için şifreni gir"
        value={password}
        onChangeText={(v) => {
          setPassword(v);
          if (fieldError) setFieldError(null);
        }}
        secureTextEntry
        revealable
        autoComplete="password"
        textContentType="password"
        error={fieldError}
        editable={!busy}
      />

      {error ? <FormError message={error} /> : null}

      <ButtonRow>
        <Button
          label={busy ? 'Siliniyor…' : 'Hesabımı kalıcı olarak sil'}
          variant="danger"
          onPress={confirm}
          disabled={busy || password.length === 0}
        />
        <Button label="Vazgeç" variant="ghost" onPress={onClose} disabled={busy} />
      </ButtonRow>
    </BottomSheet>
  );
}

/** Sunucudaki karar (`lib/accountDeletion.ts` → planBabies) ile aynı kural. */
function fateOf(b: Baby): { label: string; detail: string | null; deleted: boolean } {
  if (!b.isOwner) {
    return { label: 'Kayıtların silinir', detail: 'Bebek sahibinde kalır', deleted: false };
  }
  const others = Math.max(0, b.memberCount - 1);
  return {
    label: 'Silinir',
    detail: others > 0
      ? `Aileyle paylaşılıyor — ${others} kişi erişimini kaybedecek`
      : null,
    deleted: true,
  };
}

const s = StyleSheet.create({
  badge: {
    alignSelf: 'center', width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#FDECEC', alignItems: 'center', justifyContent: 'center',
  },
  lead: { ...typography.small, color: colors.text, fontWeight: '700', lineHeight: 20 },
  list: { gap: 4 },
  listRow: { flexDirection: 'row', gap: 6 },
  bullet: { ...typography.small, color: colors.textFaint },
  listText: { ...typography.small, color: colors.textSoft, flex: 1, lineHeight: 19 },
  babies: {
    backgroundColor: colors.surface, borderRadius: radius.md,
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
  },
  babyRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs,
  },
  babyText: { flex: 1 },
  babyName: { ...typography.body, color: colors.text },
  babyDetail: { ...typography.tiny, color: colors.danger },
  fate: { ...typography.tiny, color: colors.textSoft, fontWeight: '700' },
  fateDeleted: { color: colors.danger },
  subscription: {
    backgroundColor: colors.primarySoft, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm,
  },
  subscriptionText: { ...typography.small, color: colors.text, lineHeight: 19 },
  strong: { fontWeight: '800' },
  keep: { ...typography.tiny, color: colors.textFaint, lineHeight: 17 },
});
