// Turns the app screenshots in public/screens into small WebP images for the
// page, in two widths for srcset (desktop and phone), plus close-up crops for
// the feature cards. (The favicons come from brand/png.mjs.)
//
//   npm run images
import { mkdir, readdir } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const src = resolve(here, '../public/screens')
const out = resolve(here, '../../assets/img')
await mkdir(out, { recursive: true })

for (const file of (await readdir(src)).filter((f) => f.endsWith('.png'))) {
  const name = basename(file, '.png')
  const image = sharp(join(src, file))
  const { width } = await image.metadata()
  // Phone and tablet screenshots are narrower; keep their proportions.
  const sizes = name.startsWith('phone') ? [600, 390] : name.startsWith('door') ? [1180, 640] : [1600, 800]
  for (const w of sizes) {
    await sharp(join(src, file))
      .resize({ width: Math.min(w, width ?? w) })
      .webp({ quality: 80, effort: 6 })
      .toFile(join(out, `${name}-${w}.webp`))
  }
  console.log(`${name}: ${sizes.map((w) => `${name}-${w}.webp`).join(', ')}`)
}

// Feature cards: the main panel from its tabs down, without the menu or the
// page title (the card has its own), close enough to read.
// The crop is in the 2880 x 1800 screenshots' pixels.
// top is where each page's tabs (or, on the dashboard, its figures) begin.
const FEATURE_TOP = { 'personal-training': 318, calendar: 318, store: 318, members: 318, payments: 296, dashboard: 300 }
for (const [name, top] of Object.entries(FEATURE_TOP)) {
  const crop = sharp(join(src, `${name}.png`)).extract({ left: 466, top, width: 1376, height: 860 })
  for (const w of [1200, 680]) await crop.clone().resize(w).webp({ quality: 82 }).toFile(join(out, `feature-${name}-${w}.webp`))
  console.log(`feature-${name}: 1200, 680`)
}
