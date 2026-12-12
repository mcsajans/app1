import React, { useEffect, useState } from 'react';
import {
  Animated, Easing, KeyboardAvoidingView, Modal, Pressable, ScrollView,
  StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, shadow, spacing, typography } from '../core/theme';

const DURATION = 200;

/**
 * Alttan açılan sayfa iskeleti — tutamaç, karartma, kayma animasyonu.
 *
 * Aynı kalıp uygulamada birkaç yerde elle yazılmıştı (`QuickAddSheet`,
 * `ActiveDurationSheet`…). Elle kayıt sayfaları ikinci ve üçüncü kopyayı
 * doğuracağı için ortak bir iskelet çıkarıldı. Mevcut sayfalar bilerek
 * dönüştürülmedi: her birinin kendi düzen ayrıntısı var ve çalışan bir
 * pencereyi yeniden yazmak bu işin konusu değil.
 *
 * Kapanış animasyonu bitene kadar içerik ekranda kalır (`exiting`); aksi
 * hâlde sayfa, aşağı kayarken bir anda boşalırdı.
 */
export function BottomSheet({
  visible,
  title,
  subtitle,
  busy,
  avoidKeyboard = true,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  /** Kaydetme sürerken karartmaya dokunmak sayfayı kapatmaz. */
  busy?: boolean;
  /**
   * Klavye açıldığında sayfa klavyenin üstüne çıkar. Birden çok metin
   * alanı olan uzun formlar için (Takip Sistemi kurulumu). Expo
   * uygulamaları kenardan kenara çizildiği için Android'de pencere klavyeye
   * göre küçülmüyor; Expo belgesi iki platformda da `behavior="padding"`
   * öneriyor.
   *
   * 1.0.1 (görev listesi G2): varsayılan **açık**. Önceden yalnızca dört
   * sayfa açıyordu ve sessiz saat, hatırlatıcı, kayıt formlarında alttaki
   * kutular klavyenin arkasında kalıyordu. Kapatmak için `false` verilir.
   */
  avoidKeyboard?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  const [progress] = useState(() => new Animated.Value(0));
  const [exiting, setExiting] = useState(false);
  const [prevVisible, setPrevVisible] = useState(visible);
  if (prevVisible !== visible) {
    setPrevVisible(visible);
    if (!visible) setExiting(true);
  }

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: DURATION,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) setExiting(false);
    });
    return () => animation.stop();
  }, [visible, progress]);

  if (!visible && !exiting) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View style={[s.scrim, { opacity: progress }]}>
        <Pressable
          style={s.fill}
          onPress={busy ? undefined : onClose}
          accessibilityRole="button"
          accessibilityLabel={`${title} sayfasını kapat`}
        />
      </Animated.View>

      <KeyboardAvoidingView
        behavior={avoidKeyboard ? 'padding' : undefined}
        enabled={avoidKeyboard}
        style={s.stage}
      >
        <Animated.View
          style={[
            s.sheet,
            {
              maxHeight: height * 0.92,
              paddingBottom: insets.bottom + spacing.lg,
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={s.handle} />
          <ScrollView
            contentContainerStyle={s.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={s.title}>{title}</Text>
            {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  scrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
  },
  fill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  /*
   * Sayfa akış içinde alta yaslanır (eskiden `position: absolute`). Böylece
   * klavye kaçınması açıkken eklenen alt dolgu sayfayı yukarı iter;
   * `flexShrink` de uzun içeriğin kalan yüksekliğe sığmasını sağlar.
   */
  stage: { flex: 1, justifyContent: 'flex-end', pointerEvents: 'box-none' },
  sheet: {
    flexShrink: 1,
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    ...shadow.raised,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.md,
  },
  content: { gap: spacing.sm, paddingBottom: spacing.md },
  title: { ...typography.h2, color: colors.text },
  subtitle: { ...typography.small, color: colors.textSoft },
});
