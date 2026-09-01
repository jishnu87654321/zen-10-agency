import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const DIRS = [
  'public/work/bk-overseas',
  'public/work/melius',
  'public/work/kadai'
];

async function processImages() {
  for (const dirRel of DIRS) {
    const dir = path.resolve(dirRel);
    console.log(`\nProcessing WebP conversion for ${dir}...`);
    const files = fs.readdirSync(dir);

    for (const file of files) {
      if (!file.endsWith('.png')) continue;

      const baseName = path.basename(file, '.png');
      const inputPath = path.join(dir, file);
      const outputPath = path.join(dir, `${baseName}.webp`);

      const metadata = await sharp(inputPath).metadata();
      let pipeline = sharp(inputPath);

      if (metadata.height && metadata.height > 12000) {
        pipeline = pipeline.resize({ height: 12000, fit: 'inside' });
      }

      let quality = 80;
      let buffer = await pipeline.webp({ quality, effort: 6 }).toBuffer();

      while (buffer.length > 250 * 1024 && quality > 20) {
        quality -= 10;
        let p = sharp(inputPath);
        if (metadata.height && metadata.height > 8000) {
          p = p.resize({ height: 6000, fit: 'inside' });
        }
        buffer = await p.webp({ quality, effort: 6 }).toBuffer();
      }

      fs.writeFileSync(outputPath, buffer);
      const stats = fs.statSync(outputPath);
      console.log(`  ✓ Converted ${file} -> ${baseName}.webp (${Math.round(stats.size / 1024)} KB, quality ${quality})`);

      fs.unlinkSync(inputPath);
    }
  }

  // Optimize any existing large WebP files in public/work/
  for (const dirRel of DIRS) {
    const dir = path.resolve(dirRel);
    const files = fs.readdirSync(dir);
    for (const file of files) {
      if (!file.endsWith('.webp')) continue;
      const filePath = path.join(dir, file);
      const stats = fs.statSync(filePath);
      if (stats.size > 250 * 1024) {
        console.log(`Optimizing ${file} in ${dirRel} (${Math.round(stats.size / 1024)} KB)...`);
        const inputBuffer = fs.readFileSync(filePath);
        const meta = await sharp(inputBuffer).metadata();
        let p = sharp(inputBuffer);
        if (meta.height && meta.height > 6000) {
          p = p.resize({ height: 5000, fit: 'inside' });
        }
        const buf = await p.webp({ quality: 55, effort: 6 }).toBuffer();
        fs.writeFileSync(filePath, buf);
        console.log(`  ✓ Optimized to ${Math.round(fs.statSync(filePath).size / 1024)} KB`);
      }
    }
  }
}

processImages().catch(err => {
  console.error('Error during image conversion:', err);
  process.exit(1);
});
