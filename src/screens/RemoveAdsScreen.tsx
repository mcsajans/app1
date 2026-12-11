import React, { useEffect } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Loading, Screen } from '../components/ui';
import { Icon } from '../components/Icon';
import { colors, radius, spacing, typography } from '../core/theme';
import { usePagesStore } from '../core/pages/usePagesStore';
import { useEntitlementStore } from '../core/purchases/useEntitlementStore';
import { PLAY_SUBSCRIPTIONS_URL } from '../core/purchases/types';

/**
 * Reklamları Kaldır — aylık abonelik sayfası.
 *
 * Tasarım ve gerekçeler: `modules_doc/reklam-kaldirma.md` §6.
 *
 * **Bu bir modül DEĞİL** (§5): `catalog.ts`'e eklenmiyor, ana ekrandaki
 * ızgarada görünmüyor. `settings` ve `profile` gibi bir hesap ekranı ve
 * hesap panelinden açılıyor.
 *
 * Sayfa iki hâlde çiziliyor ve ikisi aynı bileşende duruyor çünkü aradaki
 * geçiş anlık olmalı: hak verildiği anda sayfa satış değil durum gösterir.
 *
 * **Satın alma düğmesi şimdilik kilitli.** Mağaza ürünü Play Console'da
 * oluşturulmadan ve sunucuda doğrulama ucu yazılmadan satın alma yapılamıyor
 * (Ek A · A1, A3); kilitli bir düğme, hata veren bir düğmeden iyidir.
 * Sayfanın geri kalanı — hak durumu, aboneliği yönetme, zorunlu beyanlar —
 * bugün tam çalışıyor ve panelden elle verilen hakla uçtan uca test
 * edilebiliyor.
 */


export default function RemoveAdsScreen() {
  const entitlement = useEntitlementStore((st) => st.entitlement);
  const product = useEntitlementStore((st) => st.product);
  const hydrated = useEntitlementStore((st) => st.hydrated);
  const adsRemoved = useEntitlementStore((st) => st.adsRemoved());
  const refresh = useEntitlementStore((st) => st.refresh);

  /*
   * Sayfa açılırken hak tazeleniyor: kullanıcı buraya tam da "ben abone
   * oldum, neden hâlâ reklam görüyorum" diye geliyor olabilir ve bir sonraki
   * ön plana gelişi beklemek o soruyu cevapsız bırakırdı. Hata YUTULUYOR —
   * ağ yoksa önbellekteki hak gösterilmeye devam ediyor.
   *
   * Ayrı bir "tazeleniyor" durumu TUTULMUYOR: `setState`i efektin gövdesinde
   * çağırmak zincirleme render'a yol açıyor (lint kuralı
   * `react-hooks/set-state-in-effect`) ve buna gerek de yok — önbellek
   * açılışta okunduğu için ekran zaten dolu çiziliyor, tazeleme sessizce
   * üzerine yazıyor. Boş bir yükleniyor ekranı göstermek, elinde geçerli
   * bilgi varken geri adım olurdu.
   */
  useEffect(() => {
    void refresh().catch(() => undefined);
  }, [refresh]);

  // Önbellek henüz okunmadıysa (açılış yarışı) bir an bekle: hak durumunu
  // bilmeden "satın al" göstermek, abonesi olan kullanıcıya satış yapmak olur.
  if (!hydrated) return <Loading label="Durumun okunuyor…" />;

  return (
    <Screen>
      <HeroBanner active={adsRemoved} />

      {adsRemoved
        ? <ActiveState entitlement={entitlement} />
        : <OfferState benefits={product.benefits} pageEnabled={product.page_enabled} />}

      {/*
        * Abonelik şartları, hakkı PANELDEN verilmiş kullanıcıya
        * gösterilmiyor: onda yenilenecek ya da iptal edilecek bir abonelik
        * yok. "Her ay otomatik yenilenir" yazısı o kullanıcıyı olmayan bir
        * aboneliği Play'de aramaya yollardı. Politikanın istediği beyan
        * satışın yapıldığı yerde ve abonede duruyor — ikisi de aşağıda.
        */}
      <LegalFooter showSubscriptionTerms={entitlement.source !== 'manual'} />
    </Screen>
  );
}

/* ──────────────────────────────── banner ─────────────────────────────────── */

/**
 * Sayfanın başındaki pastel kart — §6.1'in özgün tasarımı.
 *
 * Referanstaki "üstü kırmızı çizgili ADS logosu" bilerek kullanılmadı: o bir
 * yasak levhası, sert ve uyarı diliyle konuşuyor. Bebiqa'nın dili pastel,
 * yuvarlak ve sakin; bebek takip uygulamasının içinde kırmızı yasak işareti
 * yabancı durur.
 *
 * Degrade (gradient) YOK: `expo-linear-gradient` kurulu değil ve tek bir
 * banner için native bağımlılık eklemek bu depoda tercih edilen yol değil.
 * Köşelerden taşan iki soluk daire aynı yumuşaklığı düz `View` ile veriyor.
 */
function HeroBanner({ active }: { active: boolean }) {
  return (
    <View style={s.hero}>
      {/* Dekoratif daireler — ölçü ve konumları kartın içinde kırpılıyor. */}
      <View style={[s.blob, s.blobTop]} />
      <View style={[s.blob, s.blobBottom]} />

      <View style={s.heroRow}>
        <View style={s.heroBadge}>
          <Icon name={active ? 'verified' : 'premium'} size={28} color={colors.primary} />
        </View>
        <View style={s.heroText}>
          <Text style={s.heroTitle}>Reklamsız Bebiqa</Text>
          <Text style={s.heroSub}>
            {active ? 'Aboneliğin etkin' : 'Kesintisiz takip'}
          </Text>
        </View>
      </View>
    </View>
  );
}

/* ───────────────────────────── hakkı olan hâli ───────────────────────────── */

function ActiveState({
  entitlement,
}: {
  entitlement: { source: string | null; expires_at: string | null; auto_renewing: boolean };
}) {
  const manual = entitlement.source === 'manual';

  return (
    <>
      <Card style={s.card}>
        <View style={s.statusRow}>
          <Icon name="verified" size={20} color={colors.success} />
          <Text style={s.statusText}>Reklamlar kapalı</Text>
        </View>

        {/*
          * Elle verilmiş hakta yenileme ve iptal kavramı YOK: kimse her ay
          * tahsil etmiyor. Abonelik metnini burada göstermek, kullanıcıyı
          * olmayan bir aboneliği iptal etmeye çalışmaya yönlendirirdi.
          */}
        {manual ? (
          <Text style={s.cardBody}>
            Hesabına özel olarak tanımlandı
            {entitlement.expires_at
              ? ` · ${formatDate(entitlement.expires_at)} tarihine kadar geçerli`
              : ' · süresiz'}
            .
          </Text>
        ) : (
          <Text style={s.cardBody}>
            {entitlement.auto_renewing
              ? `Aboneliğin ${formatDate(entitlement.expires_at)} tarihinde otomatik yenilenecek.`
              : `Aboneliğin iptal edildi. ${formatDate(entitlement.expires_at)} tarihine kadar reklamlar kapalı kalacak.`}
          </Text>
        )}
      </Card>

      {/*
        * "Aboneliği yönet" yalnızca MAĞAZA aboneliğinde gösteriliyor.
        * Google'ın abonelik politikası iptale uygulama içinden erişimi
        * zorunlu tutuyor (§6.3) — ama elle verilmiş hakta yönetilecek bir
        * abonelik olmadığı için düğme kullanıcıyı boş bir Play sayfasına
        * götürürdü.
        */}
      {!manual ? (
        <Button
          label="Aboneliği yönet"
          variant="ghost"
          onPress={() => void Linking.openURL(PLAY_SUBSCRIPTIONS_URL)}
        />
      ) : null}
    </>
  );
}

/* ──────────────────────────── hakkı olmayan hâli ─────────────────────────── */

function OfferState({
  benefits,
  pageEnabled,
}: {
  benefits: string[];
  pageEnabled: boolean;
}) {
  return (
    <>
      <Card style={s.card}>
        {benefits.length > 0 ? (
          benefits.map((line) => (
            <View key={line} style={s.benefitRow}>
              <Icon name="star" size={18} color={colors.warning} />
              <Text style={s.benefitText}>{line}</Text>
            </View>
          ))
        ) : (
          /*
           * Maddeler panelden geliyor (§3). Boş kalması normal bir hâl değil
           * ama kart tamamen boş görünmesin: kullanıcı ne satın aldığını
           * bilmeden düğmeye basmamalı.
           */
          <Text style={s.cardBody}>
            Reklamsız kullanım ayrıntıları hazırlanıyor.
          </Text>
        )}
      </Card>

      {/*
        * Düğme bilerek KİLİTLİ ve sebebi yazılı. Mağaza ürünü oluşturulup
        * sunucu doğrulaması yazılmadan satın alma yapılamıyor; "çalışıyor
        * gibi" duran bir düğme, basınca Play hatası gösterirdi.
        *
        * Fiyat düğmeye YAZILMIYOR: ekrandaki tutar mağazadan gelmeli
        * (§1.3). Koda "99 ₺" yazmak, vergi değiştiğinde ekranla tahsilatı
        * birbirinden ayırırdı.
        */}
      <Button label="Satın alma yakında" onPress={() => undefined} disabled />
      <Text style={s.note}>
        {pageEnabled
          ? 'Abonelik mağaza tarafında hazırlanıyor. Hazır olduğunda buradan satın alabileceksin.'
          : 'Abonelik şu anda satışta değil.'}
      </Text>
    </>
  );
}

/* ─────────────────────────── zorunlu beyanlar ───────────────────────────── */

/**
 * Google'ın abonelik politikasının (answer 9900533) ekranda açıkça istediği
 * bilgiler — §6.3.
 *
 * Açılır pencerenin ya da "Detaylar" bağlantısının ARKASINA konamaz:
 * politika kullanıcının ek bir işlem yapmadan görmesini şart koşuyor. Bu
 * yüzden metin doğrudan sayfada duruyor ve sayfanın her hâlinde (abone olan
 * da olmayan da) gösteriliyor.
 *
 * Yasal sayfa bağlantıları panelden geliyor (`/admin/pages`): metinleri
 * koda gömmek, her düzeltmede yeni bir APK demek olurdu.
 */
function LegalFooter({ showSubscriptionTerms }: { showSubscriptionTerms: boolean }) {
  const pages = usePagesStore((st) => st.items);
  const hydratePages = usePagesStore((st) => st.hydrate);
  const refreshPages = usePagesStore((st) => st.refresh);

  // SettingsScreen'deki aynı sıra: önce önbellek (ağ beklemeden bağlantı
  // dolsun), sonra tazeleme. Tazeleme başarısızsa önbellekteki liste kalır.
  useEffect(() => {
    void hydratePages().then(() => refreshPages().catch(() => undefined));
  }, [hydratePages, refreshPages]);

  return (
    <View style={s.legal}>
      {showSubscriptionTerms ? (
        <Text style={s.legalText}>
          Abonelik aylıktır ve iptal edilene kadar her ay otomatik olarak
          yenilenir. Ücret, Google Play hesabına kayıtlı ödeme yönteminden
          tahsil edilir. İstediğin zaman Google Play üzerinden iptal
          edebilirsin; iptal ettiğinde ödediğin dönemin sonuna kadar reklamlar
          kapalı kalır.
        </Text>
      ) : null}

      {pages.length > 0 ? (
        <View style={s.legalLinks}>
          {pages.map((page) => (
            <Text
              key={page.slug}
              style={s.legalLink}
              onPress={() => void Linking.openURL(page.url)}
            >
              {page.title}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

/* ────────────────────────────────── yardımcı ─────────────────────────────── */

/**
 * ISO tarihini okunur Türkçe güne çevirir.
 *
 * `null` gelebiliyor: süresiz hakta bitiş yok, ayrıca mağaza bazı durumlarda
 * bitiş tarihi döndürmüyor. Metinde boşluk bırakmak yerine açık bir ifade
 * yazılıyor — "undefined tarihinde yenilenecek" yazısı en kötü sonuç olurdu.
 */
function formatDate(iso: string | null): string {
  if (!iso) return 'bilinmeyen bir';
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return 'bilinmeyen bir';
  return new Date(t).toLocaleDateString('tr-TR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

const s = StyleSheet.create({
  hero: {
    borderRadius: radius.xl,
    backgroundColor: colors.primarySoft,
    overflow: 'hidden',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: colors.surface,
    opacity: 0.45,
  },
  blobTop: { width: 120, height: 120, top: -46, right: -34 },
  blobBottom: { width: 90, height: 90, bottom: -38, left: -26 },

  heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  heroBadge: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: { flex: 1 },
  heroTitle: { ...typography.h3, color: colors.text },
  heroSub: { ...typography.small, color: colors.textSoft, marginTop: 2 },

  card: { marginBottom: spacing.lg },
  cardBody: { ...typography.body, color: colors.textSoft },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  statusText: { ...typography.h3, color: colors.text },

  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  benefitText: { ...typography.body, color: colors.text, flex: 1 },

  note: {
    ...typography.small,
    color: colors.textSoft,
    textAlign: 'center',
    marginTop: spacing.md,
  },

  legal: { marginTop: spacing.xl },
  legalText: { ...typography.tiny, color: colors.textFaint, lineHeight: 17 },
  legalLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  legalLink: { ...typography.tiny, color: colors.primary },
});
