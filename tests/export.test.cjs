const {
    chromium
  } = require('playwright'),
  fs = require('fs'),
  assert = require('node:assert/strict');
(async () => {
  let b = await chromium.launch({
    channel: 'chrome'
  });
  try {
    let p = await b.newPage({
      reducedMotion: 'reduce'
    });
    p.setDefaultTimeout(5000);
    await p.goto(require('url').pathToFileURL(process.cwd() + '/dist/index.html').href);
    await p.click('#canvasBtn');
    await p.fill('#cw', '1334');
    await p.fill('#ratioInput', '2:1');
    await p.click('#apply');
    assert.equal(await p.inputValue('#H'), '667');
    await p.selectOption('#cat', 'Composition');
    await p.click('[data-name=Cross]');
    await p.fill('[data-k=color][type=text]', 'rgb(255,0,0)');
    await p.fill('[data-k=weight][type=number]', '6');
    await p.fill('[data-k=opacity][type=number]', '50');
    await p.locator('summary').filter({
      hasText: 'Safe area'
    }).click();
    for (let k of ['safe', 'crop', 'shade']) await p.check('[data-k=' + k + ']');
    await p.uncheck('[data-k=showSafe]');
    await p.fill('[data-k=safePixelsW]', '400');
    await p.fill('[data-k=safePixelsH]', '200');
    await p.keyboard.press('Tab');
    await p.click('#view');
    await p.click('#black');
    await p.setInputFiles('#photo', {
      name: 'art.svg.png',
      mimeType: 'image/png',
      buffer: Buffer.from(await p.evaluate(() => {
        let c = document.createElement('canvas');
        let g = c.getContext('2d');
        g.fillRect(0, 0, 300, 150);
        return c.toDataURL().split(',')[1];
      }), 'base64')
    });
    await p.click('#exportBtn');
    let wait = p.waitForEvent('download');
    await p.click('#go');
    let path = await (await wait).path(),
      url = 'data:image/png;base64,' + fs.readFileSync(path, 'base64');
    let result = await p.evaluate(async u => {
      let i = new Image();
      i.src = u;
      await i.decode();
      let c = document.createElement('canvas');
      c.width = i.width;
      c.height = i.height;
      let g = c.getContext('2d');
      g.drawImage(i, 0, 0);
      return [i.width, i.height, ...[[667, 200], [667, 290], [200, 333], [668, 334], [0, 0], [600, 300], [467, 333], [466, 333]].map(([x, y]) => [...g.getImageData(x, y, 1, 1).data])];
    }, url);
    console.log(result);
    assert.deepEqual(result.slice(0, 2), [1334, 667]);
    for (let i of [2, 4, 6, 7, 9]) assert.equal(result[i][3], 0);
    for (let i of [3, 5, 8]) {
      assert.deepEqual(result[i].slice(0, 3), [255, 0, 0]);
      assert(Math.abs(result[i][3] - 128) <= 1);
    }
  } finally {
    await b.close();
  }
})().catch(e => {
  console.error(e);
  process.exitCode = 1;
});
