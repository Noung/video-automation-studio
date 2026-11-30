const pause = (page, ms = 1000) => page.waitForTimeout(ms);

async function createDemo(page, options = {}) {
  const settings = { typingDelay: 120, moveDuration: 750, beforeClick: 450, afterClick: 750, ...options };
  let x = 30, y = 30;
  function installCursor() {
    if (!document.documentElement) {
      document.addEventListener('DOMContentLoaded', installCursor, {once:true});
      return;
    }
    if (document.getElementById('demo-cursor')) return;
    const cursor = document.createElement('div');
    cursor.id = 'demo-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.style.cssText = 'position:fixed;left:0;top:0;width:34px;height:38px;pointer-events:none;z-index:2147483647;filter:drop-shadow(1px 2px 2px #0008);transform:translate(30px,30px)';
    cursor.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="38" viewBox="0 0 34 38"><path d="M2 2 L2 30 L10 23 L17 35 L23 32 L16 20 L29 20 Z" fill="white" stroke="#111827" stroke-width="2.5" stroke-linejoin="round"/></svg>';
    document.documentElement.append(cursor);
  }
  await page.addInitScript(installCursor);
  await page.evaluate(installCursor);
  async function moveTo(tx, ty) {
    await page.evaluate(installCursor);
    const sx = x, sy = y;
    const steps = Math.max(1, Math.round(settings.moveDuration / 16));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, ease = t * t * (3 - 2 * t);
      x = sx + (tx - sx) * ease;
      y = sy + (ty - sy) * ease;
      await page.mouse.move(x, y);
      await page.evaluate(({x,y}) => {
        const c = document.getElementById('demo-cursor');
        if (!c) throw new Error('Demo cursor missing');
        c.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      }, {x,y});
      await pause(page, settings.moveDuration / steps);
    }
  }
  async function scrollTo(locator) {
    await locator.waitFor({state:'visible'});
    await locator.evaluate(el => el.scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'}));
    await pause(page, 800);
  }
  async function click(locator) {
    await scrollTo(locator);
    const b = await locator.boundingBox();
    if (!b) throw new Error('Target has no visible bounding box');
    await moveTo(b.x+b.width/2,b.y+b.height/2);
    await pause(page, settings.beforeClick);
    await locator.click({trial:true});
    await page.evaluate(({x,y}) => {
      const ring = document.createElement('div');
      ring.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483646;width:48px;height:48px;border:4px solid #2563eb;background:#2563eb22;border-radius:50%;left:'+x+'px;top:'+y+'px;transform:translate(-50%,-50%)';
      document.documentElement.append(ring);
      ring.animate([{opacity:1,transform:'translate(-50%,-50%) scale(.65)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.5)'}],{duration:750}).finished.then(()=>ring.remove());
    }, {x,y});
    await page.mouse.down();
    await pause(page, 100);
    await page.mouse.up();
    await pause(page, settings.afterClick);
  }
  async function type(locator, value) {
    await click(locator);
    await locator.fill('');
    for (const {segment} of new Intl.Segmenter('th',{granularity:'grapheme'}).segment(value)) {
      await page.keyboard.insertText(segment);
      await pause(page, settings.typingDelay);
    }
  }
  async function preparePage({safePoint, waitMs=2000} = {}) {
    await page.waitForLoadState('domcontentloaded');
    await page.bringToFront();
    await page.evaluate(installCursor);
    if (safePoint) {
      const safe = await page.evaluate(({x,y}) => {
        const el = document.elementFromPoint(x,y);
        return !!el && !el.closest('a,button,input,textarea,select,label,summary,[role],[onclick],[contenteditable]');
      }, safePoint);
      if (!safe) throw new Error('Choose a non-interactive preparation point');
      await page.mouse.click(safePoint.x,safePoint.y);
      await page.evaluate(()=>{if(document.activeElement instanceof HTMLElement) document.activeElement.blur();});
    }
    x=30; y=30;
    await page.mouse.move(x,y);
    await page.evaluate(()=>{document.getElementById('demo-cursor').style.transform='translate(30px,30px)';});
    await pause(page,waitMs);
  }
  return {moveTo, click, type, scrollTo, preparePage, pause: ms => pause(page,ms)};
}
module.exports = {createDemo};
