# NEURO VECTOR STUDIO

Browser-based bitmap-to-vector application. It traces raster images into editable SVG paths using ImageTracerJS and can rasterize the SVG result into PNG.

## Current functionality
- Client-side processing: selected images are not uploaded to the application server.
- Input: PNG, JPEG, WebP, BMP and GIF (browser decoding support applies).
- SVG vector tracing with adjustable color count, path detail, noise reduction and smoothing.\n- HD cartoon preset: browser-side color posterization and dark contour enhancement before SVG tracing, with adjustable cartoon intensity.
- Presets: balanced, detailed, smooth and poster.
- Interactive source/vector preview.
- Export editable SVG and PNG at 1x, 2x or 4x; transparent pixels are retained when the source/background-removal result has alpha transparency.
- Source alpha/transparency can be preserved when present in the uploaded image.\n- Manual background remover: click a background area, adjust color tolerance, remove the connected region, and download a transparent PNG. Edge pixels receive a soft alpha transition.

## Run locally
Requires PHP 8.1+:
```bash
php -S 127.0.0.1:8000 -t public
```
Open http://127.0.0.1:8000.

The ImageTracerJS browser library is loaded from jsDelivr, so an internet connection is required. No API key is required for local vector tracing.

## Important limitations
- The cartoon preset is a deterministic image-processing effect (posterization + contour enhancement), not generative AI. It does not guarantee a 99% match or recreate unseen details.
- Background removal is a local color-based flood-fill tool, not AI segmentation. Select a background color and remove the connected region first; it works best on plain/solid backgrounds. Busy photo backgrounds, shadows, hair and fine details may need dedicated AI segmentation and manual cleanup.
- SVG and PNG export are implemented. EPS, PDF and DXF export are not implemented yet.
- Inspired by the general bitmap-to-vector workflow of Vectorizer.AI; it does not copy its proprietary engine, UI assets, or code. ImageTracerJS is a separate open-source library; see its license and project documentation.

## Next milestones
1. Add crop/region selection and AI-assisted subject segmentation.
2. Add EPS/PDF/DXF exporters and export settings.
3. Add a server-side queue and optional high-quality vectorization provider.
4. Add user accounts, saved jobs and usage controls if needed.


## GitHub Pages (no PHP / no server)
The static app is published from the `public/` directory by `.github/workflows/pages.yml`.

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab and run **Deploy NEURO VECTOR STUDIO to GitHub Pages** (or push a change under `public/`).
4. When the deployment finishes successfully, open:
   https://zidan121.github.io/vector-/

The Pages version uses `public/index.html` and relative asset paths so it works under the repository subpath. The PHP front controller remains available for traditional PHP hosting, but is not needed for GitHub Pages.


## AI Cartoon + Transparent PNG (Cloudflare Worker + Replicate)

The AI workflow adds two hosted model steps:
1. Image-to-image cartoon illustration with `prunaai/p-image-edit`, with prompts designed to preserve the source vehicle/object silhouette and identifying details.
2. Transparent background removal with `851-labs/background-remover`.
3. Optional SVG tracing of the resulting transparent PNG using the browser ImageTracer engine.

**Important:** GitHub Pages is static hosting. It cannot safely store a Replicate API token. Deploy the included `worker/` folder as a Cloudflare Worker and store the token as a Worker secret. Replicate processing is a paid API and requires account credits. The app does not promise 99% similarity; inspect the result before use.

### One-time setup

1. Create/sign in to a Replicate account and create an API token: https://replicate.com/account/api-tokens
2. Create/sign in to Cloudflare and install Node.js (LTS) on your computer.
3. Open a terminal in this repository's `worker` folder.
4. Run:
   ```bash
   npx wrangler login
   npx wrangler secret put REPLICATE_API_TOKEN
   ```
   Paste the Replicate token when prompted. Do not put the token in frontend JavaScript, GitHub Pages, or a public repository file.
5. Deploy the Worker:
   ```bash
   npx wrangler deploy
   ```
6. Copy the deployed `https://neuro-vector-ai.<your-cloudflare-account>.workers.dev` URL.
7. Open the website, paste that URL into **AI Worker URL**, then click **Simpan**. The status should say the AI Worker is connected.

### AI endpoints

- `POST /api/cartoon` — accepts multipart field `image` and optional `style` / `preserve`.
- `GET /api/predictions/:id` — checks Replicate prediction status.
- `POST /api/remove-background` — starts transparent background removal from the cartoon output URL.
- `GET /api/download?url=<replicate-output-url>` — safely proxies generated image bytes for browser preview/download.
- `GET /api/health` — checks Worker/token configuration.

The Worker only allows browser requests from `https://zidan121.github.io` and only proxies output files from `https://replicate.delivery/`. Keep the Replicate token private and monitor provider usage/costs.
