const { test, expect, PAGES } = require('./helpers');
const AxeBuilder = require('@axe-core/playwright').default;

/* Logo (logotype) dikecualikan dari aturan kontras; judul kartu video berada di atas gambar (latar tidak terbaca axe). */
for (const url of PAGES) {
  test(`aksesibilitas ${url.split('?')[0]}`, async ({ page }) => {
    await page.goto('/' + url);
    await page.waitForLoadState("load"); await page.waitForTimeout(1500);
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    await page.evaluate(() => window.DEKIL_A11Y && window.DEKIL_A11Y());   /* tunggu halaman tenang */
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .exclude('.logo').exclude('[data-load]').analyze();
    expect(r.violations.map((v) => `${v.id}: ${v.nodes[0].target.join(' ')}`)).toEqual([]);
  });
}
