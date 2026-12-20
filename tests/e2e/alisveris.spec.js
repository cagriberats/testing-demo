// END-TO-END TEST: gerçek tarayıcıda, gerçek kullanıcı gibi tıklar ve yazar.
import { expect, test } from '@playwright/test';

// Her adımdan sonra ekran görüntüsü alır (test panelinde görünür).
async function adim(page, ad, islem) {
  await test.step(ad, async () => {
    try {
      await islem();
    } finally {
      const body = await page.screenshot({ type: 'jpeg', quality: 70 });
      await test.info().attach(ad, { body, contentType: 'image/jpeg' });
    }
  });
}

test.beforeEach(async ({ page, request }) => {
  await request.delete('/api/sepet');
  await page.goto('/');
});

test('kullanıcı sepete iki defter ekler ve toplamı görür', async ({ page }) => {
  const ekle = page.getByRole('button', { name: 'Defter sepete ekle' });

  await adim(page, 'İlk defteri ekle', async () => {
    await ekle.click();
    await expect(page.getByTestId('sepet')).toContainText('Defter × 1');
  });
  await adim(page, 'İkinci defteri ekle', async () => {
    await ekle.click();
    await expect(page.getByTestId('sepet')).toContainText('Defter × 2');
  });
  await adim(page, 'Toplamı kontrol et', async () => {
    await expect(page.getByTestId('toplam')).toHaveText('130,00 TL'); // 80 + 50 kargo
  });
});

test('kullanıcı indirim kodunu kullanır', async ({ page }) => {
  await adim(page, 'Çantayı ekle', async () => {
    await page.getByRole('button', { name: 'Sırt Çantası sepete ekle' }).click();
    await expect(page.getByTestId('sepet')).toContainText('Sırt Çantası × 1');
  });
  await adim(page, 'İndirim kodunu uygula', async () => {
    await page.getByLabel('İndirim kodu').fill('OGRENCI10');
    await page.getByRole('button', { name: 'Uygula' }).click();
    await expect(page.getByTestId('toplam')).toHaveText('455,00 TL'); // 450 - 45 + 50
  });
});
