import React, { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { errorText } from '../../core/api/client';
import { imageSource } from '../../core/api/assets';
import { calcAge } from '../../core/utils/age';
import { useBabyStore, type BabyInput, type PhotoFile } from '../../core/stores/useBabyStore';
import { Icon } from '../../components/Icon';
import { colors, radius, spacing, typography } from '../../core/theme';
import { DateField, TimeField } from '../../components/DateTimeField';
import { Button, ButtonRow, FormError } from '../../components/ui';
import type { Baby, Gender } from '../../core/types';
import { withSaveFeedback } from '../../core/feedback/withSaveFeedback';

const GENDERS: { value: Gender; label: string }[] = [
  { value: 'kiz', label: 'Kız' },
  { value: 'erkek', label: 'Erkek' },
  { value: 'belirtilmedi', label: 'Belirtmek istemiyorum' },
];

/**
 * Yüklemeden önce fotoğrafın uzun kenarı en fazla bu kadar piksele indirilir.
 * Fotoğraf her yerde en fazla ~120 pt dairede gösteriliyor; 1080 px hem
 * yüksek yoğunluklu ekranda net hem de dosyayı ~150–400 KB'a indiriyor.
 * Tam çözünürlüklü kamera karesi (12–48 MP) sunucunun 5 MB sınırını
 * aşabiliyor ve zayıf bağlantıda yüklemeyi zaman aşımına düşürüyordu.
 */
const PHOTO_MAX_PX = 1080;
const PHOTO_QUALITY = 0.8;

const isValidDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isValidTime = (v: string) => v === '' || /^\d{2}:\d{2}$/.test(v);

export function BabyForm({ baby, onDone }: { baby?: Baby; onDone: () => void }) {
  const addBaby = useBabyStore((s) => s.addBaby);
  const updateBaby = useBabyStore((s) => s.updateBaby);
  const removeBaby = useBabyStore((s) => s.removeBaby);
  const editing = baby !== undefined;

  const [firstName, setFirstName] = useState(baby?.firstName ?? '');
  const [lastName, setLastName] = useState(baby?.lastName ?? '');
  const [gender, setGender] = useState<Gender>(baby?.gender ?? 'belirtilmedi');
  const [birthDate, setBirthDate] = useState(baby?.birthDate ?? '');
  const [birthTime, setBirthTime] = useState((baby?.birthTime ?? '').slice(0, 5));
  const [note, setNote] = useState(baby?.note ?? '');

  const [photo, setPhoto] = useState<PhotoFile | null>(null);
  /** Kayıtlı fotoğraf "Kaldır" ile silinecek mi (yeni fotoğraf seçilmediyse). */
  const [removePhoto, setRemovePhoto] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dateOk = isValidDate(birthDate);
  const timeOk = isValidTime(birthTime);

  const agePreview = dateOk ? calcAge(birthDate) : null;

  /**
   * Seçicinin ortak ayarları.
   *
   * `allowsEditing` + kare oran bilinçli: fotoğraf her yerde **dairesel**
   * gösteriliyor (üst şerit, aile listesi, ızgara). Kullanıcı kırpmayı kendi
   * yapmazsa uzun bir kare fotoğrafın kenarları daire içinde kesiliyor ve
   * bebeğin yüzü çerçeve dışında kalabiliyordu.
   *
   * Seçicinin kendi sıkıştırması boyutu küçültmüyor; asıl küçültme
   * `shrink()` içinde (görev listesi G5).
   */
  const PICKER: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  };

  /**
   * Fotoğrafı uzun kenarı `PHOTO_MAX_PX` olacak şekilde küçültür ve her
   * durumda JPEG'e çevirir. JPEG'e çevirmek iOS'un HEIC çıktısını da
   * çözüyor: sunucu yalnızca jpg/png/webp kabul ediyor.
   */
  const shrink = async (asset: ImagePicker.ImagePickerAsset): Promise<PhotoFile> => {
    const ctx = ImageManipulator.manipulate(asset.uri);
    const w = asset.width ?? 0;
    const h = asset.height ?? 0;
    if (Math.max(w, h) > PHOTO_MAX_PX) {
      ctx.resize(w >= h ? { width: PHOTO_MAX_PX } : { height: PHOTO_MAX_PX });
    }
    const image = await ctx.renderAsync();
    const out = await image.saveAsync({ compress: PHOTO_QUALITY, format: SaveFormat.JPEG });
    return { uri: out.uri, name: `baby-${Date.now()}.jpg`, type: 'image/jpeg' };
  };

  /** Seçilen varlığı küçültüp multipart gövdenin beklediği biçime çevirir. */
  const takeAsset = async (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset) return;
    setProcessing(true);
    setError(null);
    try {
      setPhoto(await shrink(asset));
      setRemovePhoto(false);
    } catch {
      setError('Fotoğraf hazırlanamadı. Başka bir fotoğraf dene.');
    } finally {
      setProcessing(false);
    }
  };

  const fromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setError('Fotoğraf seçmek için galeri izni gerekli.');
      return;
    }
    await takeAsset(await ImagePicker.launchImageLibraryAsync(PICKER));
  };

  const fromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      setError('Fotoğraf çekmek için kamera izni gerekli.');
      return;
    }
    await takeAsset(await ImagePicker.launchCameraAsync(PICKER));
  };

  /**
   * Kaynak sorusu (şartname: "kamera/galeri erişim izinleri").
   *
   * İzin **seçimden sonra** isteniyor: kullanıcı neyi neden verdiğini bilsin
   * diye. Form açılır açılmaz iki izin birden sormak, fotoğraf eklemeyecek
   * ebeveyni de iki diyalogla karşılardı.
   */
  const pickPhoto = () => {
    Alert.alert('Fotoğraf', 'Nereden eklemek istersin?', [
      { text: 'Galeriden seç', onPress: () => void fromLibrary() },
      { text: 'Fotoğraf çek', onPress: () => void fromCamera() },
      ...(photo || (baby?.photoUrl && !removePhoto)
        ? [{
            text: 'Kaldır',
            style: 'destructive' as const,
            onPress: () => {
              setPhoto(null);
              // Önceden yalnızca yeni seçimi temizliyordu; kayıtlı fotoğraf
              // sunucuda kalıyordu. Artık kaydedince sunucudan da kalkar.
              if (baby?.photoUrl) setRemovePhoto(true);
            },
          }]
        : []),
      { text: 'Vazgeç', style: 'cancel' as const },
    ]);
  };

  const submit = async () => {
    if (!firstName.trim()) return setError('İsim zorunlu.');
    if (!dateOk) return setError('Doğum tarihi YYYY-AA-GG biçiminde olmalı.');
    if (Date.parse(birthDate) > Date.now()) return setError('Doğum tarihi gelecekte olamaz.');
    if (!timeOk) return setError('Doğum saati SS:DD biçiminde olmalı.');

    setError(null);
    setBusy(true);
    try {
      const input: BabyInput = {
        firstName,
        lastName,
        gender,
        birthDate,
        birthTime,
        note,
      };

      /*
       * Fotoğraf kayıtla AYNI istekte gidiyor (TEKNIK_DOKUMAN §22.14).
       * Önceden oluşturmada iki tur gerekiyordu — önce kayıt, sonra
       * fotoğraf — ve ağ zayıfken ikincisi düşerse bebek fotoğrafsız
       * kalıyordu.
       */
      /*
       * Reklam tetiği forma göre değişiyor: YENİ bebek eklemek bir
       * "bebek değişimi" (`baby_switch`, panelden ayrı açılıp kapanıyor),
       * var olan profili düzenlemek ise sıradan bir kayıt (`save`).
       */
      await withSaveFeedback(
        async () => {
          if (editing) await updateBaby(baby.id, input, photo, removePhoto);
          else await addBaby(input, photo);
        },
        undefined,
        editing ? 'save' : 'baby_switch',
      );

      onDone();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const preview = photo ? { uri: photo.uri } : removePhoto ? null : imageSource(baby?.photoUrl);

  /**
   * Bebek profilini siler (G5). Yalnızca sahip; sunucu da yalnızca owner'a
   * izin veriyor. Profil ve ona bağlı tüm kayıtlar kalıcı silinir; aktif
   * bebek kalan diğer bebeğe geçer, hiç bebek kalmazsa ekran boş durumuna
   * (profil oluşturma) döner.
   */
  const confirmDelete = () => {
    if (!baby) return;
    Alert.alert(
      'Bebeği sil',
      `${baby.firstName} profili ve ona ait tüm kayıtlar (beslenme, uyku, bez, hatırlatıcı, görev, takip sistemi…) kalıcı olarak silinecek. Aile üyeleri de bu profile erişemeyecek. Bu işlem geri alınamaz.`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Bebeği sil',
          style: 'destructive',
          onPress: () => {
            setBusy(true);
            setError(null);
            void removeBaby(baby.id)
              .then(onDone)
              .catch((err) => setError(errorText(err)))
              .finally(() => setBusy(false));
          },
        },
      ],
    );
  };

  return (
    <View style={s.wrap}>
      {error ? <FormError message={error} /> : null}

      <Pressable onPress={pickPhoto} disabled={busy || processing} style={s.photoRow}>
        <View style={s.photo}>
          {preview ? (
            <Image source={preview} style={s.photoImg} resizeMode="cover" />
          ) : (
            <Icon name="camera" size={28} color={colors.textFaint} />
          )}
        </View>
        <Text style={s.photoLabel}>
          {processing ? 'Fotoğraf hazırlanıyor…' : preview ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle'}
        </Text>
        {removePhoto ? <Text style={s.photoHint}>Kaydedince fotoğraf kaldırılacak</Text> : null}
      </Pressable>

      <Text style={s.label}>İsim *</Text>
      <TextInput style={s.input} value={firstName} onChangeText={setFirstName} placeholder="Elif" placeholderTextColor={colors.textFaint} editable={!busy} />

      <Text style={s.label}>Soyisim</Text>
      <TextInput style={s.input} value={lastName} onChangeText={setLastName} placeholder="Yılmaz" placeholderTextColor={colors.textFaint} editable={!busy} />

      <Text style={s.label}>Cinsiyet</Text>
      <View style={s.chips}>
        {GENDERS.map((g) => (
          <Pressable key={g.value} onPress={() => setGender(g.value)} disabled={busy} style={[s.chip, gender === g.value && s.chipOn]}>
            <Text style={[s.chipText, gender === g.value && s.chipTextOn]}>{g.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Takvim/saat seçicisi: biçimi elle tutturmak gerekmiyor, dolayısıyla
          "YYYY-AA-GG olmalı" hatası da pratikte oluşmuyor. */}
      <DateField
        label="Doğum tarihi *"
        value={birthDate || null}
        onChange={setBirthDate}
        placeholder="Doğum tarihini seç"
        maximumDate={new Date()}
        disabled={busy}
      />

      <TimeField
        label="Doğum saati"
        value={birthTime || null}
        onChange={setBirthTime}
        placeholder="Doğum saatini seç"
        onClear={() => setBirthTime('')}
        disabled={busy}
      />

      <Text style={s.label}>Not</Text>
      <TextInput style={[s.input, s.multiline]} value={note} onChangeText={setNote} placeholder="Bebeğinle ilgili kısa notlar" placeholderTextColor={colors.textFaint} multiline editable={!busy} />

      {agePreview ? (
        <View style={s.preview}>
          <Text style={s.previewText}>Yaş: {agePreview.label}</Text>
        </View>
      ) : null}

      {/*
        Hata düğmelerin hemen üstünde de gösterilir: üstteki kutu uzun formda
        ekran dışında kalıyordu ve "Kaydet"e basınca hiçbir şey olmamış gibi
        görünüyordu (fotoğraf hatası tam böyle fark edilmiyordu).
      */}
      {error ? <FormError message={error} /> : null}

      <View style={s.actions}>
        <ButtonRow>
          <Button
            label={busy ? 'Kaydediliyor…' : editing ? 'Değişiklikleri kaydet' : 'Kaydet'}
            onPress={submit}
            disabled={busy || processing}
          />
          <Button label="İptal" variant="ghost" onPress={onDone} disabled={busy} />
        </ButtonRow>
      </View>

      {editing && baby.isOwner ? (
        <View style={s.dangerZone}>
          <Button label="Bebeği sil" variant="danger" onPress={confirmDelete} disabled={busy || processing} />
          <Text style={s.dangerHint}>Profil ve tüm kayıtları kalıcı olarak silinir.</Text>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { gap: spacing.xs, paddingBottom: spacing.lg },
  label: { ...typography.small, color: colors.textSoft, fontWeight: '600', marginTop: spacing.sm },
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
  multiline: { height: 88, paddingTop: spacing.sm, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft ?? colors.surface },
  chipText: { ...typography.small, color: colors.textSoft },
  chipTextOn: { color: colors.primary, fontWeight: '700' },
  photoRow: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.sm },
  photo: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.bg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoImg: { width: '100%', height: '100%' },
  photoPlaceholder: { fontSize: 28 },
  photoLabel: { ...typography.small, color: colors.primary, fontWeight: '600' },
  photoHint: { ...typography.tiny, color: colors.danger },
  dangerZone: { marginTop: spacing.lg, gap: spacing.xs },
  dangerHint: { ...typography.tiny, color: colors.textFaint, textAlign: 'center' },
  preview: {
    marginTop: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.bg,
    gap: 2,
  },
  previewText: { ...typography.small, color: colors.text, fontWeight: '600' },
  actions: { gap: spacing.sm, marginTop: spacing.md },
});
