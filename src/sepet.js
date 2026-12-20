// İş mantığı: saf fonksiyonlar. Sunucu, veritabanı veya tarayıcı bilmez.
// UNIT testler bu dosyayı test eder.

export const KARGO_UCRETI = 50;
export const UCRETSIZ_KARGO_SINIRI = 500;
const INDIRIM_KODLARI = { OGRENCI10: 10 }; // kod -> yüzde

export function araToplam(urunler) {
  return urunler.reduce((toplam, u) => toplam + u.fiyat * u.adet, 0);
}

export function kodGecerliMi(kod) {
  return Object.hasOwn(INDIRIM_KODLARI, kod);
}

export function indirimHesapla(tutar, kod) {
  if (!kodGecerliMi(kod)) return 0;
  const indirim = (tutar * INDIRIM_KODLARI[kod]) / 100;
  if (process.env.BUG === 'hesap') return -indirim; // DEMO HATASI: indirim yerine zam
  return indirim;
}

export function kargoHesapla(tutar) {
  if (tutar === 0 || tutar >= UCRETSIZ_KARGO_SINIRI) return 0;
  return KARGO_UCRETI;
}

export function sepetOzeti(urunler, kod) {
  const ara = araToplam(urunler);
  const indirim = indirimHesapla(ara, kod);
  const kargo = kargoHesapla(ara);
  return { araToplam: ara, indirim, kargo, toplam: ara - indirim + kargo };
}
