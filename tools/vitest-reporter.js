// Vitest sonuçlarını test paneline iletir.
export default class PanelReporter {
  onTestCaseResult(test) {
    const sonuc = test.result();
    const hata = sonuc.errors?.[0];
    process.stdout.write('\n@@TEST@@' + JSON.stringify({
      tip: 'test',
      ad: test.name,
      gecti: sonuc.state === 'passed',
      sure: test.diagnostic()?.duration ?? 0,
      hata: hata?.message,
      beklenen: hata?.expected,
      gelen: hata?.actual,
    }) + '\n');
  }
}
