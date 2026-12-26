# Gradient collector

A catalog and builder for color gradients. Static site, plain ES modules, no build step. Everything is kept in the browser's local storage. Made for a desktop window: below 1240 px wide the whole app scales down.

## What it does

- **Catalog**: every gradient as a tall tile, grouped by lookalikes (the Match slider sets how close), hue, stars, tag or newest. Search by name, tag or hex. New gradients wait under New until you star, collect or archive them.
- **Collections**: ranked lists on the right. Drag tiles in, drag rows to reorder. Rows shrink so the whole list stays in view. It exports in the order it shows. **Sort** switches between your own order, hue and random. Hue goes by each gradient's strongest color, all grey ones last. Random shuffles so that similar gradients stay apart, and pressing it again shuffles anew. Each collection keeps its shuffle, and what you add later goes last in it. Both are only views: your order is never changed by them, and rows can't be moved while they are on. **Make it my order** turns the shuffle into your order. The bars above the list count the gradients at each part of the hue circle; click one to find them, or an empty one to put a basic gradient of that color in the collection, last in your order.
- **Color gaps** (`G`): which hues, lightnesses, greys and browns a collection or the whole catalog has. Click a bar or square to see its gradients, or an empty one to start a gradient with that color.
- **Remove duplicates**: of gradients that look exactly the same it keeps the collected one, then the most stars, then the oldest, and gives it the others' tags and stars.
- **Cull**: one lookalike group at a time. Star the good ones, `R` archives the rest.
- **Compare**: 2 to 4 gradients large and at the same time. Dragging them into order reorders the collection.
- **Builder**: up to 16 stops, six blends (smooth, linear, ease, cardinal, b-spline, steps) mixed in OKLab, sRGB or linear light, an OKLCH, HSV and RGB picker, and a non-destructive grade (hue, saturation, vibrance, lightness, contrast, temperature, curves, posterize). Each effect can follow its own curve along the gradient. **Apply** writes the grade into the color stops and clears the sliders, adding stops only where the look needs them.
- **Add**: from scratch (`A`), by pasting anywhere (CSS gradients, color codes, Coolors links and copies, JSON), or from pictures (exact points, or a drawn path the app picks stops from). The first points follow the direction the picture changes in. Pasting something you already have selects it. Two or more at once open in Add first, where they can also become a new collection in the order they came in.
- **Export**: a collection or one gradient as JSON, CSS, hex or Blender Python. A grade is exported the way Apply would write it, so it looks as it does on screen. The gradient and its sliders stay as they are.
- **Names** are never made up for you. Unnamed gradients show their number, and the builder offers ideas from their colors.
- **Archive** (`X`) or delete (`Del`), undo and redo for everything, and a backup file. Loading one adds to the library and replaces nothing.

The keyboard button in the top bar lists all keys. They sit under a left hand resting on `E S D F`.

## JSON export

```json
[{ "name": "Kiln", "blend": "smooth", "stops": [{ "pos": 0, "color": "#1A0F0A" }, { "pos": 1, "color": "#FFE9C7" }] }]
```

An array in collection order. `blend` is `smooth`, `linear`, `ease`, `cardinal`, `b-spline` or `steps`. `mix` (`srgb` or `linear`) is there only when the colors are not mixed in OKLab. Colors include the grade, which can add stops (up to 16) or change the blend.

## Saved data

`gc-lib2` holds the library (a collection's `ids` are your order, `mix` its last shuffle) and `gc-settings` the view. On its first start this version puts everything from the older one (`gc-saved`, `gc-stars`, `gc-cols` and the first 73 presets) into the archive, and leaves those older keys untouched.

## Files

`index.html`, `styles.css` (HexLab tokens plus components), `app.js` (actions, keys, drags) and `js/`: `store.js` library, saving and undo, `views.js` catalog, cull, compare, add and export screens, `builder.js` builder screen, `gaps.js` color gaps (its cut-offs are at the top of the file), `hue.js` hue names, strongest color, hue order, the shuffle and the gradients that fill a gap, `image.js` picture sampling, `io.js` paste, export and backup, `ui.js` buttons, icons, gradient fills and redraw, `auto.js` measures, auto tags, lookalikes and name ideas, `color.js` color math and blends, `grade.js` grade, Apply and what leaves the app, `curve.js` curve math and editor, `presets.js` the first 73.

Vercel serves the folder as it is: no build command, output directory is the repo root. `wrangler.jsonc` does the same for Cloudflare Workers.
