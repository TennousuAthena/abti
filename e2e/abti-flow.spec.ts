import { expect, test } from '@playwright/test';

test('home to result flow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '关闭音效提示' }).click();
  await page.getByRole('link', { name: '开始测试' }).click();

  for (let index = 0; index < 20; index += 1) {
    await page.locator('.answer-card').first().click();
    if (index < 19) {
      await expect(page.getByText(`第 ${index + 2} / 20 题`)).toBeVisible();
    }
  }

  await expect(page.getByText('人格解析')).toBeVisible();
  await expect(page.getByRole('link', { name: '重新测试' })).toBeVisible();
});

test('personality and majors links use short detail routes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('开启音效音乐')).toBeVisible();
  await page.getByRole('button', { name: '立即开启' }).click();
  await expect(page.getByText('开启音效音乐')).toBeHidden();
  await page.locator('.hero-character').first().click();
  await expect(page).toHaveURL(/\/p\/[a-z]/);
  await expect(page.locator('.audio-reactive-character')).toBeVisible();

  await page.goto('/majors');
  await page.getByRole('link', { name: '查看乌鲁鲁介绍' }).click();
  await expect(page).toHaveURL(/\/p\/uluru$/);
});
