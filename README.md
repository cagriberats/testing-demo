# Testing Demo: Unit / Integration / End-to-End

Küçük bir kırtasiye sitesi ve testleri tarayıcıdan çalıştıran bir panel.

## Çalıştırma

Node.js ve Microsoft Edge gerekir.

```
npm install      (yalnızca ilk seferde)
npm start
```

- Mağaza: http://localhost:3000
- Test paneli: http://localhost:3000/testler

Terminalden: `npm run test:unit`, `npm run test:integration`, `npm run test:e2e`, hepsi için `npm test`.

Konu anlatımı slaytları: [sunum.pdf](sunum.pdf)

## Demo akışı (yaklaşık 6-8 dakika)

### 1. Mağaza
Defter ekle, `OGRENCI10` kodunu uygula.
> "Test edeceğimiz site bu. Üç katmanı var: ekrandaki arayüz, istekleri alan API ve fiyatı bulan hesaplama."

### 2. Unit sekmesi
1. Şemayı göster: yalnızca Hesaplama kutusu dolu çizgili.
   > "Unit test tek bir fonksiyonu tek başına çağırır. Sunucu da tarayıcı da yok."
2. **Doğru kodu test et**. 7 test geçer, kutu yeşil olur. Bir teste tıklayıp kodunu göster.
3. **Bozuk kodu test et**. 2 test kalır.
   > "İndirimi bilerek zam yaptım. Test 20 bekliyordu, -20 geldi ve hatayı yakaladı."

### 3. Integration sekmesi
1. Şemada API ve Hesaplama birlikte çalışıyor.
   > "Burada parçaların birlikte çalışmasını test ediyoruz. API'ye gerçek istek gidiyor."
2. **Doğru kodu test et**. 6 test geçer.
3. **Bozuk kodu test et**. 1 test kalır: beklenen 2, gelen 1.
   > "Aynı ürünü iki kez ekledim ama adet artmadı. Hesaplama fonksiyonları doğru olduğu için unit testler bunu göremez."

### 4. End-to-End sekmesi
1. Üç kutu da dolu: sitenin tamamı çalışıyor.
2. **Doğru kodu test et**. Edge açılır, klavyeye ve fareye dokunma.
   > "Playwright gerçek bir kullanıcı gibi tıklıyor."
3. **Bozuk kodu test et**. Beklenen 130,00 TL, gelen 0,00 TL. Ekran görüntüsüne tıklayıp büyüt.
   > "Hesap doğru, API doğru, ama ekrana yazılmıyor. Bunu yalnızca E2E yakalar."

### 5. Karşılaştırma sekmesi
**Tabloyu doldur**'a bas (yaklaşık yarım dakika).

| Kodun durumu | Unit | Integration | E2E |
|---|---|---|---|
| Doğru kod | geçer | geçer | geçer |
| Hesaplama bozuk | yakalar | yakalar | yakalar |
| API bozuk | geçer | yakalar | yakalar |
| Arayüz bozuk | geçer | geçer | yakalar |

> "Unit hızlıdır ve hatanın yerini gösterir ama az şey görür. E2E her şeyi görür ama yavaştır. Bu yüzden üçü birlikte kullanılır."

## Sorulabilecek sorular

**Bozuk kod nasıl çalışıyor, sonuçlar hazır mı?**
Hayır, testler her seferinde gerçekten çalışır. Panel testi başlatırken `BUG` değişkenini verir, kod da buna göre hatalı satırı kullanır. Kodda `DEMO HATASI` diye aratınca üç yer de görünür. "Terminal çıktısı" bölümünde aracın kendi çıktısı vardır.

**Test başarısız olunca test mi yanlış?**
Hayır. Test doğru çalıştığı için bozuk kodu yakalar. Kırmızı sonuç, testin işini yaptığını gösterir.

## Dosyalar

| Tür | Araç | Test dosyası | Test edilen |
|---|---|---|---|
| Unit | Vitest | `tests/unit/sepet.test.js` | `src/sepet.js` |
| Integration | Vitest + Supertest | `tests/integration/api.test.js` | `src/app.js` + `src/sepet.js` |
| End-to-End | Playwright + Edge | `tests/e2e/alisveris.spec.js` | Sitenin tamamı |
