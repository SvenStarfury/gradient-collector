# Gradient collector

A small browser tool for collecting color gradients from screenshots.

Open a folder of images, then drag a line across a blend or Shift-click colors in order. The colors land on a Blender-style color ramp with draggable stops, several interpolation modes (linear, ease, cardinal, B-spline, constant), OKLab / sRGB / linear RGB blending and an HSV wheel picker. Name and tag gradients into a searchable collection, and copy them out as CSS, hex codes, JSON or a Blender Python snippet that builds a Color Ramp node.

Rate any gradient, presets included, from one to five stars, and sort the collection by stars. Press **Rank** to see your own gradients plus every starred preset as one list, then drag them (or use the arrow keys on the handle) into order from favorite to least favorite. The collection can also be sorted by that ranking.

Everything runs in the browser. Images never leave your machine, and saved gradients, ratings and your ranking live in the browser's `localStorage`.

## Files

- `index.html`: the page
- `styles.css`: all styles
- `app.js`: all logic (plain JavaScript, no dependencies)
- `wrangler.jsonc`: Cloudflare deploy config

There is no build step.

## Run it locally

Any static file server works. From the repo folder:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly also mostly works, but a local server avoids browser file restrictions.)

## Deploy on Cloudflare

The site deploys as a Cloudflare Worker that serves this folder as static assets. `wrangler.jsonc` holds the config and `.assetsignore` lists files that are not uploaded. In Cloudflare's Workers Builds settings for this repo:

- Build command: leave empty
- Deploy command: `npx wrangler deploy`

Every push to `main` then redeploys the site, and each pull request gets a preview build.

## Credits

The preset palettes are from Mindful Palettes by Alex Cristache.
