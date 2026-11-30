const {chromium} = require('playwright');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

async function launchDemoBrowser({headless=false, viewport=null, blankStart=false} = {}) {
  const profile = headless ? await fs.mkdtemp(path.join(os.tmpdir(), 'video-demo-')) : path.resolve(__dirname,'../chrome-profile');
  try {
    await fs.mkdir(path.join(profile,'Default'), {recursive:true});
    await fs.writeFile(path.join(profile,'Default','Preferences'), JSON.stringify({
      translate: {enabled: false},
      intl: {accept_languages: 'th,en-US,en'}
    }), {flag:'wx'}).catch(error=>{if(error.code!=='EEXIST') throw error;});
    const context = await chromium.launchPersistentContext(profile, {
      channel:'chrome', headless, viewport, colorScheme:'light', locale:'th-TH', chromiumSandbox:true,
      args:['--disable-features=WebContentsForceDark,Translate','--disable-translate',...(!headless?['--start-maximized']:[]),...(blankStart?['--new-window','about:blank']:[])]
    });
    return {context, close: async () => {
      try { await context.close(); } finally { if(headless) await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200}); }
    }};
  } catch (error) {
    if(headless) await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200});
    throw error;
  }
}
module.exports = {launchDemoBrowser};
