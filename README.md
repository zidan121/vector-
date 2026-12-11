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
