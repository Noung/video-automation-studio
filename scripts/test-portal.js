const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const express = require('express');
const { chromium } = require('playwright');

async function main() {
  const root = path.resolve(__dirname, '../portal');
  const hasLogo = await fs.access(path.join(root, 'assets/brand-local/oar-white.png')).then(() => true, () => false);
  const hasPhoto = await fs.access(path.join(root, 'assets/brand-local/hero-students.webp')).then(() => true, () => false);
  // Use a synthetic image for layout tests if the private, local asset is not installed.
  const placeholder = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600"><rect width="900" height="600" fill="#7894B0"/></svg>';
  const app = express();
  app.use('/vidauto-studio', express.static(root));
  const server = app.listen(0, '127.0.0.1');
  let browser;
  try {
    await new Promise(resolve => server.once('listening', resolve));
    const base = 'http://127.0.0.1:' + server.address().port + '/vidauto-studio/';
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    for (const viewport of [{width:1440,height:1000}, {width:390,height:844}, {width:320,height:700}]) {
      const page = await browser.newPage({ viewport });
      if (!hasLogo) await page.route('**/brand-local/oar-white.png', r => r.fulfill({contentType:'image/svg+xml',body:placeholder}));
      if (!hasPhoto) await page.route('**/brand-local/hero-students.webp', r => r.fulfill({contentType:'image/svg+xml',body:placeholder}));
      const failed = [], external = [];
      page.on('pageerror', e => failed.push(e.message));
      page.on('requestfailed', r => failed.push(r.url()));
      page.on('response', r => { if (r.status() >= 400) failed.push(r.url()); });
      page.on('request', r => { if (!r.url().startsWith(base)) external.push(r.url()); });
      assert.equal((await page.goto(base)).status(), 200);
      await page.locator('.diagram').evaluate(img => img.decode());
      assert.equal(await page.locator('.diagram').evaluate(img => img.naturalWidth), 900);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
      assert.equal(await page.locator('h1').count(), 1);
      await page.locator('.oar-logo').waitFor({state:'visible'});
      await page.locator('.hero-photo').waitFor({state:'visible'});
      assert.equal(await page.locator('.oar-fallback').isVisible(), false);
      assert.equal(await page.locator('.hero-photo').evaluate(el => getComputedStyle(el).objectFit), 'cover');
      assert.ok(await page.locator('.hero-photo').evaluate(el => Number(getComputedStyle(el).opacity) <= .30));
      assert.equal(await page.locator('nav a svg').count(), 4);
      assert.doesNotMatch(await page.locator('body').innerText(), /PSU\s+Edition/i);
      assert.equal(await page.locator('.header').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(0, 27, 183)');
      const releaseStyle = await page.locator('.download').evaluate(el => ({
        background: getComputedStyle(el).backgroundImage,
        color: getComputedStyle(el).color,
        note: getComputedStyle(el.querySelector('.small')).color,
        primary: getComputedStyle(el.querySelector('.primary')).backgroundColor,
        secondary: getComputedStyle(el.querySelector('.secondary')).color
      }));
      assert.match(releaseStyle.background, /radial-gradient.*linear-gradient/);
      assert.equal(releaseStyle.color, 'rgb(255, 255, 255)');
      assert.equal(releaseStyle.note, 'rgb(213, 223, 245)');
      assert.equal(releaseStyle.primary, 'rgb(255, 255, 255)');
      assert.equal(releaseStyle.secondary, 'rgb(255, 255, 255)');
      assert.equal(await page.locator('.download').evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
      assert.equal(await page.locator('a[href="https://github.com/Noung/video-automation-studio/releases/tag/v' + require('../package.json').version + '"]').count(), 2);
      assert.equal(await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].every(a => document.getElementById(a.hash.slice(1)))), true);
      await page.getByRole('navigation').getByRole('link', {name:'ติดตั้ง'}).click();
      assert.equal(new URL(page.url()).hash, '#install');
      assert.deepEqual(failed, []);
      assert.deepEqual(external, []);
      console.log('PASS: portal subdirectory, local assets, navigation and responsive layout at ' + viewport.width + 'px');
      await page.close();
    }
    const preview = await browser.newPage();
    await preview.goto(pathToFileURL(path.join(root, 'index.html')).href);
    await preview.locator('.diagram').evaluate(img => img.decode());
    assert.equal(await preview.locator('.header').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(0, 27, 183)');
    await preview.close();
    const fallback = await browser.newPage({viewport:{width:390,height:844}});
    await fallback.route('**/brand-local/**', r => r.abort());
    await fallback.goto(base);
    await fallback.locator('.oar-fallback').waitFor({state:'visible'});
    assert.equal(await fallback.locator('.oar-logo').isVisible(), false);
    assert.equal(await fallback.locator('.hero-photo').isVisible(), false);
    assert.equal(await fallback.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
    await fallback.close();
    assert.doesNotMatch(await fs.readFile(path.join(root,'assets/architecture.svg'),'utf8'), /PSU\s+Edition/i);
    console.log('PASS: brand logo, hero overlay, four nav icons, no edition label, optional asset fallback');
    console.log('Asset mode: logo=' + (hasLogo?'local':'synthetic') + ', photo=' + (hasPhoto?'local':'synthetic'));
    for (const name of ['README.md','README.th.md','DEPLOYMENT.th.md']) {
      assert.match(await fs.readFile(path.resolve(root,'..',name),'utf8'), /\]\(portal\/assets\/architecture\.svg\)/);
    }
    console.log('PASS: direct file preview and shared README architecture SVG');
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
