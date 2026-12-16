// Local, scalar WebP encoder from @jsquash/webp 1.5.0 (Apache-2.0).
// The upstream Emscripten glue and WASM are unmodified. No SIMD detection,
// bare imports, CDN, runtime package resolution or streaming MIME dependency.
import createEncoder from './webp_enc.js';
import { defaultOptions } from './meta.js';

let modulePromise;
async function loadEncoder() {
  if (!modulePromise) {
    modulePromise = (async () => {
      const url = new URL('./webp_enc.wasm', import.meta.url);
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) throw new Error('Local webp_enc.wasm: HTTP ' + response.status);
      const wasmBinary = await response.arrayBuffer();
      return await createEncoder({ wasmBinary, noInitialRun: true });
    })().catch(error => { modulePromise = undefined; throw error; });
  }
  return modulePromise;
}

export default async function encode(pixels, quality) {
  const codec = await loadEncoder();
  const result = codec.encode(pixels.data, pixels.width, pixels.height, {
    ...defaultOptions,
    quality: Math.max(0, Math.min(100, quality)),
  });
  if (!result || !result.byteLength) throw new Error('WebP encoding returned no data');
  // Copy out of WASM memory before a subsequent encode can reuse it.
  return new Uint8Array(result);
}
