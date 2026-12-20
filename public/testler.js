// Test paneli: testleri sunucuda çalıştırır, sonuçları geldikçe gösterir.
const $ = (id) => document.getElementById(id);

const KATMANLAR = [
  { ad: 'Arayüz', dosya: 'public/magaza.js', is: 'Ekran ve butonlar' },
  { ad: 'API', dosya: 'src/app.js', is: 'İstekler ve sepet kaydı' },
  { ad: 'Hesaplama', dosya: 'src/sepet.js', is: 'İndirim, kargo, toplam' },
];

// ilkKatman: testin sisteme girdiği yer. Oradan sağa doğru her şey test edilir.
// bozukKatman: bu sayfadaki örnek hatanın bulunduğu yer.
const TURLER = [
  {
    id: 'unit', ad: 'Unit', baslik: 'Unit test', arac: 'Vitest', ilkKatman: 2, bozukKatman: 2,
    ozet: 'Tek bir fonksiyonu tek başına çağırır. Sunucu da tarayıcı da açılmaz.',
    adimlar: [
      ['Çağır', "indirimHesapla(200, 'OGRENCI10')"],
      ['Çalışsın', 'Fonksiyon %10 indirimi hesaplar'],
      ['Karşılaştır', 'Sonuç 20 mi?'],
    ],
    hata: 'hesap', saglamKod: 'return indirim;', bozukKod: 'return -indirim;',
    bozukAciklama: 'Fonksiyon indirim yerine zam yapıyor.',
  },
  {
    id: 'integration', ad: 'Integration', baslik: 'Integration test', arac: 'Vitest + Supertest', ilkKatman: 1, bozukKatman: 1,
    ozet: 'API’ye gerçek istek gönderir. Sepet kaydı ve hesaplama birlikte çalışır, tarayıcı açılmaz.',
    adimlar: [
      ['İstek gönder', 'POST /api/sepet, aynı ürün iki kez'],
      ['Çalışsın', 'API ürünü kaydeder, toplamı hesaplatır'],
      ['Karşılaştır', 'Cevapta adet 2 mi?'],
    ],
    hata: 'api', saglamKod: 'satir.adet += 1;', bozukKod: '// adet artırılmıyor',
    bozukAciklama: 'API aynı ürünü ikinci kez eklemiyor.',
  },
  {
    id: 'e2e', ad: 'End-to-End', baslik: 'End-to-End test', arac: 'Playwright + Edge', ilkKatman: 0, bozukKatman: 0,
    ozet: 'Gerçek tarayıcıyı açar, kullanıcı gibi tıklar ve yazar. Sitenin tamamı çalışır.',
    adimlar: [
      ['Tıkla', 'Edge açılır, “Sepete ekle” butonuna basılır'],
      ['Çalışsın', 'Arayüz, API ve hesaplama sırayla çalışır'],
      ['Karşılaştır', 'Ekranda 130,00 TL yazıyor mu?'],
    ],
    hata: 'arayuz', saglamKod: "$('toplam').textContent = tl(ozet.toplam);", bozukKod: '// toplam ekrana yazılmıyor',
    bozukAciklama: 'Hesap doğru ama ekrandaki toplam güncellenmiyor.',
  },
];
const DURUMLAR = [
  { hata: '', ad: 'Doğru kod', aciklama: 'Hiçbir şey bozuk değil' },
  { hata: 'hesap', ad: 'Hesaplama bozuk', aciklama: 'İndirim yerine zam' },
  { hata: 'api', ad: 'API bozuk', aciklama: 'Adet artmıyor' },
  { hata: 'arayuz', ad: 'Arayüz bozuk', aciklama: 'Toplam ekrana yazılmıyor' },
];

function el(etiket, sinif, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin !== undefined) e.textContent = metin;
  return e;
}
const kalip = (id) => $(id).content.cloneNode(true).firstElementChild;
const sureYaz = (ms) => (ms < 1000 ? `${ms.toLocaleString('tr-TR', { maximumFractionDigits: ms < 10 ? 1 : 0 })} ms` : `${(ms / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} sn`);

function pencereAc(baslik, icerik) {
  $('pencere-baslik').textContent = baslik;
  $('pencere-icerik').replaceChildren(icerik);
  $('pencere').showModal();
}
$('kapat').onclick = () => $('pencere').close();

// --- Test kodu ---
const dosyalar = {};
const dosyaGetir = (tur) => (dosyalar[tur] ??= fetch('/api/kod/' + tur).then((r) => r.json()));

// Dosyadan adı verilen testin kodunu bulur.
function testKodu(kaynak, ad) {
  const satirlar = kaynak.split(/\r?\n/);
  const ilk = satirlar.findIndex((s) => s.trimStart().startsWith(`test('${ad}'`));
  if (ilk < 0) return '';
  const girinti = satirlar[ilk].match(/^ */)[0];
  const son = satirlar.findIndex((s, i) => i > ilk && s === girinti + '});');
  return satirlar.slice(ilk, son + 1).map((s) => s.slice(girinti.length)).join('\n');
}

// --- Çalıştırma ---
async function kilitle(is) {
  const kontroller = document.querySelectorAll('.calistir, #tablo-calistir, .onay input');
  kontroller.forEach((k) => (k.disabled = true));
  try {
    await is();
  } finally {
    kontroller.forEach((k) => (k.disabled = false));
  }
}

async function testCalistir(tur, hata, goster, olayGelince = () => {}) {
  const sonuc = { gecen: 0, kalan: 0, basarili: false };
  const basla = performance.now();
  const res = await fetch('/api/calistir/' + tur, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hata, goster }),
  });
  if (!res.ok) throw new Error((await res.json()).hata);
  const okuyucu = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let tampon = '';
  for (;;) {
    const { value, done } = await okuyucu.read();
    if (done) break;
    const satirlar = (tampon + value).split('\n');
    tampon = satirlar.pop();
    for (const olay of satirlar.map((s) => JSON.parse(s))) {
      if (olay.tip === 'bitti') sonuc.basarili = olay.basarili;
      if (olay.tip === 'test') sonuc[olay.gecti ? 'gecen' : 'kalan']++;
      olayGelince(olay);
    }
  }
  sonuc.sure = performance.now() - basla;
  if (sonuc.gecen + sonuc.kalan === 0) throw new Error('Testler başlatılamadı. Ayrıntı terminal çıktısında.');
  return sonuc;
}

function sonucSatiri(t, kaynak) {
  const li = el('li', t.gecti ? 'gecti' : 'kaldi');
  const detay = el('details');
  const baslik = el('summary');
  baslik.append(
    el('span', 'isaret', t.gecti ? '✓' : '✗'),
    el('span', 'test-adi', t.ad),
    el('span', 'sure', sureYaz(t.sure)),
  );
  detay.append(baslik);
  detay.open = !t.gecti;

  if (!t.gecti) {
    if (t.beklenen !== undefined && t.gelen !== undefined) {
      const fark = el('dl', 'fark');
      for (const [ad, deger] of [['Beklenen', t.beklenen], ['Gelen', t.gelen]]) {
        const kutu = el('div');
        kutu.append(el('dt', '', ad), el('dd', '', typeof deger === 'string' ? deger : JSON.stringify(deger)));
        fark.append(kutu);
      }
      detay.append(fark);
    } else {
      detay.append(el('pre', '', t.hata));
    }
  }
  if (t.resimler?.length) {
    const galeri = el('div', 'galeri');
    for (const r of t.resimler) {
      const dugme = el('button', 'goruntu');
      const img = el('img');
      img.src = 'data:image/jpeg;base64,' + r.veri;
      img.alt = '';
      dugme.append(img, el('span', '', r.ad));
      dugme.onclick = () => pencereAc(r.ad, img.cloneNode());
      galeri.append(dugme);
    }
    detay.append(galeri);
    detay.open = true;
  }
  detay.append(el('pre', '', testKodu(kaynak, t.ad)));
  li.append(detay);
  return li;
}

// --- Unit / Integration / E2E sayfaları ---
function semaCiz(tur) {
  const sema = el('div', 'katmanlar');
  KATMANLAR.forEach((k, i) => {
    const kutu = el('div', 'katman ' + (i >= tur.ilkKatman ? 'kapsamda' : 'disarida'));
    const not = i === tur.ilkKatman ? 'Test buradan girer' : i < tur.ilkKatman ? 'Çalışmaz' : 'Birlikte çalışır';
    kutu.append(el('span', 'katman-not', not), el('strong', '', k.ad), el('span', '', k.is), el('code', '', k.dosya));
    sema.append(kutu);
  });
  return sema;
}

function denemeKur(tur, bozuk, sayfa) {
  const kutu = kalip('deneme-sablonu');
  const bul = (s) => kutu.querySelector(s);
  kutu.classList.add(bozuk ? 'bozuk' : 'saglam');
  bul('h2').textContent = bozuk ? 'Bozuk kod' : 'Doğru kod';
  bul('.deneme-aciklama').textContent = bozuk ? tur.bozukAciklama : 'Kod olması gerektiği gibi çalışıyor.';
  bul('.kod-satiri').textContent = bozuk ? tur.bozukKod : tur.saglamKod;
  const dugme = bul('.calistir');
  dugme.textContent = bozuk ? 'Bozuk kodu test et' : 'Doğru kodu test et';

  dugme.onclick = () => kilitle(async () => {
    const durum = bul('.durum');
    const log = bul('.terminal pre');
    const katmanlar = [...sayfa.querySelectorAll('.katman')];
    bul('.sonuclar').replaceChildren();
    log.textContent = '';
    bul('.terminal').hidden = false;
    durum.className = 'durum calisiyor';
    durum.textContent = 'Testler çalışıyor…';
    katmanlar.forEach((k, i) => {
      k.classList.remove('yesil', 'kirmizi');
      k.classList.toggle('calisiyor', i >= tur.ilkKatman);
    });
    try {
      const { kod } = await dosyaGetir(tur.id);
      const goster = !!sayfa.querySelector('.onay:not([hidden]) input')?.checked;
      const s = await testCalistir(tur.id, bozuk ? tur.hata : '', goster, (olay) => {
        if (olay.tip === 'log') log.textContent += olay.satir + '\n';
        if (olay.tip === 'test') bul('.sonuclar').append(sonucSatiri(olay, kod));
      });
      durum.className = 'durum ' + (s.basarili ? 'gecti' : 'kaldi');
      durum.textContent = s.basarili
        ? `${s.gecen} testin hepsi geçti (${sureYaz(s.sure)})`
        : `${s.kalan} test başarısız, hata yakalandı (${sureYaz(s.sure)})`;
      katmanlar.forEach((k, i) => {
        if (i < tur.ilkKatman) return;
        if (s.basarili) k.classList.add('yesil');
        else if (i === tur.bozukKatman) k.classList.add('kirmizi');
      });
    } catch (hata) {
      durum.className = 'durum kaldi';
      durum.textContent = hata.message;
    } finally {
      katmanlar.forEach((k) => k.classList.remove('calisiyor'));
    }
  });
  return kutu;
}

function turSayfasi(tur) {
  const sayfa = kalip('tur-sablonu');
  const bul = (s) => sayfa.querySelector(s);
  bul('h1').textContent = tur.baslik;
  bul('.ozet').textContent = tur.ozet;
  bul('.arac').textContent = tur.arac;
  bul('.sema').append(semaCiz(tur));
  bul('.adimlar').append(...tur.adimlar.map(([ad, metin]) => {
    const li = el('li');
    li.append(el('strong', '', ad), el('span', '', metin));
    return li;
  }));
  bul('.onay').hidden = tur.id !== 'e2e';
  bul('.denemeler').append(denemeKur(tur, false, sayfa), denemeKur(tur, true, sayfa));
  bul('.dosya-ac').onclick = async () => {
    const { dosya, kod } = await dosyaGetir(tur.id);
    pencereAc(dosya, el('pre', '', kod));
  };
  return sayfa;
}

// --- Karşılaştırma sayfası ---
function karsilastirmaSayfasi() {
  const sayfa = kalip('karsilastirma-sablonu');
  const hucreler = [];
  for (const d of DURUMLAR) {
    const tr = el('tr');
    const th = el('th');
    th.scope = 'row';
    th.append(el('strong', '', d.ad), el('span', '', d.aciklama));
    tr.append(th);
    for (const t of TURLER) {
      const td = el('td', '', '–');
      hucreler.push({ td, hata: d.hata, tur: t.id });
      tr.append(td);
    }
    sayfa.querySelector('tbody').append(tr);
  }
  const durum = sayfa.querySelector('#tablo-durum');
  sayfa.querySelector('#tablo-calistir').onclick = () => kilitle(async () => {
    hucreler.forEach(({ td }) => { td.className = ''; td.textContent = '–'; });
    durum.className = 'durum calisiyor';
    try {
      for (const [i, { td, hata, tur }] of hucreler.entries()) {
        durum.textContent = `${i + 1} / ${hucreler.length} çalışıyor…`;
        td.className = 'calisiyor';
        td.textContent = 'Çalışıyor…';
        const s = await testCalistir(tur, hata, false);
        td.className = s.basarili ? 'gecti' : 'kaldi';
        td.replaceChildren(
          el('strong', '', s.basarili ? '✓ Geçti' : '✗ Yakaladı'),
          el('span', '', s.basarili ? sureYaz(s.sure) : `${s.kalan} başarısız test, ${sureYaz(s.sure)}`),
        );
      }
      durum.className = 'durum';
      durum.textContent = 'Unit yalnızca hesaplamayı, Integration API’yi de, End-to-End hepsini görür. Karşılığında End-to-End çok daha yavaştır.';
    } catch (hata) {
      durum.className = 'durum kaldi';
      durum.textContent = hata.message;
      hucreler.filter(({ td }) => td.className === 'calisiyor').forEach(({ td }) => { td.className = ''; td.textContent = '–'; });
    }
  });
  return sayfa;
}

// --- Sekmeler ---
const sekmeler = [
  ...TURLER.map((t) => ({ id: t.id, ad: t.ad, sayfa: turSayfasi(t) })),
  { id: 'karsilastirma', ad: 'Karşılaştırma', sayfa: karsilastirmaSayfasi() },
];
const sekmeKutusu = document.querySelector('.sekmeler');

function sekmeSec(id) {
  for (const s of sekmeler) {
    const secili = s.id === id;
    s.dugme.setAttribute('aria-selected', secili);
    s.dugme.tabIndex = secili ? 0 : -1;
    s.sayfa.hidden = !secili;
  }
  history.replaceState(null, '', '#' + id);
}
sekmeler.forEach((s, i) => {
  s.dugme = el('button', '', s.ad);
  s.dugme.id = 'sekme-' + s.id;
  s.dugme.setAttribute('role', 'tab');
  s.dugme.setAttribute('aria-controls', 'sayfa-' + s.id);
  s.sayfa.id = 'sayfa-' + s.id;
  s.sayfa.setAttribute('aria-labelledby', s.dugme.id);
  s.dugme.onclick = () => sekmeSec(s.id);
  s.dugme.onkeydown = (e) => {
    const yon = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!yon) return;
    const hedef = sekmeler[(i + yon + sekmeler.length) % sekmeler.length];
    sekmeSec(hedef.id);
    hedef.dugme.focus();
  };
  sekmeKutusu.append(s.dugme);
  document.querySelector('main').append(s.sayfa);
});
const istenen = location.hash.slice(1);
sekmeSec(sekmeler.some((s) => s.id === istenen) ? istenen : 'unit');
