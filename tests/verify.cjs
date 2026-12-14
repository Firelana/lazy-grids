const assert = require('node:assert/strict'),
  {
    chromium
  } = require('playwright'),
  {
    pathToFileURL
  } = require('node:url'),
  fs = require('fs');
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    args: ['--enable-precise-memory-info']
  });
  try {
    let page = await browser.newPage({
      viewport: {
        width: 1440,
        height: 940
      },
      reducedMotion: 'reduce'
    });
    page.setDefaultTimeout(4000);
    let failures = [];
    page.on('pageerror', e => {
      failures.push(e.message);
      console.error(e.message);
    });
    await page.goto(pathToFileURL(process.cwd() + '/dist/index.html').href);
    const click = id => page.locator('#' + id).click(),
      read = id => page.locator('#' + id).innerText(),
      select = async n => {
        await page.selectOption('#cat', 'All grids');
        await page.locator('[data-name="' + n + '"]').evaluate(b => b.click());
        await page.waitForTimeout(20);
      };
    await page.selectOption('#cat', 'All grids');
    let names = await page.locator('.card').allTextContents();
    assert.equal(names.length, 83);
    let gridshots = [],
      total = 0;
    for (let n of names) {
      await select(n);
      assert.equal(await read('error'), '', n);
      await click('example');
      assert(!/undefined|NaN/.test(await read('modal')), n);
      await click('toggleExample');
      await click('close');
      let sample = await page.evaluate(async () => {
        let clone = document.querySelector('#drawing svg').cloneNode(true);
        for (let path of clone.querySelectorAll('path')) if (+path.getAttribute('stroke-width') >= 2) path.setAttribute('stroke-width', '5');
        if (['Pixel', '4 point', '8 point'].includes(document.querySelector('#panel h2').firstChild.textContent)) {
          clone.setAttribute('viewBox', '200 180 80 50');
          for (let path of clone.querySelectorAll('path')) path.setAttribute('stroke-width', '.45');
        }
        let source = clone.outerHTML,
          im = new Image(),
          url = URL.createObjectURL(new Blob([source], {
            type: 'image/svg+xml'
          }));
        try {
          im.src = url;
          await im.decode();
          let cv = document.createElement('canvas');
          cv.width = 320;
          cv.height = 200;
          let ctx = cv.getContext('2d');
          ctx.drawImage(im, 0, 0, 320, 200);
          let px = ctx.getImageData(0, 0, 320, 200).data,
            n = 0;
          for (let i = 3; i < px.length; i += 4) if (px[i]) n++;
          return [n, cv.toDataURL()];
        } finally {
          URL.revokeObjectURL(url);
        }
      });
      assert(sample[0] > 0, 'Empty ' + n);
      total += sample[0];
      gridshots.push([n + (['Pixel', '4 point', '8 point'].includes(n) ? ' · detail' : ''), sample[1]]);
    }
    console.log('rendered', names.length, 'nonempty', total);
    let sheet = await browser.newPage({
      viewport: {
        width: 1024,
        height: 5440
      }
    });
    await sheet.setContent('<body style="background:#191b1f;color:#fafafa;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:16px;font:16px Arial">' + gridshots.map(([n, img]) => '<div><img width=316 height=198 style="background:white;display:block;margin-bottom:7px" src="' + img + '">' + n + '</div>').join('') + '</body>');
    await sheet.screenshot({
      path: 'artifacts/Grid-gallery.png',
      fullPage: true
    });
    await sheet.close();
    await select('Hierarchical');
    await click('vertical');
    assert.equal(await page.locator('.num').count(), 6);
    await click('join');
    assert.equal(await page.locator('.num').count(), 5);
    await click('horizontal');
    assert.equal(await page.locator('.num').count(), 6);
    await click('clean');
    assert.equal(await page.locator('.num').count(), 5);
    await select('Manual guides');
    await click('va');
    await click('ha');
    assert.equal(await page.locator('.handle').count(), 4);
    async function move(el, x, y) {
      let rect = await el.boundingBox();
      await page.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
      await page.mouse.down();
      await page.mouse.move(x, y, {
        steps: 6
      });
      await page.mouse.up();
      await page.waitForTimeout(100);
    }
    let box = await page.locator('#paper').boundingBox();
    await move(page.locator('.handle').first(), box.x + 3, box.y + 50);
    assert.equal(await page.inputValue('[data-k=vGuides]').then(v => v.split(',')[0]), '0');
    await select('Axial');
    await move(page.locator('.handle'), box.x + box.width / 2, box.y + box.height * .7);
    assert(Math.abs(90 - Number(await page.inputValue('[type=number][data-k=angle]'))) < 2);
    await select('Modular');
    await page.locator('summary').filter({
      hasText: 'Margins'
    }).click();
    await page.fill('[type=number][data-k=margin]', '9');
    await page.keyboard.press('Tab');
    await select('Columns');
    assert.equal(await page.inputValue('[type=number][data-k=margin]'), '9');
    await page.locator('[data-k=border]').check();
    await page.locator('[data-k=frame]').check();
    await click('save');
    await page.fill('#title', 'Test');
    await click('create');
    await page.locator('#saved button').first().click();
    assert(await page.isChecked('[data-k=frame]'));
    await page.reload();
    assert(await page.isChecked('[data-k=border]'));
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await select('14-line harmonic');
    await page.selectOption('#cat', 'Symmetry');
    await page.mouse.move(5, 5);
    await page.waitForTimeout(490);
    await page.screenshot({
      path: 'artifacts/Lazy-Grids-Studio.png'
    });
    await select('Fibonacci spiral');
    await page.selectOption('#cat', 'Composition');
    await page.waitForTimeout(200);
    await page.screenshot({
      path: 'artifacts/Fibonacci.png'
    });
    await select('Pixel');
    await page.waitForSelector('#dense', {
      state: 'visible'
    });
    await select('Modular');
    await page.fill('[type=number][data-k=gap]', '500');
    await page.waitForTimeout(150);
    assert(await page.isDisabled('#exportBtn'));
    await click('undo');
    let metrics = await page.evaluate(async () => {
      let el = document.querySelector('[type=range][data-k=gap]'),
        samples = [];
      for (let i = 0; i < 35; i++) {
        let t = performance.now();
        el.value = i + 5;
        el.dispatchEvent(new Event('input', {
          bubbles: true
        }));
        await new Promise(requestAnimationFrame);
        samples.push(performance.now() - t);
      }
      return {
        heap: performance.memory?.usedJSHeapSize,
        median: samples.sort((a, b) => a - b)[17],
        p95: samples[33]
      };
    });
    console.log(metrics);
    for (let w of [320, 375, 430, 768, 900, 1024, 1280]) {
      await page.setViewportSize({
        width: w,
        height: 812
      });
      assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth), 'overflow ' + w);
    }
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
