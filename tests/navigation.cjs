// Run with node tests/navigation.cjs in an environment with Playwright and Google Chrome.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function checkAnimatedMenu(page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 818 });
  await page.reload();
  const opener = page.locator('#open-map');
  const menu = page.locator('#garden-map');
  const timings = await page.evaluate(async () => {
    const dialog = document.querySelector('#garden-map');
    const surfaces = [...dialog.querySelectorAll('.map-prelayer'), dialog.querySelector('.map-panel')];
    const rows = [...dialog.querySelectorAll('.garden-lines li')];
    const frames = [];
    document.querySelector('#open-map').click();
    const start = performance.now();
    do {
      await new Promise(requestAnimationFrame);
      frames.push([
        ...surfaces.map(node => [node.getBoundingClientRect().right]),
        ...rows.map(node => {
          const style = getComputedStyle(node);
          const matrix = new DOMMatrix(style.transform === 'none' ? undefined : style.transform);
          return [matrix.m41, matrix.m42, Number(style.opacity)];
        })
      ]);
    } while ((frames.length < 3 || dialog.getAnimations({ subtree: true }).some(a =>
      a.playState === 'running' && Number.isFinite(a.effect.getComputedTiming().endTime)
    )) && performance.now() - start < 3000);
    // Compare the halfway frames. This samples the rendered motion independently of easing and duration.
    const halfway = frames[0].map((initial, n) => {
      const end = frames.at(-1)[n];
      const distance = values => Math.hypot(...values.map((value, i) => value - end[i]));
      const span = distance(initial);
      return span < 0.01 ? -1 : frames.findIndex(frame => distance(frame[n]) <= span / 2);
    });
    return { layers: halfway.slice(0, surfaces.length), rows: halfway.slice(surfaces.length) };
  });
  assert.equal(timings.layers.length, 3, 'two reveal layers and the menu panel');
  assert.ok(timings.rows.length >= 2, 'multiple chapter items');
  for (const [group, frames] of Object.entries(timings)) {
    assert.ok(frames.every((frame, i) => frame > 0 && (!i || frame > frames[i - 1])),
      `${group} should enter in sequence, observed halfway frames ${frames}`);
  }
  const focusInMenu = () => document.querySelector('#garden-map:modal')?.contains(document.activeElement);
  await page.waitForFunction(focusInMenu);
  const visibleRetreat = await menu.evaluate(async dialog => {
    const panel = dialog.querySelector('.map-panel');
    const width = panel.getBoundingClientRect().width;
    dialog.querySelector('#close-map').click();
    const start = performance.now();
    while (dialog.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && performance.now() - start < 3000) {
      const edge = panel.getBoundingClientRect().right;
      if (edge > 0 && edge < width * .9) return true;
      await new Promise(requestAnimationFrame);
    }
    return false;
  });
  assert.ok(visibleRetreat, 'closing paints intermediate panel positions');
  await menu.waitFor({ state: 'hidden' });
  for (let i = 0; i < 2; i++) {
    await opener.click();
    await page.waitForFunction(focusInMenu);
    const entering = await menu.evaluate(node =>
      node.querySelector('.map-panel').getBoundingClientRect().right < node.getBoundingClientRect().right - 1);
    assert.ok(entering, 'Escape interrupts the opening panel');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#garden-map').open);
    assert.equal(await opener.evaluate(node => node === document.activeElement), true);
    await page.waitForFunction(() => document.querySelector('#open-map').getAttribute('aria-expanded') === 'false');
  }
  await opener.click();
  await page.locator('#garden-map a[href="#experiments"]').click();
  await menu.waitFor({ state: 'hidden' });
  await page.waitForFunction(() => location.hash === '#experiments'
    && document.activeElement === document.querySelector('#experiments')
    && document.querySelector('#location-name').textContent === '萤火苗圃');
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.context().route('https://opus.shalr.asia/', route => route.fulfill({ body: 'opus' }));
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const entry = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;
    const names = ['朝露花庭', '月影双径', '雾隐苔径', '萤火苗圃', '无篱花野', 'The End'];
    for (const viewport of [{ width: 1440, height: 818 }, { width: 390, height: 844 }, { width: 320, height: 650 }]) {
      await page.setViewportSize(viewport);
      await page.goto(entry);
      assert.deepEqual(await page.locator('main > section').evaluateAll(nodes => nodes.map(node => node.dataset.garden)), names);
      const captions = ['清晨的第一缕阳光落进花园', '月光下, 两条小路悄然分岔', '穿过薄雾, 寻找花园的起源',
        '奇怪的灵感在微光中生长', '没有围墙, 花与种子随风远行', '这里就留一点想象力吧'];
      const chapterList = page.locator('main > section');
      let headerSlots;
      for (const i of [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0]) {
        await chapterList.nth(i).evaluate(chapter => chapter.scrollIntoView({ behavior: 'instant' }));
        await page.waitForFunction(name => document.querySelector('#location-name').textContent === name, names[i]);
        assert.equal(await page.locator('#location-caption').textContent(), captions[i]);
        const slots = await page.locator('.location-label, #location-name, #location-caption').evaluateAll(elements =>
          elements.map(element => {
            const { x, y, width, height } = element.getBoundingClientRect();
            return [x, y, width, height];
          })
        );
        if (headerSlots) assert.deepEqual(slots, headerSlots);
        headerSlots = slots;
      }
      for (const area of ['#garden-map', '#doors', '#end']) {
        for (const site of ['opus', 'error']) {
          assert.equal(await page.locator(`${area} a[href="https://${site}.shalr.asia/"]`).count(), 1);
        }
      }
      assert.equal(await page.locator('#experiments .log-list > li').count(), 4);
      assert.equal(await page.locator('#experiments :is(a,button,[tabindex])').count(), 0);
      await page.locator('#open-map').click();
      const [opusTab] = await Promise.all([
        page.waitForEvent('popup'),
        page.locator('#garden-map a[href="https://opus.shalr.asia/"]').click()
      ]);
      assert.equal(opusTab.url(), 'https://opus.shalr.asia/');
      await opusTab.close();
      assert.equal(await page.locator('#garden-map').isVisible(), true);
      await page.locator('#garden-map a[href="#experiments"]').click();
      await page.waitForFunction(() => location.hash === '#experiments' && document.querySelector('#location-name').textContent === '萤火苗圃');
      assert.equal(await page.locator('#garden-map').isVisible(), false);
      assert.equal((await page.locator('.masthead').boundingBox()).y, 0);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.locator('#open-map').click();
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => document.querySelector('#open-map').getAttribute('aria-expanded') === 'false');
      assert.equal(await page.locator('#open-map').evaluate(node => node === document.activeElement), true);
      await page.locator('#open-map').click();
      const drawer = await page.locator('#garden-map').boundingBox();
      await page.mouse.click(drawer.x + drawer.width + 6, 100);
      await page.locator('#garden-map').waitFor({ state: 'hidden' });
      await page.locator('.end-return').click();
      await page.waitForFunction(() => location.hash === '#home' && document.querySelector('#location-name').textContent === '朝露花庭');
    }
    await checkAnimatedMenu(page);
    assert.deepEqual(errors, []);
    console.log('Desktop and mobile navigation and menu motion passed.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
