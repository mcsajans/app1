import React, { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '../core/auth/useAuthStore';
import { useBabyStore } from '../core/stores/useBabyStore';
import { usePagesStore } from '../core/pages/usePagesStore';
import {
  PERMISSIONS, usePermissionStore, type PermissionState,
} from '../core/permissions/usePermissionStore';
import { Icon, type IconName } from '../components/Icon';
import { colors, spacing, typography } from '../core/theme';
import { Button, Card, Screen, SectionTitle } from '../components/ui';
import { ResetDataSheet } from '../components/ResetDataSheet';
import { DeleteAccountSheet } from '../components/DeleteAccountSheet';

/**
 * Ayarlar.
 *
 * İki şey bilinçli olarak burada DEĞİL:
 *  - **Modül aç/kapa**: aktiflik sistem genelidir ve yalnızca yönetim
 *    panelinden (`/admin/modules`) değiştirilir (TEKNIK_DOKUMAN.md §9.1).
 *  - **Hesap bilgileri ve çıkış**: üst şeritteki profil düğmesinden açılan
 *    hesap panelinde. Aynı eylemin iki ayrı yerde durması, hangisinin
 *    yetkili olduğunu belirsizleştiriyordu.
 *
 * Modül kısayolları da kaldırıldı: alt sekme çubuğu kalktıktan sonra tüm açık
 * modüller ana ekrandaki ızgarada duruyor.
 */
export default function SettingsScreen() {
  const [resetOpen, setResetOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const babies = useBabyStore((s) => s.babies);
  const user = useAuthStore((s) => s.user);

  const legalPages = usePagesStore((st) => st.items);
  const hydratePages = usePagesStore((st) => st.hydrate);
  const refreshPages = usePagesStore((st) => st.refresh);

  // Önce önbellek (ağ beklemeden kart dolsun), sonra tazeleme. Tazeleme
  // başarısızsa önbellekteki liste kalır; ağı olmayan kullanıcıyı gizlilik
  // politikasından mahrum bırakmamak için hata yüzeye çıkarılmıyor.
  useEffect(() => {
    void hydratePages().then(() => refreshPages().catch(() => {}));
  }, [hydratePages, refreshPages]);

  const permStatuses = usePermissionStore((st) => st.statuses);
  const askPermission = usePermissionStore((st) => st.ask);
  const refreshPermissions = usePermissionStore((st) => st.refresh);

  // Kullanıcı telefonun ayarlarından izni açıp geri dönmüş olabilir; ekran
  // her açıldığında gerçek durum okunur.
  useEffect(() => {
    void refreshPermissions();
  }, [refreshPermissions]);

  return (
    <Screen>
      <SectionTitle hint="Hesabını üst şeritteki profil düğmesinden yönetebilirsin.">
        Hesap
      </SectionTitle>
      <Card>
        <Info label="Ad soyad" value={user?.full_name ?? '—'} />
        <Info label="E-posta" value={user?.email ?? '—'} />
        <Info label="Telefon" value={user?.phone ?? '—'} />
        <Info label="Kayıtlı bebek" value={`${babies.length}`} />
      </Card>

      <SectionTitle hint="Vermediğin izinler yalnızca ilgili özelliği susturur; uygulamanın geri kalanı çalışır.">
        İzinler
      </SectionTitle>
      <Card>
        {PERMISSIONS.map((p) => (
          <PermissionRow
            key={p.key}
            icon={p.icon}
            title={p.title}
            reason={p.reason}
            state={permStatuses[p.key]}
            onAsk={() => void askPermission(p.key)}
          />
        ))}
      </Card>

      {/*
        Yasal metinler. Google Play, gizlilik politikasına uygulamanın
        İÇİNDEN ulaşılabilmesini bekliyor.

        Liste `GET /pages` ucundan geliyor; hangi sayfaların görüneceği
        yönetim panelinde "Uygulamada göster" kutusuyla seçilir. Burada
        sabit bir bağlantı listesi tutulsaydı, yeni bir hukuki metin
        eklemek uygulamayı yeniden derlemeyi gerektirirdi.

        Metin uygulama içinde çizilmiyor, cihazın tarayıcısında açılıyor:
        gövdeyi burada işlemek, sunucudaki sınırlı Markdown işleyicisini
        ikinci kez yazmak olurdu.
      */}
      <SectionTitle hint="Metinler yönetim panelinden yazılır; bağlantılar her zaman güncel hâli açar.">
        Yasal
      </SectionTitle>
      <Card>
        {legalPages.length === 0 ? (
          <Text style={styles.legalEmpty}>
            Yasal metinler yüklenemedi. İnternet bağlantını kontrol edip bu ekranı
            yeniden aç.
          </Text>
        ) : (
          legalPages.map((page) => (
            <Pressable
              key={page.slug}
              style={styles.legalRow}
              accessibilityRole="link"
              accessibilityLabel={`${page.title} — tarayıcıda açılır`}
              onPress={() => void Linking.openURL(page.url)}
            >
              <Icon name="legal" size={20} color={colors.textSoft} />
              <Text style={styles.legalTitle}>{page.title}</Text>
              <Icon name="chevron" size={20} color={colors.textFaint} />
            </Pressable>
          ))
        )}
      </Card>

      {/*
        Veri sıfırlama en SONDA duruyor: geri alınamaz bir işlem, ayarların
        tepesinde yanlışlıkla dokunulabilecek bir yerde olmamalı. Düğmeye
        basmak hiçbir şey silmez, yalnızca onay penceresini açar.
      */}
      <SectionTitle hint="Geri alınamayan işlemler; her biri önce açıklama ve onay ister.">
        Veriler
      </SectionTitle>
      <Card>
        <Text style={styles.resetText}>
          Seçtiğin bebeğe ait tüm kayıtları (beslenme, uyku, bez, sağma, görev
          ve hatırlatıcı) kalıcı olarak siler. Bu işlem geri alınamaz.
        </Text>
        <View style={styles.resetGap} />
        <Button label="Verileri sıfırla" variant="danger" onPress={() => setResetOpen(true)} />

        {/*
          Hesap silme (Google Play: uygulama içi hesap ve veri silme).
          "Verileri sıfırla"nın hemen altında, aynı bölümde. Düğme yalnızca
          açıklama + şifre + son onay isteyen pencereyi açar.
        */}
        <View style={styles.resetDivider} />
        <Text style={styles.resetText}>
          Hesabını, kişisel bilgilerini ve oluşturduğun tüm bebek profillerini (aileyle
          paylaşılanlar dahil) kayıtlarıyla kalıcı olarak siler.
        </Text>
        <View style={styles.resetGap} />
        <Button label="Hesabımı sil" variant="danger" onPress={() => setDeleteOpen(true)} />
      </Card>

      <ResetDataSheet visible={resetOpen} onClose={() => setResetOpen(false)} />
      <DeleteAccountSheet visible={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </Screen>
  );
}

const PERM_LABEL: Record<PermissionState, string> = {
  granted: 'Verildi',
  denied: 'Reddedildi',
  undetermined: 'Sorulmadı',
};

/**
 * Tek izin satırı.
 *
 * Reddedilmiş bir izni uygulama **yeniden soramaz** (Android'de sistem istemi
 * bir daha görünmez), bu yüzden orada düğme yerine telefonun ayarlarına
 * yönlendiren bir açıklama gösterilir — tıklanıp hiçbir şey olmaması
 * kullanıcıyı uygulamanın bozuk olduğuna inandırırdı.
 */
function PermissionRow({
  icon, title, reason, state, onAsk,
}: {
  icon: IconName;
  title: string;
  reason: string;
  state: PermissionState;
  onAsk: () => void;
}) {
  const tint =
    state === 'granted' ? colors.success : state === 'denied' ? colors.danger : colors.textFaint;

  return (
    <View style={styles.permRow}>
      <View style={styles.permIcon}>
        <Icon name={icon} size={22} color={colors.primary} />
      </View>
      <View style={styles.permText}>
        <Text style={styles.permTitle}>{title}</Text>
        <Text style={styles.permReason}>{reason}</Text>
        {state === 'denied' ? (
          <Text style={styles.permHint}>
            Telefonun Ayarlar → Uygulamalar → Bebiqa ekranından açabilirsin.
          </Text>
        ) : null}
      </View>
      {state === 'undetermined' ? (
        <Pressable onPress={onAsk} style={styles.permBtn} accessibilityRole="button">
          <Text style={styles.permBtnText}>İzin ver</Text>
        </Pressable>
      ) : (
        <Text style={[styles.permState, { color: tint }]}>{PERM_LABEL[state]}</Text>
      )}
    </View>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  resetText: { ...typography.small, color: colors.textSoft, lineHeight: 19 },
  resetGap: { height: spacing.sm },
  resetDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  infoLabel: { ...typography.small, color: colors.textSoft },

  // ── yasal metin satırı ──
  legalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  legalTitle: { ...typography.body, color: colors.text, flex: 1 },
  legalEmpty: { ...typography.small, color: colors.textSoft, lineHeight: 19 },

  // ── izin satırı ──
  permRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  permIcon: { fontSize: 22, marginTop: 1 },
  permText: { flex: 1, gap: 2 },
  permTitle: { ...typography.body, color: colors.text, fontWeight: '600' },
  permReason: { ...typography.small, color: colors.textSoft },
  permHint: { ...typography.tiny, color: colors.textFaint, marginTop: 2 },
  permState: { ...typography.tiny, fontWeight: '700', marginTop: 4 },
  permBtn: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 999,
    backgroundColor: colors.primarySoft,
  },
  permBtnText: { ...typography.tiny, color: colors.primary, fontWeight: '700' },
  infoValue: { ...typography.small, color: colors.text, fontWeight: '600', flexShrink: 1 },
});
