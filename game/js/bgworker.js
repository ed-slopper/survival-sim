// Background removal (RMBG-1.4) in a worker, so cutting out a new item picture never freezes the game.
// In: { id, src (data URL), s } -> Out: { id, mask: Uint8Array(s*s) } or { id, error }
let rmbg = null;
function load() {
  rmbg ||= (async () => {
    const T = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1");
    const model = await T.AutoModel.from_pretrained("briaai/RMBG-1.4", { config: { model_type: "custom" }, dtype: "q8" });
    const processor = await T.AutoProcessor.from_pretrained("briaai/RMBG-1.4", { config: { do_normalize: true, do_pad: false, do_rescale: true, do_resize: true,
      image_mean: [0.5, 0.5, 0.5], feature_extractor_type: "ImageFeatureExtractor", image_std: [1, 1, 1], resample: 2, rescale_factor: 0.00392156862745098, size: { width: 1024, height: 1024 } } });
    return { T, model, processor };
  })();
  return rmbg;
}
let chain = Promise.resolve();
self.onmessage = ev => {
  const { id, src, s } = ev.data;
  chain = chain.then(async () => {
    try {
      const m = await load();
      const image = await m.T.RawImage.fromURL(src);
      const { pixel_values } = await m.processor(image);
      const { output } = await m.model({ input: pixel_values });
      const mask = await m.T.RawImage.fromTensor(output[0].mul(255).to("uint8")).resize(s, s);
      const a = new Uint8Array(s * s), ch = mask.channels || 1; for (let q = 0; q < s * s; q++) a[q] = mask.data[q * ch];
      self.postMessage({ id, mask: a }, [a.buffer]);
    } catch (e) { self.postMessage({ id, error: String(e?.message || e) }); }
  });
};
