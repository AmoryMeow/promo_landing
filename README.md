# Lumen — promo landing

Scroll-driven product promo page for **Lumen**, a fictional smart table lamp.
Portfolio project: the product, name, logo, copy and prices are made up.

**Live:** https://promo-landing-five.vercel.app

[![Four sections of the page: hero, exploded view, phone app and bedroom scene](docs/screenshot.jpg)](https://promo-landing-five.vercel.app)

## What's inside

- **Exploded view:** the lamp comes apart on scroll, drawn on a canvas from 129 rendered frames
- **Light modes:** a second frame sequence takes the lamp from Off to Focus
- **Phone app preview:** an interactive mockup that plays a short demo until you take over
- **Rooms:** a carousel of three rendered interiors where the lamp lights up as each slide comes into view
- **Color gallery:** five finishes, each with its own backdrop
- **Specs and comparison:** animated counters and a table of three models
- **Checkout:** a Server Action, Stripe's payment page and an order confirmation

Phones load every second frame, and with `prefers-reduced-motion` the page shows still images instead of scroll animations.

## Performance

Lighthouse 13.9 on the live site, December 2026. The report shown is the median of three runs by Largest Contentful Paint; the mobile performance score varies between runs (83 to 100 that day).

![Lighthouse report: 100 for performance, accessibility, best practices and SEO on mobile and desktop](docs/lighthouse.png)

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS
- GSAP + ScrollTrigger, Lenis
- CSS scroll-driven animations with a fallback
- Stripe Checkout (test mode)

## Getting started

Requires Node.js 20.9 or newer.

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

## Deployment

The site runs on Vercel with the default Next.js settings. Add `STRIPE_SECRET_KEY` (the `sk_test_...` key) to the project's environment variables, then redeploy if the project was already built.

## Renders

The product model is built from code by a Blender Python script. Requires Blender 5.3+ with the `blender` command on `PATH` (Homebrew's `brew install --cask blender` adds it).

```bash
npm run render -- --color sage
```

Product photos for the hero and the color gallery (five colors, about 12 minutes on CPU):

```bash
nice -n 10 npm run render:colors
```

Model photos for the comparison (Lumen Go, Lumen, Lumen Pro in Steel Blue, about 4 minutes on CPU):

```bash
nice -n 10 npm run render:models
```

Rooms for the carousel (`blender/room.py`, six images). The script first downloads the furniture from Poly Haven into `blender/assets/`, which is not committed:

```bash
nice -n 10 npm run render:rooms
```

Final scroll frames (exploded view and light modes, about an hour on CPU):

```bash
nice -n 10 npm run render:frames
```

After it finishes, update `width` and `height` in `lib/sequences.ts` to the size printed by the crop step. If you change the number of frames, update `count` too.

Options: `--mode still|exploded|modes`, `--frames 72`, `--skip-existing`, `--t 0..1`, `--color graphite|chalk|sage|terracotta|steel`, `--model go|lumen|pro`, `--camera hero|close|wide|room|lineup`, `--res 1080`, `--samples 128`, `--device gpu|cpu`, `--out blender/out/still.png`, `--save blender/out/lamp.blend`.

## Assets and licenses

| Asset | Source | License |
|---|---|---|
| Lumen 3D model and renders | Generated procedurally by a Blender Python script in this repo (`blender/`) | Own work |
| Studio HDRI (`studio.exr`, used for reflections) | Bundled with Blender, by Greg Zaal / Poly Haven | CC0 |
| Furniture, plants and props in the room renders | [Poly Haven](https://polyhaven.com), list in `blender/fetch-assets.mjs` | CC0 |
| Geist font | Vercel, via `next/font` | SIL Open Font License 1.1 |
