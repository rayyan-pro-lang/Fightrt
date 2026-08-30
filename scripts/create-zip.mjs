import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';

const zip = new JSZip();

function addDirToZip(dirPath, zipFolder, excludePaths = ['node_modules', '.git', 'friends-fighter.zip']) {
  const items = fs.readdirSync(dirPath);
  for (const item of items) {
    if (excludePaths.includes(item)) continue;
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      const subFolder = zipFolder.folder(item);
      addDirToZip(fullPath, subFolder, excludePaths);
    } else {
      const content = fs.readFileSync(fullPath);
      zipFolder.file(item, content);
    }
  }
}

async function makeZip() {
  console.log('Packaging project into friends-fighter.zip...');
  addDirToZip('.', zip);

  const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  fs.writeFileSync('friends-fighter.zip', buffer);
  console.log(`friends-fighter.zip generated successfully (${(buffer.length / 1024 / 1024).toFixed(2)} MB)`);
}

makeZip().catch(console.error);
