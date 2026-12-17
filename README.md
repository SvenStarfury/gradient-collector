# Gradient collector

A gradient collector and color ramp editor. Static site, plain ES modules, no build step. Everything is kept in the browser's local storage.

## What it does

- **Sample** colors from screenshots: `points` (exact colors where you click, drag to move, right-click or long-press to delete) or `path` (draw a smooth freehand stroke, or click straight corners, and drag the ends). Stops come from your points (`exact`) or are picked along the route (`auto picks`). The result is painted along the stroke.
- **Ramp editor** in the style of Blender: tap the ramp to add a stop, drag a stop up or down off the ramp to remove it, flip, distribute, linear / ease / cardinal / b-spline / constant, blending in OKLab, sRGB or linear RGB.
- **Picker** with OKLCH, HSV and RGB modes. A popover on desktop, a bottom sheet on phones (settings can force either).
- **Grade stack**, non-destructive: hue, saturation, vibrance, lightness, contrast, temperature, curves and posterize. Each has an on/off switch and an optional curve that shapes the amount along the gradient. One shared curve widget (presets, smooth or sharp points).
- **Collection**: star ratings, collections with their own drag order, sorting (newest, stars, hot to cold, light to dark, saturation, contrast, hue with a start point, more like this), auto names and auto tags (dice to reroll; auto ones are tinted), full screen preview (P), triage (T), duplicate finder, import (CSS gradients, hex lists, Coolors links, JSON) and undo/redo for everything (Ctrl+Z, Ctrl+Shift+Z).
- **Exports**: CSS, hex, Blender Python, JSON, and HexLab JSON (`[{name, tags, stops:[{pos, color:"#RRGGBBAA"}]}]`, graded colors, collection order).

## Triage keys

`←` `→` move, `1`–`5` stars, `` ` `` clears stars, `A` opens the collections list (`↑` `↓` `Enter`, `Esc`), `E` opens in the editor, `Esc` closes. On touch: swipe, tap stars, and the + collection button.

## Files

`index.html`, `styles.css` (HexLab tokens plus components), `app.js` (entry) and `js/`: `color.js` color math, `curve.js` curve math and widget, `grade.js` grade stack and exports, `auto.js` auto tags, names and measures, `store.js` state, storage and undo, `ui.js` scrub fields and sheets, `picker.js`, `editor.js`, `viewer.js`, `library.js`, `presets.js`.

Deployed as static assets with Cloudflare Workers (`wrangler.jsonc`). Vercel can serve it as-is too: no build command, output directory is the repo root.
