// Mağazanın API'si: HTTP + sepet kaydı + iş mantığı birlikte çalışır.
// INTEGRATION testler bu dosyayı test eder.
import express from 'express';
import { kodGecerliMi, sepetOzeti } from './sepet.js';

export const URUNLER = [
  { id: 1, ad: 'Defter', fiyat: 40 },
  { id: 2, ad: 'Kalem', fiyat: 15 },
  { id: 3, ad: 'Sırt Çantası', fiyat: 450 },
  { id: 4, ad: 'Silgi', fiyat: 10 },
  { id: 5, ad: 'Cetvel', fiyat: 25 },
  { id: 6, ad: 'Not Kağıdı', fiyat: 30 },
];

export function createApp() {
  const app = express();
  app.use(express.json());

  let sepet = []; // demo için bellekte tutulur
  let kod = null;
  const cevap = () => ({ urunler: sepet, kod, ozet: sepetOzeti(sepet, kod) });

  app.get('/api/urunler', (req, res) => res.json(URUNLER));
  app.get('/api/sepet', (req, res) => res.json(cevap()));

  app.post('/api/sepet', (req, res) => {
    const urun = URUNLER.find((u) => u.id === req.body?.urunId);
    if (!urun) return res.status(404).json({ hata: 'Ürün bulunamadı' });

    const satir = sepet.find((s) => s.id === urun.id);
    if (!satir) sepet.push({ ...urun, adet: 1 });
    else if (process.env.BUG !== 'api') satir.adet += 1; // DEMO HATASI: "api" seçiliyse adet artmaz
    res.status(201).json(cevap());
  });

  app.post('/api/indirim', (req, res) => {
    if (!kodGecerliMi(req.body?.kod)) return res.status(400).json({ hata: 'Geçersiz indirim kodu' });
    kod = req.body.kod;
    res.json(cevap());
  });

  app.delete('/api/sepet', (req, res) => {
    sepet = [];
    kod = null;
    res.json(cevap());
  });

  return app;
}
