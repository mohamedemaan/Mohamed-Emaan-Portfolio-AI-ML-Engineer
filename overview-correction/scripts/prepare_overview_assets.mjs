/**
 * Offline WebP exporter for static hosting if CLI tooling (Node + Sharp) is run locally.
 * Runtime components already work directly via Vite asset imports + Canvas2D SDF extraction.
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const SRC_DIR = path.join(
  ROOT,
  'assets-work/portfolio reference images and videos/portfolio reference images & video'
);
const OUT_DIR = path.join(ROOT, 'public/media/overview');
const OUT_LOGOS = path.join(OUT_DIR, 'logos');

async function main() {
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.error('Install sharp (`npm i -D sharp`) before running this optional export script.');
    process.exit(1);
  }

  await fs.mkdir(OUT_LOGOS, { recursive: true });

  await sharp(path.join(SRC_DIR, 'AI_ML Engineer in a Futuristic Grid.png'))
    .webp({ quality: 92 })
    .toFile(path.join(OUT_DIR, 'background.webp'));

  await sharp(path.join(SRC_DIR, '1000467017-ezremove.png'))
    .webp({ quality: 90 })
    .toFile(path.join(OUT_DIR, 'poster.webp'));

  console.log('Exported background.webp and poster.webp to public/media/overview/');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
