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

## Payments

The Buy form creates a Stripe Checkout session and redirects to Stripe's hosted payment page. The page works without a key; only the purchase needs one.

1. Copy the env template:

   ```bash
   cp .env.example .env.local
   ```

2. In the Stripe Dashboard, open a sandbox (or turn on test mode), copy the **secret key** (`sk_test_...`) from Developers → API keys and put it in `.env.local`. Never use a live key here.
3. Restart `npm run dev`.
4. Pay with the test card `4242 4242 4242 4242`, any future date and any CVC.

Prices are read from `lib/product.ts` on the server, so the form only sends the model and color ids. No products or webhooks need to be set up in Stripe. After payment, `/success` asks Stripe for the session and shows the order only if it is paid.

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

Options: `--mode still|exploded|modes`, `--frames 72`, `--skip-existing`, `--t 0..1`, `--color graphite|chalk|sage|terracotta|steel`, `--model go|lumen|pro`, `--camera hero|wide|room|lineup`, `--res 1080`, `--samples 128`, `--device gpu|cpu`, `--out blender/out/still.png`, `--save blender/out/lamp.blend`.

## Assets and licenses

| Asset | Source | License |
|---|---|---|
| Lumen 3D model and renders | Generated procedurally by a Blender Python script in this repo (`blender/`) | Own work |
| Studio HDRI (`studio.exr`, used for reflections) | Bundled with Blender, by Greg Zaal / Poly Haven | CC0 |
| Geist font | Vercel, via `next/font` | SIL Open Font License 1.1 |
