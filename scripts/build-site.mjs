import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';

const output = 'dist';
const publicExtensions = new Set(['.html', '.css', '.js', '.jpg', '.png', '.svg']);

async function copyAsset(source) {
  const destination = join(output, source);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
}

async function copyAssets(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const source = join(directory, entry.name);
    if (entry.isDirectory()) await copyAssets(source);
    if (entry.isFile() && publicExtensions.has(extname(entry.name))) await copyAsset(source);
  }
}

await rm(output, { recursive: true, force: true });
await copyAsset('index.html');
await copyAssets('shared');
await copyAssets('projects');
