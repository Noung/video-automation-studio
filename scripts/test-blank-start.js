const assert=require('node:assert/strict');
const {launchDemoBrowser}=require('../helpers/demo-browser');
async function main(){
  const browser=await launchDemoBrowser({headless:true,blankStart:true,viewport:{width:1280,height:720}});
  try{
    assert.equal(browser.context.pages().length,1);
    assert.equal(browser.context.pages()[0].url(),'about:blank');
    console.log('PASS: persistent Chrome launch with blankStart and one blank tab');
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
