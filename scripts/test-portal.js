const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const express = require('express');
const { chromium } = require('playwright');

async function main() {
  const root = path.resolve(__dirname, '../portal');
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
      assert.equal(await page.locator('.header').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(0, 27, 183)');
      assert.equal(await page.locator('a[href="https://github.com/Noung/video-automation-studio/releases/tag/v1.0.0"]').count(), 2);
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
