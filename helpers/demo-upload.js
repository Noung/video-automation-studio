const fs = require('node:fs/promises');
const path = require('node:path');

const assetsRoot = path.resolve(__dirname, '../projects/demo-assets');

function validDemoFile(value) {
  return typeof value === 'string' && value.length <= 500 &&
    value.split('/').every(part => part && part !== '.' && part !== '..' &&
      !/[\\:*?"<>|\u0000-\u001f]/u.test(part) && part.trim() === part && !part.endsWith('.'));
}

async function resolveDemoFile(value) {
  if (!validDemoFile(value)) throw Error('ระบุพาธไฟล์ภายใน projects/demo-assets');
  const root = await fs.realpath(assetsRoot);
  const file = await fs.realpath(path.resolve(root, value));
  const relative = path.relative(root, file);
  if (!relative || relative === '..' || relative.startsWith('..' + path.sep) ||
      path.isAbsolute(relative) || !(await fs.stat(file)).isFile()) {
    throw Error('ไฟล์แนบต้องอยู่ภายใน projects/demo-assets');
  }
  return file;
}

function checkUploadPage(actual, expected) {
  const page = new URL(actual);
  const project = new URL(expected);
  const samePage = project.protocol === 'file:' ? page.href === project.href : page.origin === project.origin;
  if (!samePage) throw Error('หน้าอัปโหลดไม่ตรงกับเว็บไซต์ของโปรเจกต์');
}

async function uploadDemoFile({page, demo, locator, projectUrl, value, signal}) {
  const file = await resolveDemoFile(value);
  checkUploadPage(page.url(), projectUrl);
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser', {timeout: 10000}),
    demo.click(locator),
  ]);
  if (signal?.aborted) throw Error('Stopped');
  checkUploadPage(page.url(), projectUrl);
  if (await chooser.element().ownerFrame() !== page.mainFrame()) {
    throw Error('ปุ่มแนบไฟล์ต้องอยู่ในหน้าหลักของโปรเจกต์');
  }
  await chooser.setFiles(file);
}

module.exports = {validDemoFile, resolveDemoFile, uploadDemoFile};
