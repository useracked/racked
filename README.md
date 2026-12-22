# Racked product website

The marketing site for Racked, served by GitHub Pages from `main`. It's a static page with no build step: `index.html`, `css/site.css`, `js/site.js` and `assets/`.

Everything is served from this repository, with no CDNs, font services or tracking. The only font is Archivo (`assets/fonts/`, SIL Open Font License). The script is small and has no dependencies.

Motion is kept light: sections fade up once, the "How it works" tabs move on by themselves while on screen, and clips play only while visible. With reduced motion, or Save-Data, nothing moves and the videos stay as posters.

## Before publishing

- **Contact:** set `data-whatsapp` (digits only, international form, e.g. `9477…`) and `data-email` on `<body>` in `index.html`. Until then, "Book a demo" scrolls to the contact section, which says details are coming.
- **Prices:** the plans in `index.html` (`#pricing`) are placeholders. Change the visible amount and its `data-monthly` / `data-yearly` values, and the `data-yearly` text on the "Billed" line.
- **Address:** the link-preview image and canonical URL assume `https://useracked.github.io/racked/`. With a custom domain, add a `CNAME` file and update both `<meta property="og:…">` lines and `<link rel="canonical">`.

## Look at it locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Screenshots and animations

Every picture comes from the Racked app running locally with a **made-up gym, "Demo Fitness"** (`npm run make-demo` in the app repo, imported into a local web gym). Never use a real gym's members.

`video/` is a [Remotion](https://www.remotion.dev) project that turns those screenshots into the clips:

| Clip | What it shows |
| --- | --- |
| `hero` | 15-second loop: a desk check-in, a WhatsApp reminder and payment, the dashboard |
| `owed` | Money owed: remind, take payment, the total falls |
| `door` | The door tablet: type a number, tap your name, welcome |
| `phone` | The instructors' phone page: sell a drink, stock goes down |
| `walkthrough` | The ~45-second captioned tour |
| `og` | The 1200 × 630 link-preview image |

```bash
cd video
npm install
npm run studio          # preview and tweak in the browser
npm run render          # every clip into ../assets/video (MP4 + WebM + poster), and og.png
npm run render -- door  # one clip
npm run images          # screenshots in public/screens → ../assets/img (WebP), and favicons
```

New screenshots go in `video/public/screens` as 2x PNGs (2880 × 1800 for desk screens). The overlay positions in `src/Desk.tsx` are in the 1440 × 900 scene, i.e. half the screenshot's pixels, so retake screenshots at the same size or adjust them.

Remotion is free for individuals and companies of up to three people; larger companies need a [company licence](https://www.remotion.dev/license).

## Logo

`brand/` holds the Racked logo (open `brand/index.html` to see every file). The files are generated: edit `brand/make.py` (the shapes and the name, set in Archivo and turned into outlines) and run it, then `true` for the PNGs, the profile picture, the Facebook cover and this site's favicons. `make.py` needs `pip install fonttools uharfbuzz brotli`. The video's `Logo` (`video/src/Walkthrough.tsx`) and the web app's `ProductMark` copy the same shapes.
