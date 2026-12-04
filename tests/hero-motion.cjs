// Exercise the embedded image: loading the SVG as a standalone document can mask motion-preference bugs.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href);
    const art = page.locator('.hero-figure img');
    const picture = page.locator('.hero-figure picture');
    let original;
    for (const preference of ['reduce', 'no-preference', 'reduce']) {
      await page.emulateMedia({ reducedMotion: preference });
      const animated = preference === 'no-preference';
      await page.waitForFunction(moving => {
        const img = document.querySelector('.hero-figure img');
        return img.complete && img.naturalWidth && img.currentSrc.endsWith('#motion') === moving;
      }, animated);
      const first = await art.screenshot();
      await page.waitForTimeout(450);
      const second = await art.screenshot();
      assert.equal(first.equals(second), !animated, preference);
      if (!original) original = first;
      if (!animated) assert.ok(original.equals(second), 'Return to the original resting pose');
      if (animated) {
        // Observe the painted mark, including a pause between two separate turns.
        const turnedTwice = await picture.evaluate(async node => {
          const angle = () => parseFloat(getComputedStyle(node, '::after').rotate) || 0;
          let previous = angle(), lastChange = 0, paused = false;
          const start = performance.now();
          while (performance.now() - start < 14000) {
            await new Promise(resolve => setTimeout(resolve, 60));
            const current = angle();
            if (Math.abs(current - previous) > .05) {
              if (paused) return true;
              lastChange = performance.now();
            } else if (lastChange && performance.now() - lastChange > 300) {
              paused = true;
            }
            previous = current;
          }
          return false;
        });
        assert.ok(turnedTwice, 'The upper-right plus rotates, pauses, and rotates again');
      }
    }
    console.log('Embedded hero animates and returns to its static pose on preference changes.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
