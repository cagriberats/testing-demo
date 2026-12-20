// UNIT TEST: tek bir fonksiyon, tek başına. Sunucu yok, tarayıcı yok.
import { describe, expect, test } from 'vitest';
import { araToplam, indirimHesapla, kargoHesapla, sepetOzeti } from '../../src/sepet.js';

describe('araToplam', () => {
  test('fiyat x adet toplamını verir', () => {
    expect(araToplam([{ fiyat: 40, adet: 2 }, { fiyat: 15, adet: 1 }])).toBe(95);
  });
  test('boş sepette 0 verir', () => {
    expect(araToplam([])).toBe(0);
  });
});

describe('indirimHesapla', () => {
  test('OGRENCI10 kodu %10 indirim yapar', () => {
    expect(indirimHesapla(200, 'OGRENCI10')).toBe(20);
  });
  test('geçersiz kod indirim yapmaz', () => {
    expect(indirimHesapla(200, 'YANLIS')).toBe(0);
  });
});

describe('kargoHesapla', () => {
  test('500 TL altında 50 TL kargo alınır', () => {
    expect(kargoHesapla(499)).toBe(50);
  });
  test('500 TL ve üzerinde kargo ücretsizdir', () => {
    expect(kargoHesapla(500)).toBe(0);
  });
});

describe('sepetOzeti', () => {
  test('toplam = ara toplam - indirim + kargo', () => {
    expect(sepetOzeti([{ fiyat: 100, adet: 2 }], 'OGRENCI10').toplam).toBe(230);
  });
});
