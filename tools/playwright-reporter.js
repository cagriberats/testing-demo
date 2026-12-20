// Playwright sonuçlarını ve adım ekran görüntülerini test paneline iletir.
import { stripVTControlCharacters } from 'node:util';

export default class PanelReporter {
  printsToStdio() { return false; }
  onTestEnd(test, sonuc) {
    const hata = sonuc.error && stripVTControlCharacters(sonuc.error.message ?? '');
    process.stdout.write('\n@@TEST@@' + JSON.stringify({
      tip: 'test',
      ad: test.title,
      gecti: sonuc.status === 'passed',
      sure: sonuc.duration,
      hata,
      beklenen: hata?.match(/^Expected.*?: +"?(.*?)"?$/m)?.[1],
      gelen: hata?.match(/^Received.*?: +"?(.*?)"?$/m)?.[1],
      resimler: sonuc.attachments
        .filter((e) => e.contentType === 'image/jpeg' && e.body)
        .map((e) => ({ ad: e.name, veri: e.body.toString('base64') })),
    }) + '\n');
  }
}
