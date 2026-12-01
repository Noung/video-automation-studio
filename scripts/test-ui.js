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
    assert.deepEqual(palette,{header:'rgb(0, 27, 183)',accent:'rgb(255, 128, 64)',page:'rgb(245, 241, 220)',primary:'rgb(0, 70, 255)',text:'rgb(255, 255, 255)'});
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
