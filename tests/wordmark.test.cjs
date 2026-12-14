const {
    chromium
  } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('fs');
(async () => {
  let b = await chromium.launch({
    channel: 'chrome'
  });
  try {
    let p = await b.newPage({
        viewport: {
          width: 1480,
          height: 960
        },
        reducedMotion: 'reduce'
      }),
      errors = [];
    p.on('pageerror', e => {
      errors.push(e.message);
      console.log(e.message);
    });
    p.setDefaultTimeout(3500);
    await p.goto(require('url').pathToFileURL(process.cwd() + '/dist/index.html').href);
    await p.click('[data-name="Swiss modules"]');
    await p.waitForTimeout(180);
    let segments = () => p.evaluate(() => document.querySelector('#drawing path:last-child').getAttribute('d').split('M').length - 1);
    assert.equal(await segments(), 8);
    await p.screenshot({
      path: 'artifacts/Swiss.png'
    });
    await p.check('[data-k=baselines]');
    await p.waitForTimeout(100);
    assert((await segments()) > 8);
    await p.click('#openBrand');
    await p.fill('#W', '1800');
    await p.fill('#H', '780');
    await p.waitForTimeout(200);
    await p.screenshot({
      path: 'artifacts/Wordmark.png'
    });
    let data = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420"><path fill="#283651" d="M60 360 210 60 360 360 280 360 210 220 140 360Z"/></svg>');
    await p.setInputFiles('#logoFile', {
      name: 'test.svg',
      mimeType: 'image/svg+xml',
      buffer: data
    });
    await p.waitForSelector('#drawing image');
    console.log(await p.innerText('#logoInfo'));
    assert((await p.innerText('#logoInfo')).includes('300 × 300'));
    await p.fill('#word', 'Aurora');
    await p.fill('[aria-label="Logo px"][type=number]', '360');
    await p.fill('[aria-label="Gap px"][type=number]', '60');
    await p.fill('[aria-label="Text px"][type=number]', '146');
    await p.waitForTimeout(200);
    console.log(await p.innerText('#specs'));
    assert((await p.innerText('#specs')).includes('Gap 60 px'));
    assert((await p.innerText('#specs')).includes('360 × 360'));
    await p.screenshot({
      path: 'artifacts/Placement.png'
    });
    for (let fmt of ['SVG', 'JSON']) {
      await p.click('#exportBtn');
      await p.selectOption('#format', fmt);
      let dl = p.waitForEvent('download');
      await p.click('#go');
      let file = await (await dl).path(),
        s = fs.readFileSync(file, 'utf8');
      if (fmt === 'SVG') {
        assert(!/Aurora|<text|<image|base64/.test(s));
        assert(s.includes('h300') || s.includes('v146'));
      } else {
        await p.click('#save');
        await p.setInputFiles('#json', file);
        await p.waitForSelector('#modal', {
          state: 'hidden'
        });
        assert.equal(await p.inputValue('#word'), 'Aurora');
      }
    }
    await p.click('#autoSize');
    await p.fill('#W', '600');
    await p.fill('#H', '1200');
    await p.waitForTimeout(100);
    console.log(await p.innerText('#advice'));
    assert((await p.innerText('#advice')).includes('Stacked'));
    await p.click('[data-name="Icon right"]');
    assert.equal(await p.inputValue('#word'), 'Aurora');
    await p.setViewportSize({
      width: 360,
      height: 780
    });
    await p.waitForTimeout(120);
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
