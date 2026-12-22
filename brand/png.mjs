// Renders the PNG versions of the Racked logo from the SVGs that make.py writes.
// Run from the site folder: node brand/png.mjs  (uses sharp, installed in video/)
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const sharp = createRequire(join(here, '../video/package.json'))('sharp')
const site = join(here, '..')
const svg = (name) => readFileSync(join(here, name))

const INK = '#16181d'

async function png(name, width, out, height) {
  await sharp(svg(name), { density: 600 }).resize(width, height ?? null, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile(out)
  console.log('wrote', out.replace(site + '/', ''))
}

// The logo in the brand folder, for anyone who needs a picture rather than an SVG.
await png('racked-icon.svg', 1024, join(here, 'racked-icon-1024.png'))
await png('racked-logo.svg', 1600, join(here, 'racked-logo-1600.png'))
await png('racked-logo-white.svg', 1600, join(here, 'racked-logo-white-1600.png'))

// Profile picture: Instagram and Facebook crop it to a circle.
await png('racked-icon-square.svg', 1080, join(here, 'racked-profile-1080.png'))

// Facebook cover (shown at 820 x 312 on computers; phones crop the sides, so the logo stays central).
{
  const W = 1640
  const H = 624
  const logo = await sharp(svg('racked-logo-white.svg'), { density: 600 }).resize(760).png().toBuffer()
  const meta = await sharp(logo).metadata()
  const tagline = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="80"><text x="${W / 2}" y="52" text-anchor="middle" font-family="Archivo, Helvetica, Arial, sans-serif" font-size="40" font-weight="500" fill="#c9ccd3">Online gym management software</text></svg>`
  await sharp({ create: { width: W, height: H, channels: 4, background: INK } })
    .composite([
      { input: logo, left: Math.round((W - meta.width) / 2), top: Math.round(H / 2 - meta.height / 2 - 40) },
      { input: Buffer.from(tagline), left: 0, top: Math.round(H / 2 + meta.height / 2 - 10) }
    ])
    .png()
    .toFile(join(here, 'racked-facebook-cover.png'))
  console.log('wrote brand/racked-facebook-cover.png')
}

// The website's icons.
writeFileSync(join(site, 'assets/img/favicon.svg'), svg('racked-icon.svg'))
console.log('wrote assets/img/favicon.svg')
await png('racked-icon.svg', 32, join(site, 'assets/img/favicon-32.png'))
// Apple adds its own rounded corners, so the touch icon is the full-bleed square.
await png('racked-icon-square.svg', 180, join(site, 'assets/img/apple-touch-icon.png'))
