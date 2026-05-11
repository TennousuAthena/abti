import { expect, test } from '@playwright/test';

test('home to result flow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: '开始测试' }).click();

  for (let index = 0; index < 20; index += 1) {
    await page.locator('.answer-card').first().click();
    await page.getByRole('button', { name: index === 19 ? '查看结果' : '下一题' }).click();
  }

  await expect(page.getByText('人格解析')).toBeVisible();
  await expect(page.getByRole('link', { name: '重新测试' })).toBeVisible();
});
