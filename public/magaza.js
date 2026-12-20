// Mağaza arayüzü. E2E testler bu ekranı gerçek tarayıcıda kullanır.
import { cizimler } from './cizimler.js';

const UCRETSIZ_KARGO_SINIRI = 500;
const $ = (id) => document.getElementById(id);
const tl = (sayi) => sayi.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL';

function el(etiket, sinif, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin !== undefined) e.textContent = metin;
  return e;
}

async function api(yol, method = 'GET', veri) {
  const res = await fetch('/api/' + yol, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: veri && JSON.stringify(veri),
  });
  const govde = await res.json();
  if (!res.ok) throw new Error(govde.hata);
  return govde;
}

const { hata: demoHatasi } = await api('hata');

function goster({ urunler, ozet }) {
  $('sepet').replaceChildren(...urunler.map((u) => {
    const li = el('li');
    li.append(el('span', '', `${u.ad} × ${u.adet}`), el('span', 'tutar', tl(u.fiyat * u.adet)));
    return li;
  }));
  if (!urunler.length) $('sepet').append(el('li', 'bos', 'Sepetin boş. Soldan bir ürün ekle.'));
  $('bosalt').hidden = !urunler.length;

  const kalan = UCRETSIZ_KARGO_SINIRI - ozet.araToplam;
  $('kargo-mesaji').textContent = kalan > 0 ? `Ücretsiz kargoya ${tl(kalan)} kaldı` : 'Kargo ücretsiz';
  $('kargo-cubugu').style.width = Math.min(100, (ozet.araToplam / UCRETSIZ_KARGO_SINIRI) * 100) + '%';

  $('ara').textContent = tl(ozet.araToplam);
  $('indirim').textContent = ozet.indirim ? tl(-ozet.indirim) : tl(0);
  $('kargo').textContent = tl(ozet.kargo);
  if (demoHatasi === 'arayuz') return; // DEMO HATASI: toplam ekrana yazılmaz
  $('toplam').textContent = tl(ozet.toplam);
}

for (const urun of await api('urunler')) {
  const kart = el('article', 'urun');
  const resim = el('div', 'resim renk-' + urun.id);
  resim.innerHTML = cizimler[urun.id]; // sabit SVG, kullanıcı verisi değil
  const dugme = el('button', '', 'Sepete ekle');
  dugme.setAttribute('aria-label', `${urun.ad} sepete ekle`);
  dugme.onclick = async () => goster(await api('sepet', 'POST', { urunId: urun.id }));
  const bilgi = el('div', 'bilgi');
  bilgi.append(el('h3', '', urun.ad), el('p', '', tl(urun.fiyat)));
  kart.append(resim, bilgi, dugme);
  $('urunler').append(kart);
}

$('indirim-formu').onsubmit = async (e) => {
  e.preventDefault();
  try {
    goster(await api('indirim', 'POST', { kod: $('kod').value.trim() }));
    $('mesaj').textContent = 'İndirim uygulandı';
  } catch (hata) {
    $('mesaj').textContent = hata.message;
  }
};
$('bosalt').onclick = async () => {
  goster(await api('sepet', 'DELETE'));
  $('mesaj').textContent = '';
};

goster(await api('sepet'));
