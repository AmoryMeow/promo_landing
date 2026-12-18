# Lumen — promo landing

Scroll-driven product promo page for **Lumen**, a fictional smart table lamp.
Portfolio project: the product, name, logo, copy and prices are made up.

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS
- GSAP + ScrollTrigger, Lenis
- CSS scroll-driven animations with a fallback
- Stripe Checkout (test mode)

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Renders

The product model is built from code by a Blender Python script. Requires Blender 5.3+ with the `blender` command on `PATH` (Homebrew's `brew install --cask blender` adds it).

```bash
npm run render -- --color sage
```

Product photos for the hero and the color gallery (five colors, about 12 minutes on CPU):

```bash
nice -n 10 npm run render:colors
```

Model photos for the comparison (Lumen Go, Lumen, Lumen Pro):

```bash
nice -n 10 npm run render:models
```

Final scroll frames (exploded view and light modes, about an hour on CPU):

```bash
nice -n 10 npm run render:frames
```

After it finishes, update `width` and `height` in `lib/sequences.ts` to the size printed by the crop step.

Options: `--mode still|exploded|modes`, `--frames 72`, `--t 0..1`, `--color graphite|chalk|sage|terracotta|steel`, `--model go|lumen|pro`, `--camera hero|wide|room|lineup`, `--res 1080`, `--samples 128`, `--device gpu|cpu`, `--out blender/out/still.png`, `--save blender/out/lamp.blend`.

## Assets and licenses

| Asset | Source | License |
|---|---|---|
| Lumen 3D model and renders | Generated procedurally by a Blender Python script in this repo (`blender/`) | Own work |
| Studio HDRI (`studio.exr`, used for reflections) | Bundled with Blender, by Greg Zaal / Poly Haven | CC0 |
| Geist font | Vercel, via `next/font` | SIL Open Font License 1.1 |
