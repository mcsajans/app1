# Bebiqa — Sözleşme ve Yasal Metinler

Hazırlanma tarihi: 11 Aralık 2026 · Sürüm 1.0.1 (sağlık özellikleri kaldırıldı, Takip Sistemi eklendi)

Bu dosyadaki metinler yönetim paneline **kopyala-yapıştır** için hazırlandı.

## Durum — panele elle yapıştırmak gerekmiyor

Bu dosyadaki beş sayfa (Gizlilik Politikası, KVKK Aydınlatma Metni, Açık Rıza Metni, Kullanım Şartları, Hesap Silme) ve iki onay kutusu (sürüm 3) **`migrations/033_legal_texts_1_0_1.sql`** göçüne işlendi. Sunucu güncellenip göçler çalıştırıldığında (`npm run migrate`) hepsi aynı anda yayına girer; mevcut kullanıcılara uygulamada bir sonraki açılışta güncel metinleri onaylatan pencere çıkar.

- Sayfa şablonu "Son güncelleme" tarihini kendisi gösterdiği için metinlerde ayrıca tarih satırı yok.
- Göç bu dosyadan **üretildi**. Metni yayından önce değiştirmek isterseniz önce bu dosyayı düzenleyin, göç yeniden üretilmeli.
- Yayından **sonraki** düzeltmeler her zamanki gibi panelden (`/admin/pages`) yapılır. Metin esaslı biçimde değişirse ilgili onayın sürümünü panelden bir artırın.
- Yerel veritabanında uygulandı ve beş sayfanın da `https://<alan>/<slug>` adresinde açıldığı doğrulandı.

## Metinlerdeki iletişim bilgileri

Aşağıdaki bilgiler tüm metinlere işlendi; panelde ayrıca bir şey doldurmanız gerekmez:

- **Veri sorumlusu:** MCS Ajans
- **Adres:** Halkalı Merkez Mh. Fatih Cd. KUGİM No:1 Küçükçekmece / İstanbul
- **Destek e-postası:** info@bebiqa.app
- **Sunucu konumu:** İstanbul / Türkiye

## Dikkat — yayından önce

- **Hesap silme uygulamada var:** Ayarlar > Hesabımı sil. Silme anında gerçekleşir. Google Play ayrıca bir **web bağlantısı** istiyor: Bölüm 4.5'teki "Hesap Silme" sayfasını panelde oluşturup adresini Play Console'a girin.
- **Yedek saklama süresi** (Gizlilik Politikası §6) öneridir: yedeklerden en geç 90 gün içinde temizlenir. Sunucu yedekleme düzeninize göre doğrulayın.
- **Reklamsız abonelik henüz satışta değil** (uygulamada düğme "Satın alma yakında" diye kilitli). Kullanım Şartları §8 aboneliği satışa çıktığı hâliyle anlatıyor; fiyat ve dönem (aylık) Play Console'daki ürünle aynı olmalı.
- Bunlar hukuki metinlerdir. Yayından önce bir hukukçunun gözden geçirmesi önerilir.

---

# 1. Gizlilik Politikası

- **Başlık:** Gizlilik Politikası
- **Adres (slug):** `gizlilik-politikasi`
- **Meta açıklama:** Bebiqa'nın hangi verileri topladığı, nasıl kullandığı, kimlerle paylaştığı ve haklarınız.
- **Uygulamada göster:** Evet
- **Google Play gizlilik politikası URL'si:** `https://www.bebiqa.app/gizlilik-politikasi`

**İçerik:**

```markdown
**Bebiqa** ("Uygulama", "biz") olarak ebeveynlerin, bakım verenlerin ve özellikle çocuklara ait bilgilerin gizliliğine önem veriyoruz. Bu Gizlilik Politikası, Bebiqa mobil uygulamasını kullandığınızda hangi verilerin toplandığını, nasıl kullanıldığını, kimlerle paylaşıldığını ve haklarınızı açıklar.

Bebiqa; bebeğinizin günlük bakım rutini, beslenme ve uyku kayıtlarını tutmanıza ve bunları aile üyelerinizle paylaşmanıza yarayan bir **günlük bakım ve aile planlama günlüğüdür**. Uygulama sağlık hizmeti sunmaz, kayıtlarınızı yorumlamaz ve sağlık bilgisi toplamak üzere tasarlanmamıştır.

# 1. Toplanan veriler ve kullanım amaçları

Yalnızca hizmeti sunmak için gerekli olan verileri toplarız.

## A. Kullanıcı (ebeveyn ve aile üyesi) bilgileri

- **Hesap bilgileri:** Ad soyad, e-posta adresi, şifre (şifrelenmiş olarak saklanır), isteğe bağlı telefon numarası ve profil fotoğrafı, bebekle yakınlık bilgisi (anne, baba vb.).
- **Aile paylaşımı bilgileri:** Bebek profiline davet ettiğiniz kişilerin e-posta adresleri ve onlara verdiğiniz yetki (ör. düzenleyebilir, yalnızca görüntüler).
- **Cihaz ve teknik bilgiler:** İşletim sistemi ve uygulama sürümü, oturum bilgileri ve hata kayıtları. Hatırlatıcı ve görev bildirimleri **cihazınızda yerel olarak** planlanır; bunun için sunucuya bildirim kimliği gönderilmez.

## B. Bebek profili ve bakım kayıtları

Aşağıdaki bilgileri yalnızca ebeveyn veya yasal vasi girer:

- **Profil bilgileri:** Bebeğin adı (veya takma adı), doğum tarihi ve saati, cinsiyeti, isteğe bağlı profil fotoğrafı ve not.
- **Beslenme kayıtları:** Emzirme süreleri, biberonla verilen süt/mama miktarları, süt sağma kayıtları, ek gıdalar ve bebeğin bunlara tepkisi (sevdi, nötr, sevmedi).
- **Uyku ve bakım kayıtları:** Uyku başlangıç ve bitiş saatleri, bez değişimi kayıtları (çiş, kaka, kuru) ve notlar.
- **Görevler ve hatırlatıcılar:** Aile üyeleri arasında paylaşılan bakım görevleri ve kurduğunuz hatırlatıcılar.
- **Takip sistemleri:** Kendi adlandırdığınız takvim ve kontrol listeleri. Bu listelerin adını, içindeki öğeleri ve tarihlerini siz serbest metin olarak yazarsınız; uygulama hazır içerik, şablon veya öneri sunmaz.
- **Ninni ve müzik tercihleri:** Uygulama içinde dinlediğiniz içeriklere ilişkin tercihler.

Lütfen kayıtlara ve takip sistemlerine **sağlık bilgisi girmeyin**; uygulama bu amaçla tasarlanmamıştır.

## C. Bu verileri ne için kullanırız

- Hesabınızı oluşturmak ve güvenliğini sağlamak,
- Bakım kayıtlarınızı saklamak, cihazlarınız arasında eşitlemek ve sizin davet ettiğiniz aile üyelerine göstermek,
- Hatırlatıcı, görev ve takip sistemi bildirimlerini cihazınızda zamanında göstermek,
- Talebiniz üzerine kayıtlarınızın özet raporunu (PDF) oluşturmak ve e-postanıza göndermek,
- Uygulamayı ücretsiz sunabilmek için reklam göstermek ve reklamsız kullanım satın alımınızı doğrulamak,
- Hataları gidermek ve uygulamayı geliştirmek.

# 2. Çocukların gizliliği

Bebiqa çocukların kullanımına yönelik değildir. Hesap açmak için 18 yaşını doldurmuş olmak gerekir. Bebeğe ait bilgileri yalnızca ebeveyn veya yasal vasi girer ve yönetir; çocuklardan doğrudan hiçbir veri toplanmaz.

# 3. Verilerin paylaşılması

- **Davet ettiğiniz aile üyeleri:** Bebek profilindeki kayıtlar yalnızca sizin davet ettiğiniz kişilerle, verdiğiniz yetki çerçevesinde paylaşılır. Erişimi dilediğiniz an kaldırabilirsiniz.
- **Altyapı hizmetleri:** Verileriniz İstanbul / Türkiye konumundaki sunucularda barındırılır. Hesap doğrulama, davet ve rapor e-postaları için e-posta gönderim (SMTP) hizmeti kullanılır.
- **Reklam hizmeti (Google AdMob):** Uygulama ücretsiz olarak sunulduğu için Google AdMob reklamları gösterir. AdMob, reklam sunmak için cihazınızın reklam kimliğini ve temel teknik bilgileri işleyebilir. Kişiselleştirilmiş reklam iznini uygulama açılışındaki izin ekranından ve cihaz ayarlarınızdan yönetebilirsiniz. **Bebeğinize ait kayıtlar, fotoğraflar ve takip sistemleriniz reklam ağlarıyla kesinlikle paylaşılmaz.**
- **Google Play:** "Reklamları kaldır" aboneliği Google Play üzerinden satın alınır. Ödeme bilgileriniz bize ulaşmaz; yalnızca aboneliğin geçerli olup olmadığını doğrularız.
- **Yasal zorunluluk:** Mevzuat gereği yetkili kurumların talebi hâlinde bilgi paylaşılabilir.

Kişisel verilerinizi **satmayız ve kiralamayız**.

# 4. Veri güvenliği

Verileriniz aktarım sırasında şifreli bağlantı (HTTPS/TLS) ile korunur, şifreler geri döndürülemez biçimde saklanır ve sunuculara erişim yetkili kişilerle sınırlıdır. Kayıtların bir kopyası, çevrimdışı kullanım için cihazınızda da tutulur.

# 5. Cihaz izinleri

Uygulama aşağıdaki izinleri yalnızca ilgili özelliği kullandığınızda ister:

- **Kamera ve fotoğraflar:** Bebek ve profil fotoğrafı çekmek ya da galeriden seçmek için.
- **Bildirimler ve tam zamanlı alarmlar:** Hatırlatıcıları, görevleri, takip sistemi öğelerini ve emzirme/uyku sayacını zamanında gösterebilmek için.
- **Takvim (isteğe bağlı):** Görev ve hatırlatıcıları cihazınızın takvimine ekleyebilmek için.

İzinleri istediğiniz zaman cihaz ayarlarından kapatabilirsiniz; ilgili özellik o durumda çalışmaz.

# 6. Saklama süresi

- Kayıtlarınız, hesabınız açık olduğu sürece saklanır.
- Bir kaydı veya bebek profilini sildiğinizde ilgili veriler uygulamadan kaldırılır.
- Hesabınızı sildiğinizde (bkz. madde 7) hesabınız ve size ait kayıtlar **hemen** silinir; sistem yedeklerinden en geç **90 gün** içinde temizlenir.
- Hesap silindikten sonra yalnızca şunlar saklanır: kişisel bilgi içermeyen anonim bir hesap kaydı, verdiğiniz onayların kaydı (IP ve cihaz bilgisi olmadan, onayın ispatı için), satın alma kayıtları (muhasebe yükümlülüğü için) ve silme işleminin kendisine ait bir kayıt.
- Mevzuat gereği saklanması zorunlu kayıtlar, ilgili yasal süre boyunca saklanır.

# 7. Haklarınız ve veri silme

Dilediğiniz zaman:

- Kayıtlarınızı uygulamada görüntüleyebilir, düzeltebilir ve özet rapor olarak dışa aktarabilirsiniz,
- Aile üyelerinin erişimini kaldırabilirsiniz,
- Bebeğe ait kayıtları **Ayarlar > Verileri sıfırla** adımıyla silebilirsiniz,
- Hesabınızı ve tüm verilerinizi **Ayarlar > Hesabımı sil** adımıyla, şifrenizi girerek kalıcı olarak silebilirsiniz.

Hesabınızı sildiğinizde:

- Ad, e-posta, telefon ve profil fotoğrafınız silinir; oturumlarınız kapanır.
- **Oluşturduğunuz tüm bebek profilleri, aile üyeleriyle paylaşılmış olsalar bile, tüm kayıtları, fotoğrafları ve takip sistemleriyle birlikte silinir.** Bu profillere erişimi olan aile üyeleri erişimlerini kaybeder ve durum kendilerine e-postayla bildirilir.
- Başkalarının bebek profillerine eklediğiniz kayıtlar (beslenme, uyku, bez, görev, hatırlatıcı, takip sistemi öğeleri vb.) silinir ve o profillerden üyeliğiniz kaldırılır.
- Cihazınızdaki kopya, planlanmış bildirimler ve uygulamanın takviminize eklediği etkinlikler kaldırılır.
- "Reklamları kaldır" aboneliğiniz varsa **otomatik olarak iptal edilmez**; Google Play > Ödemeler ve abonelikler bölümünden ayrıca iptal etmeniz gerekir.
- Bu işlem geri alınamaz. Aynı e-posta adresiyle daha sonra yeniden hesap açabilirsiniz.

Uygulamaya erişemiyorsanız silme talebinizi hesabınıza kayıtlı e-posta adresinden **info@bebiqa.app** adresine iletebilirsiniz.

Türkiye'deki kullanıcılarımızın 6698 sayılı KVKK kapsamındaki hakları için [KVKK Aydınlatma Metni](/kvkk-aydinlatma-metni) sayfasına bakabilirsiniz.

# 8. Değişiklikler

Bu politikayı yasal düzenlemeler veya uygulamadaki değişiklikler doğrultusunda güncelleyebiliriz. Önemli bir değişiklikte uygulama içinde bilgilendirme yapılır. Güncel metin her zaman bu sayfadadır.

# 9. İletişim

- **Uygulama:** Bebiqa
- **Veri sorumlusu:** MCS Ajans
- **Adres:** Halkalı Merkez Mh. Fatih Cd. KUGİM No:1 Küçükçekmece / İstanbul
- **E-posta:** info@bebiqa.app
- **Web sitesi:** [www.bebiqa.app](https://www.bebiqa.app)
```

---

# 2. KVKK Aydınlatma Metni

- **Başlık:** KVKK Aydınlatma Metni
- **Adres (slug):** `kvkk-aydinlatma-metni`
- **Meta açıklama:** 6698 sayılı KVKK kapsamında Bebiqa kişisel verilerin işlenmesine ilişkin aydınlatma metni.
- **Uygulamada göster:** Evet

**İçerik:**

```markdown
Bu Aydınlatma Metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun ("KVKK") 10. maddesi uyarınca, Bebiqa mobil uygulamasını kullanan ebeveyn ve bakım verenlere ("Kullanıcı") ve onların velayeti veya vesayeti altındaki çocuklara ait kişisel verilerin işlenmesi hakkında bilgi vermek amacıyla hazırlanmıştır.

Bebiqa, bebeğin günlük bakım rutini, beslenme ve uyku kayıtlarının tutulmasına ve aile içinde paylaşılmasına yarayan bir günlük bakım ve aile planlama uygulamasıdır. Uygulama sağlık hizmeti sunmaz ve sağlık verisi (özel nitelikli kişisel veri) toplamak üzere tasarlanmamıştır.

# 1. Veri sorumlusu

- **Veri sorumlusu:** MCS Ajans
- **Adres:** Halkalı Merkez Mh. Fatih Cd. KUGİM No:1 Küçükçekmece / İstanbul
- **E-posta:** info@bebiqa.app

# 2. İşlenen kişisel veriler

- **Kimlik:** Kullanıcının adı soyadı; bebeğin adı veya takma adı, doğum tarihi ve saati, cinsiyeti.
- **İletişim:** E-posta adresi, isteğe bağlı telefon numarası, aile üyesi davetlerinde paylaşılan e-posta adresleri.
- **Görsel kayıt:** İsteğe bağlı olarak yüklenen kullanıcı ve bebek profil fotoğrafları.
- **Bakım kayıtları:** Emzirme, biberon, süt sağma ve ek gıda kayıtları (bebeğin ek gıdaya tepkisi dahil), uyku kayıtları, bez değişimi kayıtları ve bu kayıtlara eklenen notlar.
- **Kullanıcı içeriği:** Kullanıcının kendi adlandırdığı takip sistemleri ve bunların öğeleri, görevler, hatırlatıcılar ve notlar.
- **Müşteri işlem:** Aile üyeleri arasındaki rol ve yetki bilgileri, onay kayıtları, oluşturulan raporlar ve reklamsız kullanım aboneliğinin durumu.
- **İşlem güvenliği:** Şifrelenmiş şifre, oturum kayıtları, IP adresi, cihaz ve uygulama sürümü bilgileri, hata kayıtları.
- **Pazarlama (reklam):** Reklam gösterimi için cihaz reklam kimliği ve reklam iznine ilişkin tercih.

# 3. İşleme amaçları

- Üyelik hesabının oluşturulması, kimlik doğrulama ve hesap güvenliğinin sağlanması,
- Bebeğin günlük bakım, beslenme ve uyku kayıtlarının tutulması, cihazlar arasında eşitlenmesi ve Kullanıcının davet ettiği aile üyeleriyle paylaşılması,
- Hatırlatıcı, görev ve takip sistemi bildirimlerinin ve emzirme/uyku sayacının cihazda çalıştırılması,
- Kullanıcının talebi üzerine özet raporların (PDF) oluşturulması ve e-postayla gönderilmesi,
- Uygulamanın ücretsiz sunulabilmesi için reklam gösterilmesi ve reklamsız kullanım aboneliğinin doğrulanması,
- Hataların giderilmesi, uygulamanın güvenliğinin ve performansının sağlanması,
- Mevzuattan doğan yükümlülüklerin yerine getirilmesi.

# 4. Kişisel verilerin aktarılması

- **Kullanıcının davet ettiği aile üyeleri ve bakım verenler:** Bebek profilindeki kayıtlar, Kullanıcının tanımladığı yetki çerçevesinde.
- **Altyapı hizmet sağlayıcıları:** Sunucu barındırma (İstanbul / Türkiye) ve e-posta gönderim hizmetleri, hizmetin gerektirdiği ölçüde.
- **Google (AdMob reklam hizmeti):** Yalnızca cihaz reklam kimliği ve temel teknik etkileşim verileri. **Bebeğe ait kayıtlar, fotoğraflar ve takip sistemleri reklam ağlarıyla paylaşılmaz.**
- **Google (Google Play):** Reklamsız kullanım aboneliğinin satın alınması ve doğrulanması.
- **Yetkili kamu kurum ve kuruluşları:** Hukuki yükümlülük doğması hâlinde.

**Yurt dışına aktarım:** Google AdMob ve Google Play hizmetleri kapsamında işlenen veriler, bu hizmetlerin sunucularının bulunduğu yurt dışındaki ülkelere aktarılabilir. Bu aktarım KVKK'nın 9. maddesine uygun olarak, kişiselleştirilmiş reklam için açık rızanıza; reklamsız kullanım satın alımı için ise sözleşmenin ifası için zorunlu olmasına dayanır.

# 5. Toplama yöntemi ve hukuki sebepler

Kişisel veriler; uygulamadaki formlar, sayaçlar, kayıt ekranları ve cihaz izinleri aracılığıyla elektronik ortamda, otomatik veya kısmen otomatik yollarla toplanır.

Veriler KVKK'nın 5. maddesindeki şu hukuki sebeplere dayanılarak işlenir:

- **Sözleşmenin kurulması ve ifası:** Üyelik, kayıtların saklanması, aile paylaşımı, bildirimler, raporlar ve reklamsız kullanım aboneliği,
- **Hukuki yükümlülük:** Mevzuat gereği tutulması gereken kayıtlar,
- **Meşru menfaat:** Uygulama güvenliği, hata takibi ve performans iyileştirme,
- **Açık rıza:** Velayet veya vesayet altındaki çocuğa ait bakım kayıtlarının ve fotoğrafların ebeveyn/vasi sıfatıyla uygulamaya kaydedilmesi ile kişiselleştirilmiş reklam gösterimi.

Açık rızanızı dilediğiniz zaman geri alabilirsiniz. Geri alma, o tarihe kadar yapılan işlemleri etkilemez; ancak çocuğa ait kayıtların tutulması uygulamanın temel işlevi olduğundan, bu rızanın geri alınması hâlinde uygulama kullanılamaz.

# 6. Saklama süresi

Kişisel veriler, hesap açık olduğu sürece saklanır. Kullanıcı hesabını uygulama içinden sildiğinde kişisel veriler ve Kullanıcının oluşturduğu bebek profilleri (aileyle paylaşılanlar dahil) tüm kayıtlarıyla **derhal** silinir; Kullanıcının başkalarının bebek profillerine eklediği kayıtlar da silinir. Sistem yedeklerinden en geç 90 gün içinde temizlenir.

Hesap silindikten sonra yalnızca kişisel bilgi içermeyen anonim bir hesap kaydı, onay kayıtları (onayın ispatı için, IP ve cihaz bilgisi olmadan), satın alma kayıtları (muhasebe yükümlülüğü için) ve silme işlemine ait bir kayıt saklanır. Mevzuat gereği saklanması zorunlu kayıtlar ilgili yasal süre boyunca saklanır.

# 7. KVKK 11. madde kapsamındaki haklarınız

Kişisel veri sahibi olarak (ve velayetiniz veya vesayetiniz altındaki çocuk adına) veri sorumlusuna başvurarak:

1. Kişisel verilerinizin işlenip işlenmediğini öğrenme,
2. İşlenmişse buna ilişkin bilgi talep etme,
3. İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,
4. Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme,
5. Eksik veya yanlış işlenmişse düzeltilmesini isteme,
6. KVKK'nın 7. maddesindeki şartlar çerçevesinde silinmesini veya yok edilmesini isteme,
7. Düzeltme, silme ve yok etme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme,
8. Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme,
9. Kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme haklarına sahipsiniz.

# 8. Başvuru yöntemi

Taleplerinizi, hesabınıza kayıtlı e-posta adresinden **info@bebiqa.app** 
adresine ya da yazılı olarak **Halkalı Merkez Mh. Fatih Cd. KUGİM No:1 Küçükçekmece / İstanbul** 
adresine iletebilirsiniz. Bebeğe ait kayıtları **Ayarlar > Verileri sıfırla**, hesabınızı ve tüm verilerinizi **Ayarlar > Hesabımı sil** adımıyla uygulama içinden kendiniz de silebilirsiniz. 
Başvurunuz en geç 30 gün içinde ücretsiz olarak sonuçlandırılır; işlemin ayrıca bir maliyet gerektirmesi hâlinde Kişisel Verileri Koruma Kurulu'nca belirlenen ücret alınabilir.

```

---

# 3. Açık Rıza Metni

> Bu sayfa `033` göçüyle oluşturuluyor. "Açık Rıza" onay kutusu bu adrese bağlı.

- **Başlık:** Açık Rıza Metni
- **Adres (slug):** `acik-riza-metni`
- **Meta açıklama:** Bebiqa'da çocuğa ait bakım kayıtlarının işlenmesine ilişkin açık rıza metni.
- **Uygulamada göster:** Evet

**İçerik:**

```markdown
[KVKK Aydınlatma Metni](/kvkk-aydinlatma-metni)'ni okudum. Bu metinle, velayetim veya vesayetim altındaki çocuğa ait aşağıdaki kişisel verilerin işlenmesine açık rıza veriyorum.

# 1. Rıza verilen veriler

- Çocuğun adı veya takma adı, doğum tarihi ve saati, cinsiyeti,
- İsteğe bağlı olarak yüklediğim profil fotoğrafı,
- Günlük bakım kayıtları: beslenme (emzirme, biberon, süt sağma, ek gıda), uyku ve bez değişimi kayıtları ile bunlara eklediğim notlar,
- Kendi adlandırdığım takip sistemleri, görevler ve hatırlatıcılar.

# 2. Amaç

Bu verilerin;

- Bebiqa uygulamasında saklanması ve cihazlarım arasında eşitlenmesi,
- Bebek profiline benim davet ettiğim aile üyeleri ve bakım verenlerle, onlara verdiğim yetki çerçevesinde paylaşılması,
- Talebim üzerine özet rapor (PDF) olarak oluşturulup e-posta adresime gönderilmesi

amacıyla işlenmesine rıza veriyorum.

# 3. Bilgilendirme

- Bu veriler **reklam ağlarıyla paylaşılmaz** ve satılmaz.
- Uygulama sağlık hizmeti sunmaz; kayıtlara sağlık bilgisi girmemem önerilir.
- Rızamı dilediğim zaman **info@bebiqa.app** adresine yazarak ya da uygulamada **Ayarlar > Hesabımı sil** adımıyla geri alabilirim. Geri alma, o tarihe kadar yapılan işlemleri etkilemez. Çocuğa ait kayıtların tutulması uygulamanın temel işlevi olduğundan, rızamı geri almam hâlinde uygulamayı kullanamayacağımı ve kayıtların silineceğini biliyorum.
```

---

# 4. Kullanım Şartları

- **Başlık:** Kullanım Şartları
- **Adres (slug):** `kullanim-sartlari`
- **Meta açıklama:** Bebiqa mobil uygulamasının kullanım koşulları.
- **Uygulamada göster:** Evet

**İçerik:**

```markdown
Bu metin, Bebiqa mobil uygulamasının ("Uygulama") kullanımına ilişkin koşulları düzenler. Uygulamayı indirerek, hesap açarak veya kullanarak bu koşulları kabul etmiş olursunuz. Koşulları kabul etmiyorsanız Uygulamayı kullanmayın.

# 1. Tanımlar

- **Uygulama:** Bebiqa adlı mobil uygulama ve ona bağlı sunucu hizmetleri.
- **Kullanıcı:** Uygulamada hesap açan gerçek kişi.
- **İçerik:** Kullanıcının Uygulamaya girdiği her türlü veri: beslenme, uyku, bez ve günlük bakım kayıtları, takip sistemleri ve öğeleri, görevler, hatırlatıcılar, notlar ve yüklenen fotoğraflar.

# 2. Hizmetin kapsamı

Uygulama; bebeğinizin günlük bakım rutinine ilişkin kayıtları tutmanıza, hatırlatıcı ve kendi takip sistemlerinizi kurmanıza ve bu kayıtları aile üyelerinizle paylaşmanıza yarayan bir günlük bakım ve aile planlama aracıdır.

**Uygulama kişisel bir kayıt ve aile planlama aracıdır; sağlık hizmeti sunmaz.** Girdiğiniz kayıtları yorumlamaz, değerlendirme veya öneri sunmaz. Acil bir durumda Uygulamayı değil, 112 Acil Çağrı Merkezi'ni arayın.

# 3. Hesap

- Hesap açabilmek için 18 yaşını doldurmuş olmanız gerekir. Uygulama çocukların kullanımına yönelik değildir; kayıtları çocuğun ebeveyni veya yasal vasisi tutar.
- Verdiğiniz bilgilerin doğru ve güncel olmasından siz sorumlusunuz.
- Şifrenizin gizliliğini korumak size aittir. Hesabınız üzerinden yapılan işlemlerden siz sorumlusunuz. Yetkisiz bir erişimden şüphelenirseniz derhal bize bildirin.
- Bir hesabı birden çok kişiyle paylaşmak yerine aile üyelerini Uygulamadaki davet özelliğiyle ekleyin; böylece herkesin yetkisi ayrı ayrı yönetilebilir.

# 4. İçerik ve veriler

Girdiğiniz İçerik size aittir. Uygulamayı çalıştırabilmek için bu İçeriği saklama, yedekleme ve davet ettiğiniz aile üyelerine gösterme hakkını bize vermiş olursunuz. Bu hak hizmetin sunulmasıyla sınırlıdır; İçeriğinizi satmayız ve reklam amacıyla üçüncü kişilerle paylaşmayız.

Kişisel verilerin işlenmesine ilişkin ayrıntılar [Gizlilik Politikası](/gizlilik-politikasi) ve [KVKK Aydınlatma Metni](/kvkk-aydinlatma-metni)'nde yer alır.

Başkasının çocuğuna ait verileri, o kişinin bilgisi ve rızası olmadan Uygulamaya girmeyin.

# 5. Takip sistemleri

Takip sistemlerinin adını, içindeki öğeleri ve tarihlerini siz belirlersiniz. Uygulama bu listeler için hazır içerik, şablon veya öneri sunmaz; yazdıklarınızı doğrulamaz ve yorumlamaz. Takip sistemlerine girdiğiniz içerikten ve bu içeriğe dayanarak aldığınız kararlardan siz sorumlusunuz. Takip sistemleri sağlık bilgisi kaydı için tasarlanmamıştır.

Hatırlatma bildirimleri cihazınızda planlanır. Bildirim izninin kapalı olması, cihazın pil tasarrufu ayarları veya cihazın kapalı olması gibi nedenlerle bir bildirimin gecikmesi veya gösterilmemesi mümkündür; önemli tarihleri ayrıca takip etmenizi öneririz.

# 6. Yasak kullanımlar

- Uygulamayı yürürlükteki mevzuata aykırı biçimde kullanmak.
- Başkasının hesabına izinsiz erişmeye çalışmak veya güvenlik önlemlerini aşmaya teşebbüs etmek.
- Sunucuya otomatik araçlarla aşırı yük bindirmek veya hizmeti aksatmaya yönelik davranışlarda bulunmak.
- Uygulamayı tersine mühendislikle çözümlemek, kaynak koduna dönüştürmek veya izinsiz çoğaltmak.
- Hukuka aykırı, hakaret içeren ya da üçüncü kişilerin haklarını ihlal eden içerik yüklemek.

# 7. Reklamlar

Uygulama ücretsizdir ve reklam içerir. Reklamlar Google AdMob üzerinden gösterilir. Reklam veren üçüncü taraflar kendi gizlilik politikalarına tabidir; reklam içeriğinden Bebiqa sorumlu değildir.

Kişiselleştirilmiş reklam tercihinizi cihazınızın ayarlarından ve Uygulama açılışında gösterilen izin ekranından yönetebilirsiniz. İzin vermemeniz hâlinde reklamlar gösterilmeye devam eder, yalnızca kişiselleştirilmez.

# 8. Reklamsız kullanım aboneliği

- Uygulamadaki reklamları kaldırmak için **Reklamları Kaldır** sayfasından aylık abonelik satın alabilirsiniz. Abonelik Google Play üzerinden satın alınır ve ödemesi Google Play hesabınızdan tahsil edilir.
- Abonelik, siz iptal edene kadar her ay **otomatik olarak yenilenir**. Güncel fiyat satın alma ekranında gösterilir.
- Aboneliği Reklamları Kaldır sayfasındaki **Aboneliği yönet** bağlantısından ya da Google Play > Ödemeler ve abonelikler bölümünden dilediğiniz zaman iptal edebilirsiniz. İptal ettiğinizde, ödemesi yapılmış dönemin sonuna kadar reklamlar kapalı kalır.
- İade talepleri Google Play'in iade politikasına tabidir.
- Abonelik yalnızca reklamları kaldırır; Uygulamanın diğer özelliklerini değiştirmez.

# 9. Hizmetin sürekliliği

Uygulamayı "olduğu gibi" sunuyoruz. Kesintisiz veya hatasız çalışacağını taahhüt etmiyoruz. Bakım, güncelleme veya teknik zorunluluklar nedeniyle hizmet geçici olarak durabilir.

Kayıtlarınız sunucuda saklanır ve cihazınızda da bir kopyası tutulur. Yine de önemli kayıtlarınızı düzenli olarak rapor şeklinde dışa aktarmanızı öneririz; veri kaybı riskini tümüyle ortadan kaldırmak mümkün değildir.

# 10. Sorumluluğun sınırı

Uygulamanın kullanımından doğabilecek dolaylı zararlardan, kâr kaybından veya veri kaybından, yürürlükteki mevzuatın izin verdiği ölçüde sorumlu değiliz. Bu sınırlama, kasıt veya ağır ihmalden doğan sorumluluğu kapsamaz.

Uygulamaya girdiğiniz kayıtlara dayanarak aldığınız kararların sonuçlarından siz sorumlusunuz (bkz. madde 2 ve 5).

# 11. Hesabın kapatılması

Hesabınızı dilediğiniz zaman Uygulamada **Ayarlar > Hesabımı sil** adımıyla, şifrenizi girerek silebilirsiniz. Silme işlemi anında gerçekleşir ve geri alınamaz. Oluşturduğunuz tüm bebek profilleri, aile üyeleriyle paylaşılmış olsalar bile tüm kayıtlarıyla silinir ve aile üyeleri bu profillere erişimini kaybeder; başkalarının profillerine eklediğiniz kayıtlar da silinir. Ayrıntılar [Gizlilik Politikası](/gizlilik-politikasi)'nda yer alır.

Aktif bir reklamsız kullanım aboneliğiniz varsa hesap silme aboneliği iptal etmez; Google Play'den ayrıca iptal etmeniz gerekir.

Bu koşulları ağır biçimde ihlal etmeniz hâlinde hesabınızı askıya alabilir veya kapatabiliriz. Mümkün olduğunda öncesinde sizi bilgilendiririz.

# 12. Değişiklikler

Bu koşulları zaman zaman güncelleyebiliriz. Esaslı bir değişiklik olduğunda Uygulama içinde bildirim gösterilir. Değişiklikten sonra Uygulamayı kullanmaya devam etmeniz, güncel koşulları kabul ettiğiniz anlamına gelir.

# 13. Uygulanacak hukuk

Bu koşullara Türkiye Cumhuriyeti hukuku uygulanır. Uyuşmazlıklarda İstanbul mahkemeleri ve icra daireleri yetkilidir. Tüketici sıfatıyla sahip olduğunuz tüketici hakem heyetlerine ve tüketici mahkemelerine başvuru hakkınız saklıdır.

# 14. İletişim

- **Veri sorumlusu / hizmet sağlayıcı:** MCS Ajans
- **Adres:** Halkalı Merkez Mh. Fatih Cd. KUGİM No:1 Küçükçekmece / İstanbul
- **E-posta:** info@bebiqa.app
```

---

# 4.5. Hesap Silme (Google Play için web sayfası)

> Bu sayfa `033` göçüyle oluşturuluyor. Google Play, hesap açılabilen uygulamalardan uygulama dışından da erişilebilen bir hesap silme sayfası istiyor. Bu sayfanın adresini Play Console > Uygulama içeriği > Veri güvenliği > **Hesap silme URL'si** alanına girin: `https://www.bebiqa.app/hesap-silme`

- **Başlık:** Hesap Silme
- **Adres (slug):** `hesap-silme`
- **Meta açıklama:** Bebiqa hesabınızı ve verilerinizi nasıl silebileceğiniz.
- **Uygulamada göster:** Hayır (uygulamada zaten Ayarlar > Hesabımı sil var)

**İçerik:**

```markdown
Bu sayfa, **Bebiqa** (geliştirici: MCS Ajans) uygulamasındaki hesabınızı ve verilerinizi nasıl silebileceğinizi açıklar.

# Uygulama içinden silme

1. Bebiqa uygulamasını açın ve hesabınıza giriş yapın.
2. Sağ alttaki hesap simgesine dokunun ve **Ayarlar**'ı açın.
3. **Veriler** bölümündeki **Hesabımı sil** düğmesine dokunun.
4. Açılan sayfadaki açıklamaları okuyun, şifrenizi girin ve **Hesabımı kalıcı olarak sil**'e dokunun.

Silme işlemi anında gerçekleşir ve geri alınamaz.

# Uygulamaya erişemiyorsanız

Hesabınıza kayıtlı e-posta adresinden **info@bebiqa.app** adresine "Hesap silme talebi" konulu bir e-posta gönderin. Talebiniz kimliğiniz doğrulandıktan sonra en geç 30 gün içinde yerine getirilir.

# Silinen veriler

- Ad, e-posta, telefon ve profil fotoğrafınız,
- Oluşturduğunuz tüm bebek profilleri; aile üyeleriyle paylaşılmış olsalar bile tüm beslenme, uyku, bez, görev, hatırlatıcı, takip sistemi kayıtları ve fotoğraflarıyla birlikte,
- Başkalarının bebek profillerine eklediğiniz kayıtlar,
- Oturumlarınız ve cihaz kayıtlarınız.

# Saklanan veriler

Silme işleminden sonra yalnızca şunlar saklanır:

- Kişisel bilgi içermeyen anonim bir hesap kaydı,
- Verdiğiniz onayların kaydı (IP ve cihaz bilgisi olmadan; onayın ispatı için),
- Satın alma kayıtları (muhasebe yükümlülüğü için),
- Silme işleminin kendisine ait bir kayıt.

Sistem yedeklerindeki kopyalar en geç **90 gün** içinde temizlenir.

**Not:** "Reklamları kaldır" aboneliğiniz varsa hesap silme aboneliği iptal etmez. Aboneliği Google Play > Ödemeler ve abonelikler bölümünden ayrıca iptal edin.

Ayrıntılar için [Gizlilik Politikası](/gizlilik-politikasi).
```

---

# 5. Onay kutuları (`/admin/consents`) — ✅ tamamlandı

Aşağıdaki değerler `033` göçüyle yazıldı (yerelde uygulandı; canlıda göçle birlikte gelir). Panelden elle bir şey yapmanız gerekmez. Sürümün 3 olması, mevcut kullanıcılara bir sonraki açılışta güncel metni onaylatır.

## 5.1. KVKK Aydınlatma Metni onayı

- **Kod:** `kvkk_aydinlatma` (değiştirmeyin)
- **Başlık:** KVKK Aydınlatma Metni
- **Kutu metni:** KVKK Aydınlatma Metni'ni okudum ve anladım.
- **Bağlı sayfa:** `kvkk-aydinlatma-metni`
- **Tür:** Aydınlatma · **Zorunlu:** Evet · **Aktif:** Evet
- **Sürüm:** 2 → **3**

## 5.2. Açık Rıza onayı

- **Kod:** `acik_riza_saglik` (değiştirmeyin — kullanıcıya görünmüyor, eski onay kayıtları bu koda bağlı)
- **Başlık:** Açık Rıza — Çocuğa Ait Bakım Kayıtları
- **Kutu metni:** Velisi/vasisi olduğum çocuğa ait günlük bakım kayıtlarının Açık Rıza Metni'nde belirtilen amaçlarla işlenmesine ve saklanmasına açık rıza veriyorum.
- **Bağlı sayfa:** `acik-riza-metni` (Bölüm 3'te oluşturduğunuz sayfa)
- **Tür:** Açık rıza · **Zorunlu:** Evet · **Aktif:** Evet
- **Sürüm:** 2 → **3**

---

# 6. Google Play Console'da güncellenecekler

Metinler panelde yayınlandıktan sonra:

- **Mağaza girişi > Gizlilik politikası:** `https://www.bebiqa.app/gizlilik-politikasi` (adres aynı, yalnızca içerik güncellendi).
- **Uygulama içeriği > Veri güvenliği (Data safety):**
  - "Sağlık ve fitness / Sağlık bilgileri" işaretini **kaldırın**.
  - Kalanlar: Kişisel bilgiler (ad, e-posta, telefon), Fotoğraflar, Uygulama etkinliği (uygulama içi kayıtlar), Uygulama bilgileri ve performans (hata kayıtları), Cihaz veya diğer kimlikler (AdMob reklam kimliği), Satın alma geçmişi.
  - Verilerin aktarım sırasında şifrelendiğini ve kullanıcının verilerini silebileceğini işaretleyin.
- **Uygulama içeriği > Veri güvenliği > Hesap silme:** "Uygulama içinden hesap silinebilir" seçin ve web bağlantısı olarak `https://www.bebiqa.app/hesap-silme` girin (Bölüm 4.5).
- **Uygulama içeriği > Sağlık uygulamaları:** "Uygulamam herhangi bir sağlık özelliği sunmuyor" seçili kalmalı.
- **Hedef kitle:** 18 yaş ve üzeri (uygulama ebeveynlere yöneliktir).
