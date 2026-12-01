const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {chromium}=require('playwright');
async function main(){
  const dir=await fs.mkdtemp(path.join(os.tmpdir(),'studio-ui-'));
  process.env.VIDEO_PROJECTS_DIR=dir;
  const server=require('../server').listen(0,'127.0.0.1');
  let browser;
  try{
    await new Promise(resolve=>server.once('listening',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    const r=await fetch(base+'/api/projects',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'UI Test',url:'https://example.com',steps:[{action:'wait',ms:1000}],elements:[]})});
    assert.equal(r.status,201);
    browser=await chromium.launch({channel:'chrome',headless:true});
    const desktop=await browser.newPage({viewport:{width:1440,height:1000}});
    await desktop.goto(base);
    await desktop.getByRole('button',{name:/UI Test/}).click();
    const hasBrand=await fs.access(path.join(__dirname,'../public/brand-local/oar-white.png')).then(()=>true,()=>false);
    if(hasBrand){
      const brand=await desktop.evaluate(async()=>{
        const fonts=await Promise.all([document.fonts.load('400 16px "PSU Stidti"','ภาษาไทย'),document.fonts.load('700 16px "PSU Stidti"','ภาษาไทย')]);
        const logo=document.querySelector('.brand-logo');
        await logo.decode();
        return {fonts:fonts.every(list=>list.length>0&&list.every(f=>f.status==='loaded')),logo:logo.naturalWidth>0&&!logo.hidden,header:getComputedStyle(document.querySelector('.app-header')).backgroundColor,family:getComputedStyle(document.body).fontFamily};
      });
      assert.equal(brand.fonts,true);assert.equal(brand.logo,true);assert.equal(brand.header,'rgb(0, 27, 183)');assert.match(brand.family,/PSU Stidti/);
      console.log('PASS: local OAR logo and PSU Stidti regular/bold webfonts loaded');
    }
    const palette=await desktop.evaluate(()=>{
      const header=getComputedStyle(document.querySelector('.app-header'));
      const button=getComputedStyle(document.querySelector('.action-dock .btn-primary'));
      return {header:header.backgroundColor,accent:getComputedStyle(document.querySelector('.header-meta')).color,page:getComputedStyle(document.body).backgroundColor,primary:button.backgroundColor,text:button.color};
    });
    assert.deepEqual(palette,{header:'rgb(0, 27, 183)',accent:'rgb(225, 231, 255)',page:'rgb(245, 241, 220)',primary:'rgb(0, 70, 255)',text:'rgb(255, 255, 255)'});
    console.log('PASS: PSU Summer Color computed palette');
    const desktopMetrics=await desktop.evaluate(()=>{
      const side=document.querySelector('.project-sidebar').getBoundingClientRect();
      const work=document.querySelector('.workspace-panel').getBoundingClientRect();
      return {noOverflow:document.documentElement.scrollWidth<=innerWidth+1,sideLeft:side.left,sideRight:side.right,workLeft:work.left,dock:!!document.querySelector('.action-dock')};
    });
    assert.equal(desktopMetrics.noOverflow,true);assert.ok(desktopMetrics.sideRight<desktopMetrics.workLeft);assert.equal(desktopMetrics.dock,true);
    const mobile=await browser.newPage({viewport:{width:390,height:844}});
    await mobile.goto(base);await mobile.getByRole('button',{name:/UI Test/}).click();
    const mobileMetrics=await mobile.evaluate(()=>{
      const side=document.querySelector('.project-sidebar').getBoundingClientRect();
      const work=document.querySelector('.workspace-panel').getBoundingClientRect();
      return {noOverflow:document.documentElement.scrollWidth<=innerWidth+1,sideTop:side.top,sideBottom:side.bottom,workTop:work.top,buttons:[...document.querySelectorAll('.action-dock-buttons .btn')].every(b=>b.getBoundingClientRect().height>=40)};
    });
    assert.equal(mobileMetrics.noOverflow,true);assert.ok(mobileMetrics.sideBottom<=mobileMetrics.workTop+1);assert.equal(mobileMetrics.buttons,true);
    // About uses the same tab and warns before leaving an unsaved draft.
    const subtitle=await desktop.locator('.brand-title p').innerText();
    const pageCount=desktop.context().pages().length;
    await desktop.locator('#name').fill('Unsaved UI draft');
    desktop.once('dialog',dialog=>dialog.dismiss());
    await desktop.getByRole('link',{name:/About/}).click();
    assert.equal(await desktop.locator('#name').inputValue(),'Unsaved UI draft');
    await desktop.locator('#name').fill('UI Test');
    await desktop.getByRole('link',{name:/About/}).click();
    await desktop.waitForURL('**/about.html');
    assert.equal(desktop.context().pages().length,pageCount);
    assert.equal(await desktop.locator('.brand-title p').innerText(),subtitle);
    assert.equal(await desktop.getByRole('heading',{name:'เกี่ยวกับโครงการ'}).isVisible(),true);
    assert.equal(await desktop.locator('footer').innerText(),'สำนักวิทยบริการ มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตปัตตานี\n© 2569 สงวนลิขสิทธิ์ทุกประการ');
    await desktop.setViewportSize({width:390,height:844});
    assert.equal(await desktop.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    await desktop.getByRole('link',{name:'เปิด Studio'}).click();
    await desktop.waitForURL(base+'/');
    await desktop.locator('#name').waitFor();
    assert.equal(await desktop.locator('footer').innerText(),'สำนักวิทยบริการ มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตปัตตานี\n© 2569 สงวนลิขสิทธิ์ทุกประการ');
    // Simulate run states without opening Chrome or recording.
    const notices=await browser.newPage({viewport:{width:1440,height:1000}});
    let run={status:'stopped',step:5,total:5,error:null};
    await notices.route('**/api/run',route=>route.fulfill({json:run}));
    await notices.clock.install();
    await notices.goto(base);
    await notices.locator('.run-notice').waitFor();
    await notices.getByRole('button',{name:'ปิดสถานะการสาธิต'}).click();
    await notices.clock.runFor(2000);
    assert.equal(await notices.locator('.run-notice').count(),0);
    run={status:'running',step:1,total:5,error:null};
    await notices.clock.runFor(1100);
    await notices.locator('.run-notice').waitFor();
    await notices.clock.runFor(9000);
    assert.equal(await notices.locator('.run-notice').getByRole('button',{name:'Stop / Close'}).isVisible(),true);
    run={status:'stopped',step:5,total:5,error:null};
    await notices.clock.runFor(1100);
    await notices.locator('.run-notice').getByRole('button',{name:'ปิดสถานะการสาธิต'}).waitFor();
    await notices.clock.runFor(9000);
    assert.equal(await notices.locator('.run-notice').count(),0);
    run={status:'failed',step:2,total:5,error:'Test error'};
    await notices.clock.runFor(1100);
    await notices.locator('.run-notice').waitFor();
    await notices.clock.runFor(9000);
    assert.equal(await notices.locator('.run-notice').isVisible(),true);
    await notices.getByRole('button',{name:'ปิดสถานะการสาธิต'}).click();
    await notices.getByRole('button',{name:/UI Test/}).click();
    await notices.getByRole('button',{name:'บันทึกโปรเจกต์',exact:true}).click();
    await notices.getByRole('button',{name:'ปิดข้อความแจ้งเตือน'}).waitFor();
    await notices.getByRole('button',{name:'ปิดข้อความแจ้งเตือน'}).click();
    assert.equal(await notices.getByRole('button',{name:'ปิดข้อความแจ้งเตือน'}).count(),0);
    await notices.getByRole('button',{name:'บันทึกโปรเจกต์',exact:true}).click();
    await notices.getByRole('button',{name:'ปิดข้อความแจ้งเตือน'}).waitFor();
    await notices.clock.runFor(9000);
    assert.equal(await notices.getByRole('button',{name:'ปิดข้อความแจ้งเตือน'}).count(),0);
    console.log('PASS: About, footer, dismissible and timed notices, persistent active controls and errors');
    const fallback=await browser.newPage({viewport:{width:390,height:844}});
    await fallback.route('**/brand-local/**',route=>route.abort());
    await fallback.goto(base);
    await fallback.locator('.brand-fallback').waitFor({state:'visible'});
    assert.equal(await fallback.locator('.brand-logo').isVisible(),false);
    assert.equal(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true);
    console.log('PASS: missing brand assets degrade gracefully');
    console.log('PASS: desktop two-column layout, mobile stacked layout, no horizontal overflow and release action targets');
  }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));await fs.rm(dir,{recursive:true,force:true});}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
