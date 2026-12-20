// Siteyi yayınlar ve test panelinin testleri çalıştırmasını sağlar.
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApp } from './app.js';

const KOK = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HATALAR = ['', 'hesap', 'api', 'arayuz'];

const vitest = (klasor) => [
  'node_modules/vitest/vitest.mjs', 'run', klasor,
  '--reporter=verbose', '--reporter=./tools/vitest-reporter.js',
];
const TESTLER = {
  unit: { dosya: 'tests/unit/sepet.test.js', arg: vitest('tests/unit') },
  integration: { dosya: 'tests/integration/api.test.js', arg: vitest('tests/integration') },
  e2e: {
    dosya: 'tests/e2e/alisveris.spec.js',
    arg: ['node_modules/@playwright/test/cli.js', 'test', '--reporter=list,./tools/playwright-reporter.js'],
  },
};

const app = createApp();
app.use(express.static(`${KOK}public`, { extensions: ['html'] }));

// Arayüz, demo hatasıyla mı çalıştığını buradan öğrenir.
app.get('/api/hata', (req, res) => res.json({ hata: process.env.BUG || '' }));

app.get('/api/kod/:tur', async (req, res) => {
  if (!Object.hasOwn(TESTLER, req.params.tur)) return res.sendStatus(404);
  const { dosya } = TESTLER[req.params.tur];
  res.json({ dosya, kod: await readFile(KOK + dosya, 'utf8') });
});

// Testi ayrı süreçte çalıştırır, sonuçları satır satır JSON olarak akıtır.
// "hata" verilirse testler kodun bozuk haline karşı çalışır; açık olan mağaza etkilenmez.
let calisiyor = false;
app.post('/api/calistir/:tur', (req, res) => {
  if (!Object.hasOwn(TESTLER, req.params.tur)) return res.sendStatus(404);
  const hata = req.body?.hata ?? '';
  if (!HATALAR.includes(hata)) return res.status(400).json({ hata: 'Bilinmeyen hata seçeneği' });
  if (calisiyor) return res.status(409).json({ hata: 'Başka bir test zaten çalışıyor' });
  calisiyor = true;

  const gonder = (olay) => res.write(JSON.stringify(olay) + '\n');
  res.type('application/x-ndjson');

  const env = { ...process.env, NO_COLOR: '1', BUG: hata, HEADED: req.body?.goster ? '1' : '' };
  delete env.PORT;
  delete env.FORCE_COLOR;
  const surec = spawn(process.execPath, TESTLER[req.params.tur].arg, { cwd: KOK, env });

  for (const akis of [surec.stdout, surec.stderr]) {
    createInterface({ input: akis }).on('line', (satir) => {
      const i = satir.indexOf('@@TEST@@');
      if (i >= 0) gonder(JSON.parse(satir.slice(i + 8)));
      else gonder({ tip: 'log', satir });
    });
  }
  let bitti = false;
  const bitir = (kod) => {
    if (bitti) return;
    bitti = true;
    calisiyor = false;
    gonder({ tip: 'bitti', basarili: kod === 0 });
    res.end();
  };
  surec.on('error', (e) => { gonder({ tip: 'log', satir: String(e) }); bitir(1); });
  surec.on('close', bitir);
});

app.listen(PORT, '127.0.0.1', (hata) => {
  if (hata) throw hata;
  console.log(`Mağaza:      http://localhost:${PORT}`);
  console.log(`Test paneli: http://localhost:${PORT}/testler`);
});
