import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { stageEnglish, verifyPairs, pairSections } from './editions.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
function buildEdition(directory, lang) {
  const result = spawnSync(process.execPath, ['tools/build-edition.mjs'], {
    cwd: directory, stdio: 'inherit',
    env: {...process.env, BOOK_LANG: lang, BOOK_CANONICAL: lang === 'en' ? root : ''}
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error('Build failed (' + lang + ')');
}
verifyPairs(root);
const scratch = fs.mkdtempSync(path.join(root, '.book-stage-'));
try {
  buildEdition(root, 'zh');
  stageEnglish(root, scratch);
  buildEdition(scratch, 'en');
  fs.renameSync(path.join(scratch, 'dist'), 'dist/en');
  pairSections('dist');
  if (process.argv.includes('--computer')) {
    fs.renameSync('dist', path.join(scratch,'computer'));
    fs.mkdirSync('dist');
    fs.renameSync(path.join(scratch,'computer'), 'dist/computer');
  }
} finally {
  fs.rmSync(scratch, {recursive: true, force: true, maxRetries: 3});
}
console.log('Built both editions: index.html and en/index.html.');
