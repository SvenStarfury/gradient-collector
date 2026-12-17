# Gradient collector

A small browser tool for collecting color gradients from screenshots.

Open a folder of images, then drag a line across a blend or Shift-click colors in order. The colors land on a Blender-style color ramp with draggable stops, several interpolation modes (linear, ease, cardinal, B-spline, constant), OKLab / sRGB / linear RGB blending and an HSV wheel picker. Name and tag gradients into a searchable collection, and copy them out as CSS, hex codes, JSON or a Blender Python snippet that builds a Color Ramp node.

Everything runs in the browser. Images never leave your machine, and saved gradients live in the browser's `localStorage`.

## Color categories

Every gradient is sorted into color buckets automatically: Warm, Cool, Warm + cool, Monochrome, Vibrant, Pastel and Dark. The sorting reads the gradient's colors in OKLCH (lightness, chroma and hue), so it updates as you edit a ramp. Filter the collection by bucket with the chips above the tags. In the editor, click a category to set it by hand; that choice is saved with the gradient, and Reset to auto hands it back to the colors. The rules live in `categories.js` if you want to tune the thresholds.

## Files

- `index.html`: the page
- `styles.css`: all styles
- `app.js`: all logic (plain JavaScript, no dependencies)
- `categories.js`: the automatic color categories

There is no build step.

## Run it locally

Any static file server works. From the repo folder:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly also mostly works, but a local server avoids browser file restrictions.)

## Deploy on Cloudflare Pages

Connect this repo in Cloudflare Pages with:

- Framework preset: None
- Build command: leave empty
- Build output directory: `/`

Every push to `main` then redeploys the site.

## Credits

The preset palettes are from Mindful Palettes by Alex Cristache.
