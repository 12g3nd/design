// Makes a small copy of every preview for the stage, cards, and drawer. Needs ffmpeg on the PATH.
// Run after adding a preview: npm run thumbs. Existing thumbnails are kept unless the preview is newer.
import { execFile } from 'node:child_process';
import { mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { ROOT, readCatalogue } from './catalogue.mjs';

const run = promisify(execFile);
const AT_ONCE = 4;
// Large enough to fill a 258 by 246 case or a 320 by 200 card at twice the pixel density, never enlarged.
const SCALE = "scale=w='trunc(iw*min(1,max(520/iw,400/ih)))':h='trunc(ih*min(1,max(520/iw,400/ih)))':flags=lanczos";

export const thumbPath = preview => `assets/previews/thumbs/${path.posix.basename(preview).replace(/\.[^.]+$/, '')}.webp`;
export async function hasThumb(root, preview) {
  try { return (await stat(path.join(root, 'public', thumbPath(preview)))).size > 0; } catch { return false; }
}

async function main() {
  const { resources } = await readCatalogue();
  const previews = [...new Set(resources.map(item => item.preview).filter(Boolean))];
  const folder = path.join(ROOT, 'public', 'assets', 'previews', 'thumbs');
  await mkdir(folder, { recursive: true });
  const queue = [];
  for (const preview of previews) {
    const from = path.join(ROOT, 'public', preview), to = path.join(ROOT, 'public', thumbPath(preview));
    const [source, made] = await Promise.all([stat(from), stat(to).catch(() => null)]);
    if (!made || made.mtimeMs < source.mtimeMs) queue.push([from, to]);
  }
  const total = queue.length;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      await run('ffmpeg', ['-v', 'error', '-y', '-i', job[0], '-frames:v', '1', '-vf', SCALE, '-c:v', 'libwebp', '-quality', '74', '-compression_level', '6', '-threads', '1', job[1]]);
    }
  }));
  const wanted = new Set(previews.map(preview => path.basename(thumbPath(preview))));
  for (const name of await readdir(folder)) if (!wanted.has(name)) await rm(path.join(folder, name));
  console.log(`Made ${total} thumbnails, ${previews.length} in total.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { await main(); } catch (error) { console.error(`Thumbnails failed: ${error.message}`); process.exitCode = 1; }
}
