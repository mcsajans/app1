import { bannerAllowed, type AdConfig } from './useAdSettingsStore';
import { useEntitlementStore } from '../purchases/useEntitlementStore';

/**
 * Reklamın kapatılması gerekip gerekmediğine karar veren **tek nokta**.
 *
 * Tasarım: `modules_doc/reklam-kaldirma.md` §4.2.
 *
 * Reklam uygulamadan iki ayrı yoldan çıkıyor — geçiş reklamı ve alttaki
 * banner — ve SDK ayrıca açılışta başlatılıyor. Üç yerin her birine elle
 * "hakkı var mı" kontrolü serpiştirmek, birinin unutulması demekti: unutulan
 * yer, parasını ödemiş kullanıcıya reklam gösteren sessiz bir hata olurdu.
 * Bu yüzden kontrol tek fonksiyonda duruyor ve çağrı yerleri ona soruyor.
 *
 * Bu dosya bilerek `useAdSettingsStore` ile `useEntitlementStore` arasında
 * duruyor: ikisini birbirine bağlamak yerine üçüncü bir yerde buluşturmak,
 * iki deponun birbirini import etmesini (ve dairesel bağımlılığı) önlüyor —
 * `withSaveFeedback`ın `adService`ten ayrı tutulmasıyla aynı gerekçe.
 */

/**
 * Kullanıcının reklamsızlık hakkı var mı — yani reklam **bastırılmalı mı**.
 *
 * Depoyu `getState()` ile okuyor, kanca (hook) ile değil: çağıranların bir
 * kısmı React bileşeni değil (`adService`). Bileşenler için
 * `useAdsSuppressed()` var.
 */
export function adsSuppressed(): boolean {
  return useEntitlementStore.getState().adsRemoved();
}

/**
 * Alt banner çizilsin mi — **panel ayarı VE kullanıcının hakkı** birlikte.
 *
 * `bannerAllowed(config)` saf bir fonksiyon ve öyle kalması gerekiyor (test
 * edilebilirliği ona bağlı). İçine depo okuması koymak saflığını bozardı, bu
 * yüzden iki soru burada birleşiyor ve çağrı yerleri tek bir şey soruyor.
 */
export function bannerVisible(config: AdConfig): boolean {
  return bannerAllowed(config) && !adsSuppressed();
}

/**
 * Bileşenler için kanca sürümü: hak değiştiğinde yeniden çizilsin.
 *
 * `adsSuppressed()`i bir bileşenin gövdesinde çağırmak sessizce yanlış
 * olurdu — değeri okur ama değişimine abone olmaz, yani abonelik bittiğinde
 * banner ekranda kalırdı.
 */
export function useAdsSuppressed(): boolean {
  return useEntitlementStore((st) => st.adsRemoved());
}

/**
 * `bannerVisible`in bileşenler için kanca sürümü.
 *
 * İki sürüm var çünkü iki farklı çağıran var: `bannerVisible` React dışından
 * (tek seferlik karar) sorulabilsin diye duruyor, bu ise ekranda duran bir
 * bileşenin hak değiştiğinde yeniden çizilmesi için. Kanca olmayanı bir
 * bileşende kullanmak, aboneliği biten kullanıcıda banner'ın ekranda asılı
 * kalmasına yol açardı.
 */
export function useBannerVisible(config: AdConfig): boolean {
  const suppressed = useAdsSuppressed();
  return bannerAllowed(config) && !suppressed;
}

/**
 * Hak durumu **değiştiğinde** haber verir; aboneliği iptal eden fonksiyon
 * döner.
 *
 * Depo aboneliği burada duruyor ki `useEntitlementStore` yalnızca bu dosyadan
 * okunsun: `adService` hak deposunu hiç tanımıyor, yalnızca "bastırılmış mı"
 * sorusunu ve bu bildirimi biliyor.
 *
 * Yalnızca **sonuç** değiştiğinde çağırıyor. Depo her tazelemede güncelleniyor
 * ama cevap genelde aynı kalıyor; her tazelemede SDK'yı yeniden kurmak
 * gereksiz iş olurdu.
 */
export function subscribeAdsSuppressed(
  listener: (suppressed: boolean) => void,
): () => void {
  let last = adsSuppressed();
  return useEntitlementStore.subscribe(() => {
    const next = adsSuppressed();
    if (next === last) return;
    last = next;
    listener(next);
  });
}
