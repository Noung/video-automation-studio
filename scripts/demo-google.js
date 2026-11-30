const { launchDemoBrowser } = require('../helpers/demo-browser');

// Run with: npm run demo
// Google Chrome must already be installed on this computer.
const SETTINGS = {
  url: 'https://www.google.com',
  query: 'สำนักวิทยบริการ มหาวิทยาลัยสงขลานครินทร์ วิทยาเขตปัตตานี',
  typingDelayMs: 120,
  pauseBeforeTypingMs: 2000,
  pauseBeforeSearchMs: 3000,
  pauseAfterSearchMs: 5000,
};

async function main() {
  const browser = await launchDemoBrowser();
  const page = browser.context.pages()[0] || await browser.context.newPage();

  try {
    console.log('Opening Google...');
    await page.goto(SETTINGS.url, { waitUntil: 'domcontentloaded' });

    const searchBox = page.locator('textarea[name="q"], input[name="q"]').first();
    await searchBox.waitFor({ state: 'visible', timeout: 15000 });
    await searchBox.click();
    await page.waitForTimeout(SETTINGS.pauseBeforeTypingMs);

    // insertText supports Thai input without depending on keyboard layout.
    // Type a single Unicode grapheme cluster at a time to avoid visually
    // splitting Thai vowels or tone marks across frames.
    await searchBox.fill('');
    const segments = typeof Intl.Segmenter === 'function'
      ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(SETTINGS.query)]
          .map((part) => part.segment)
      : Array.from(SETTINGS.query);

    console.log(`Typing ${segments.length} text segments...`);
    for (const segment of segments) {
      await page.keyboard.insertText(segment);
      await page.waitForTimeout(SETTINGS.typingDelayMs);
    }

    await page.waitForTimeout(SETTINGS.pauseBeforeSearchMs);
    await searchBox.press('Enter');
    await page.waitForTimeout(SETTINGS.pauseAfterSearchMs);

    console.log('Demo complete. Press Enter in this terminal to close Chrome.');
    await new Promise((resolve) => {
      if (!process.stdin.isTTY) {
        resolve();
        return;
      }
      process.stdin.resume();
      process.stdin.once('data', resolve);
    });
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error('Demo failed:', error.message);
  process.exitCode = 1;
});
