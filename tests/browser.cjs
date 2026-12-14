const {
    chromium
  } = require('playwright'),
  assert = require('node:assert/strict'),
  {
    pathToFileURL
  } = require('node:url'),
  fs = require('fs');
(async () => {
  let b = await chromium.launch({
    channel: 'chrome'
  });
  try {
    let p = await b.newPage({
        viewport: {
          width: 1360,
          height: 860
        }
      }),
      errs = [];
    p.on('pageerror', e => {
      console.log(e);
      errs.push(e);
    });
    p.setDefaultTimeout(2500);
    let start = performance.now();
    await p.goto(pathToFileURL(process.cwd() + '/dist/index.html').href);
    await p.waitForSelector('#drawing path');
    console.log('Load ms', performance.now() - start);
    await p.screenshot({
      path: 'artifacts/screen.png'
    });
    await p.selectOption('#cat', 'All grids');
    let buttons = await p.locator('.card').all(),
      t = performance.now();
    for (let el of buttons) {
      let n = await el.getAttribute('data-name');
      await el.evaluate(b => b.click());
      assert.equal(await p.locator('#error').innerText(), '', n);
      assert.ok(await p.locator('#drawing path,#drawing g rect').count(), n);
    }
    console.log(buttons.length, 'grids selection ms', performance.now() - t);
    await p.click('[data-name=Modular]');
    await p.fill('#W', '1000');
    await p.fill('#H', '1000');
    await p.fill('[type=number][data-k=cols]', '8');
    await p.keyboard.press('Tab');
    await p.click('#undo');
    assert.equal(await p.inputValue('[type=number][data-k=cols]'), '6');
    await p.click('#redo');
    await p.click('#layers');
    await p.click('#add');
    await p.click('#del');
    for (let format of ['PNG', 'SVG', 'JSON']) {
      await p.click('#exportBtn');
      await p.selectOption('#format', format);
      let wait = p.waitForEvent('download');
      let st = performance.now();
      await p.click('#go');
      let d = await wait;
      let file = await d.path();
      console.log(format, performance.now() - st, fs.statSync(file).size);
      if (format === 'PNG') {
        let bytes = fs.readFileSync(file);
        let pixels = await p.evaluate(async url => {
          let i = new Image();
          i.src = url;
          await i.decode();
          let c = document.createElement('canvas');
          c.width = i.width;
          c.height = i.height;
          let g = c.getContext('2d');
          g.drawImage(i, 0, 0);
          return [c.width, c.height, ...[49, 50, 55].map(x => Array.from(g.getImageData(x, 60, 1, 1).data))];
        }, 'data:image/png;base64,' + bytes.toString('base64'));
        console.log(pixels);
        assert.deepEqual(pixels, [1000, 1000, [0, 0, 0, 0], [114, 69, 255, 255], [0, 0, 0, 0]]);
      }
      if (format === 'SVG') assert(!fs.readFileSync(file, 'utf8').includes('<image'));
      if (format === 'JSON') {
        await p.click('#save');
        await p.setInputFiles('#json', file);
        await p.waitForSelector('dialog', {
          state: 'hidden'
        });
      }
    }
    await p.setViewportSize({
      width: 390,
      height: 810
    });
    await p.emulateMedia({
      reducedMotion: 'reduce'
    });
    await p.evaluate(() => document.body.classList.add('edit'));
    await p.click('#edit');
    await p.screenshot({
      path: 'artifacts/mobile.png'
    });
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    assert.equal(errs.length, 0);
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
