const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {pickElement}=require('../helpers/element-picker');
async function main(){
  const url=pathToFileURL(path.join(__dirname,'../fixtures/demo-form.html')).href;
  const controller=new AbortController();
  let task;
  const timeout=setTimeout(()=>controller.abort(),20000);
  try{
    const result=await pickElement(url,{headless:true,signal:controller.signal,onReady:page=>{
      task=(async()=>{
        await page.keyboard.press('Alt+p');
        await page.locator('#name').fill('navigation mode');
        assert.equal(await page.locator('#name').inputValue(),'navigation mode');
        await page.keyboard.press('Alt+p');
        await page.locator('#name').click();
      })();
      task.catch(()=>{});
    }});
    assert.equal(result,'#name');
    console.log('PASS: real browser picker returns unique CSS selector');
  }finally{clearTimeout(timeout);}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
