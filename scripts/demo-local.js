const {launchDemoBrowser} = require('../helpers/demo-browser');
const {pathToFileURL} = require('node:url');
const path = require('node:path');
const {createDemo} = require('../helpers/demo-helper');

async function main() {
  const test = process.argv.includes('--test');
  const browser = await launchDemoBrowser({headless:test,viewport:test?{width:1280,height:720}:null});
  try {
    const page = browser.context.pages()[0] || await browser.context.newPage();
    const demo = await createDemo(page,test?{typingDelay:1,moveDuration:32}:{});
    await page.goto(pathToFileURL(path.join(__dirname,'../fixtures/demo-form.html')).href);
    await demo.preparePage({safePoint:{x:30,y:100},waitMs:test?50:2000});
    await page.locator('#demo-cursor').waitFor({state:'visible'});
    const initial = await page.locator('#demo-cursor').boundingBox();
    await demo.moveTo(180, 120);
    const moved = await page.locator('#demo-cursor').boundingBox();
    if (!initial || !moved || Math.abs(moved.x-180)>2 || Math.abs(moved.y-120)>2 || initial.x===moved.x) throw new Error('Cursor movement verification failed');
    console.log('PASS: cursor visible and position changed');
    await demo.pause(1000);
    await demo.type(page.locator('#name'),'ผู้ใช้งานทดสอบ');
    await demo.type(page.locator('#subject'),'ไม่สามารถเข้าใช้งานระบบได้');
    await demo.type(page.locator('#detail'),'ขอความช่วยเหลือในการตรวจสอบการเข้าใช้งานระบบสารสนเทศของหน่วยงาน');
    await demo.pause(1000);
    await demo.click(page.getByRole('button',{name:'บันทึกรายการ'}));
    await page.locator('#result').waitFor({state:'visible'});
    await demo.scrollTo(page.locator('#result'));
    console.log('PASS: local form submitted successfully');
    if (!test && process.stdin.isTTY) {
      console.log('Press Enter to close Chrome.');
      await new Promise(resolve=>{process.stdin.resume();process.stdin.once('data',resolve);});
    }
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
