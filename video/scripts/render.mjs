// Renders the site's clips into ../assets/video, with a poster image for each.
//
//   npm run render                    every clip, MP4 (H.264) and WebM (VP9)
//   npm run render -- hero door       only these clips
//   npm run render -- --still owed 115 /tmp/owed.png   one frame, for checking
//
// Posters are the frame shown before a clip plays, and to visitors who
// prefer reduced motion. They are written as WebP next to the videos.
import { mkdir, rm } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { bundle } from '@remotion/bundler'
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer'
import sharp from 'sharp'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const out = resolve(root, '../assets/video')
const ogOut = resolve(root, '../assets/img/og.png')

// Which frame makes the best poster, how hard to compress, and the output scale.
// The desk clips are shown at most 1280 px wide; the slow push-in changes every
// pixel each frame, so they need firmer compression to stay near 1-2 MB.
const CLIPS = {
  hero: { poster: 0, crf: 27, vp9: 44, scale: 1280 / 1440 },
  owed: { poster: 140, crf: 27, vp9: 44, scale: 1280 / 1440 },
  door: { poster: 200, crf: 26, vp9: 40, scale: 1 },
  phone: { poster: 140, crf: 26, vp9: 40, scale: 1 },
  walkthrough: { poster: 40, crf: 28, vp9: 44, scale: 1280 / 1440 }
}

const args = process.argv.slice(2)
console.log('Bundling…')
const serveUrl = await bundle({ entryPoint: join(root, 'src/index.ts'), publicDir: join(root, 'public') })

if (args[0] === '--still') {
  const [, id, frame, file] = args
  const composition = await selectComposition({ serveUrl, id })
  await renderStill({ serveUrl, composition, output: resolve(file), frame: Number(frame) })
  console.log(`Wrote ${file}`)
  process.exit(0)
}

await mkdir(out, { recursive: true })
const ids = args.length ? args : [...Object.keys(CLIPS), 'og']

for (const id of ids) {
  if (id === 'og') {
    const composition = await selectComposition({ serveUrl, id: 'og' })
    await renderStill({ serveUrl, composition, output: ogOut })
    console.log('og: assets/img/og.png')
    continue
  }
  const clip = CLIPS[id]
  if (!clip) throw new Error(`Unknown clip ${id}. Choose from ${Object.keys(CLIPS).join(', ')}, og`)
  const composition = await selectComposition({ serveUrl, id })
  const mp4 = join(out, `${id}.mp4`)
  const webm = join(out, `${id}.webm`)
  await renderMedia({ serveUrl, composition, codec: 'h264', crf: clip.crf, scale: clip.scale, outputLocation: mp4, pixelFormat: 'yuv420p', muted: true, x264Preset: 'veryslow' })
  await renderMedia({ serveUrl, composition, codec: 'vp9', crf: clip.vp9, scale: clip.scale, outputLocation: webm, muted: true })
  const png = join(out, `${id}-poster.png`)
  await renderStill({ serveUrl, composition, output: png, frame: clip.poster, scale: clip.scale })
  await sharp(png).webp({ quality: 82 }).toFile(join(out, `${id}-poster.webp`))
  await rm(png)
  console.log(`${id}: ${id}.mp4, ${id}.webm, ${id}-poster.webp`)
}
