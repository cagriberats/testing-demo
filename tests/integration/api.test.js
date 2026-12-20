// INTEGRATION TEST: API + sepet kaydı + hesaplama birlikte. Tarayıcı yok.
import request from 'supertest';
import { beforeEach, describe, expect, test } from 'vitest';
import { createApp } from '../../src/app.js';

describe('Sepet API', () => {
  let api;
  beforeEach(() => {
    api = request(createApp()); // her test boş sepetle başlar
  });

  test('GET /api/urunler ürünleri listeler', async () => {
    const res = await api.get('/api/urunler');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(6);
  });

  test('eklenen ürün sepete kaydedilir', async () => {
    await api.post('/api/sepet').send({ urunId: 1 }).expect(201);
    const res = await api.get('/api/sepet');
    expect(res.body.urunler[0]).toMatchObject({ ad: 'Defter', adet: 1 });
  });

  test('aynı ürün iki kez eklenince adet 2 olur', async () => {
    await api.post('/api/sepet').send({ urunId: 1 });
    await api.post('/api/sepet').send({ urunId: 1 });
    const res = await api.get('/api/sepet');
    expect(res.body.urunler[0].adet).toBe(2);
  });

  test('indirim kodu sepet toplamına yansır', async () => {
    await api.post('/api/sepet').send({ urunId: 3 });
    const res = await api.post('/api/indirim').send({ kod: 'OGRENCI10' });
    expect(res.body.ozet.toplam).toBe(455); // 450 - 45 + 50 kargo
  });

  test('olmayan ürün 404 döner', async () => {
    const res = await api.post('/api/sepet').send({ urunId: 999 });
    expect(res.status).toBe(404);
  });

  test('geçersiz indirim kodu 400 döner', async () => {
    const res = await api.post('/api/indirim').send({ kod: 'YANLIS' });
    expect(res.status).toBe(400);
  });
});
