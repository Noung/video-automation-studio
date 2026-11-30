const {launchDemoBrowser} = require('../helpers/demo-browser');
async function main() {
  const browser = await launchDemoBrowser();
  try {
    const page = browser.context.pages()[0] || await browser.context.newPage();
    await page.goto('chrome://settings/appearance');
    console.log('Choose Light in Chrome Appearance, then press Enter here to save and close.');
    await new Promise(resolve=>{process.stdin.resume();process.stdin.once('data',resolve);});
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
