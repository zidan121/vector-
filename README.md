# NEURO VECTOR STUDIO

Browser-based image vectorizer with on-device AI cartoon stylization and AI background removal.

## Main features

- Upload JPG, PNG, WebP, BMP and GIF.
- **Local AI cartoonization** with AnimeGANv2 ONNX. Inference runs in the browser using ONNX Runtime Web (WASM).
- **Local AI background removal** using RMBG-1.4 through Transformers.js.
- Images are not uploaded to an inference server. No API key, backend, account, or per-image inference charge.
- First use downloads model weights from Hugging Face and runtime files from jsDelivr. The browser can cache these files for later use.
- Convert transparent AI output to editable SVG with ImageTracerJS.
- Export SVG and PNG at 1x, 2x or 4x.

## How to use

1. Open the GitHub Pages site and upload an image in **Gambar sumber**.
2. Scroll to **AI Cartoon Studio**.
3. Choose a cartoon style, strength and processing size.
4. Keep **Hapus otomatis (AI)** selected to remove the background.
5. Click **Jalankan AI lokal** and wait for the model downloads/inference.
6. Download the transparent PNG, or click **Buat SVG dari hasil AI** to trace it to SVG and export a larger PNG.

## Local models and runtime

- Cartoon style transfer: [AnimeGANv2 ONNX models](https://huggingface.co/vumichien), loaded directly in the browser with [ONNX Runtime Web](https://github.com/microsoft/onnxruntime).
- Background segmentation: [RMBG-1.4 Transformers.js ONNX mirror](https://huggingface.co/kittypdf/RMBG-1.4-transformersjs), loaded with [Transformers.js](https://github.com/huggingface/transformers.js).
- Vector tracing: ImageTracerJS.

**License note:** The AnimeGANv2 model card states that its weights are available for academic/non-commercial use and that commercial use requires permission from the author. Check and obtain the necessary model permission before using this feature commercially. The model is a learned anime-style repaint, not a vehicle-specific illustration model; it may alter small text, logos or fine vehicle details. Similarity is not guaranteed. See the model card for details: https://huggingface.co/vumichien/AnimeGANv2_Hayao

## Privacy and requirements

- The selected photo is processed in the current browser tab. It is not sent to an application server.
- An internet connection is required the first time to download model files and runtime assets.
- Later use may reuse browser cache; cache availability depends on browser storage settings.
- WebAssembly runs on CPU and should work in modern browsers. Processing speed depends on the device and image size.
- Use a modern Chrome or Edge browser. A larger image or 1024 px processing size needs more memory.

## Development

This is a static GitHub Pages application. There is no inference backend to deploy and no API secret to configure.
