Kaynak: https://support.google.com/googleplay/android-developer/answer/19029379


Developer Program duyurusu: 9 Aralık 2026
Politika Açıklaması

Yasaklanan yanıltıcı öğe örneklerinin arasına resmi mühürleri de açıkça dahil ederek Yanıltıcı Davranış Politikamızı daha net hale getiriyoruz.

Ürün Şartları

Cihaz performansını ve kararlılığını artırmanın yanı sıra çok daha iyi bir kullanıcı deneyimi sunmak amacıyla Developer Program kapsamımızı genişletiyor ve yeni Google Play Ürün Şartları'nı hayata geçiriyoruz. Uygulama ve oyunlarınızın aşağıdaki şartlara uymasını sağlamak için 15 Şubat 2027'ye kadar süreniz olacak:

Bellek kullanımı optimizasyonu
Verimsiz bellek tüketimi, cihazın genel performansını düşürerek performans kısıtlamasına ve bellek üzerinde aşırı baskı oluşmasına yol açar. Uygulamanız Android'in yeni bellek sınırlarını aşarsa Android, RAM'de yer açmak için uygulamanızı yavaşlatabilir, hatta sonlandırabilir. Google Play kullanıcılarının performans sorunları yaşamaması için uygulama ve oyunların, mobil cihazlarda ve tabletlerde bellek kullanımını (anonim RSS ve takas) ve bit eşlem belleği kullanımını belgelenen 90. yüzdelik dilim (P90) eşiklerinin altında tutması gerekir.
Nasıl kontrol edilir? Uygulamanızın günlük P90 bellek metriklerini Google Play Console'daki Android vitals'a genel bakış bölümünde bulabilirsiniz.
Nasıl çözülür? Bellek ayırmalarınızın profilini çıkarın, bellek sızıntılarını önlemek için yaşam döngüsüne duyarlı bileşenler kullanın ve kullanıcı arayüzünüz gizlendiğinde bellekteki kullanılmayan bit eşlemleri serbest bırakın.
DEX kodu optimizasyonu
Optimize edilmemiş DEX dosyaları, yükleme boyutlarını artırırken çalışma zamanı belleğini gereksiz yere tüketir. DEX kodu boyutu 10 MB'ı aşan uygulamaların ve DEX kodu boyutu 50 MB'ı aşan oyunların, tüm form faktörlerinde optimizasyon, küçültme ve kod karartma metriklerinin her birinde en az %25 kapsama ulaşması gerekir.
Nasıl kontrol edilir: Google Play Console'daki uygulama paketi gezginini kullanarak yüklenen her paket için mevcut DEX boyutunuzu doğrulayın.
Nasıl çözülür? Atıl kodlarında kurtulmak, optimizasyon yapmak ve geçerli %25 kapsam eşiğini karşılamak için R8 gibi DEX optimizasyon araçlarından veya başka bir küçültücüden yararlanın. Kod optimizasyonunu nasıl inceleyeceğinizi ve iyileştireceğinizi öğrenmek için DEX için teknik kalite şartları bölümüne bakın.
Uygunluk ve yaptırım:
15 Şubat 2027'den itibaren, bu Ürün Şartları'nı karşılamayan uygulamalar ve oyunlar Google Play'deki görünürlüklerini veya yayınlama olanaklarını etkileyen yeni yaptırım işlemleriyle karşılaşabilir. Bu yaptırımlar arasında görünürlüğün azaltılması, güncelleme sınırları veya yeni yüklemelerin duraklatılması yer alır. Uygulanan işlemleri çözüme kavuşturma veya bunlara itiraz etme adımları e-posta ile tarafınıza gönderilecektir. Daha fazla bilgi için Ürün Şartları yaptırım sürecinin tamamını inceleyebilir, tüm şartlara ve belirli eşiklere ise Ürün Şartları belgelerinden ulaşabilirsiniz.
Bu şartlar ve düzeltme adımları hakkında daha fazla bilgi edinin.