import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function convertExtras() {
  const bkDir = path.resolve('public/work/bk-overseas');
  const meliusDir = path.resolve('public/work/melius');

  const convertList = [
    { in: path.join(bkDir, 'hero-bg.png'), out: path.join(bkDir, 'hero-bg.webp') },
    { in: path.join(bkDir, 'about.jpg'), out: path.join(bkDir, 'about.webp') },
    { in: path.join(bkDir, 'card-consult.png'), out: path.join(bkDir, 'card-consult.webp') },
    { in: path.join(bkDir, 'card-map.png'), out: path.join(bkDir, 'card-map.webp') },
    { in: path.join(meliusDir, 'hero_bg.png'), out: path.join(meliusDir, 'hero_bg.webp') },
  ];

  for (const item of convertList) {
    if (fs.existsSync(item.in)) {
      const buf = await sharp(item.in).webp({ quality: 75, effort: 6 }).toBuffer();
      fs.writeFileSync(item.out, buf);
      console.log(`✓ Converted ${path.basename(item.in)} -> ${path.basename(item.out)} (${Math.round(buf.length / 1024)} KB)`);
    }
  }
}

convertExtras();
