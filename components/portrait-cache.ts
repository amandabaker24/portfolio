import { poses, transitions } from "./gaze";

// Keep the directional set resident. Idle exposures use a rolling buffer
// instead of retaining 217 full-resolution RGBA images.
export function portraitCache(width: number, height: number, mobile: boolean) {
  const core = new Set(
    mobile ? [0] : [...poses, ...transitions].map((p) => p.index),
  );
  const ready = new Map<number, ImageBitmap | HTMLImageElement>();
  const pending = new Set<number>();
  const failed = new Set<number>();
  const queue = [...core];
  let disposed = false;

  function release(image: ImageBitmap | HTMLImageElement) {
    if ("close" in image) image.close();
  }

  async function decode(index: number) {
    const image = new Image();
    image.src = "/amandaAnimation4/" + index + ".webp";
    await image.decode();
    if (disposed) return;
    const bitmap =
      typeof createImageBitmap === "function"
        ? await createImageBitmap(image, {
            resizeWidth: width,
            resizeHeight: height,
            resizeQuality: "high",
          }).catch(() => image)
        : image;
    if (disposed) return release(bitmap);
    ready.set(index, bitmap);
    if (ready.size > core.size + 10) {
      for (const [key, value] of ready) {
        if (core.has(key)) continue;
        release(value);
        ready.delete(key);
        break;
      }
    }
  }

  function pump() {
    while (!disposed && pending.size < 4 && queue.length) {
      const index = queue.shift()!;
      pending.add(index);
      decode(index)
        .catch(() => failed.add(index))
        .finally(() => {
          pending.delete(index);
          pump();
        });
    }
  }
  pump();
  return {
    ready,
    preload(index: number) {
      if (
        ready.has(index) ||
        pending.has(index) ||
        failed.has(index) ||
        queue[0] === index
      )
        return;
      const pos = queue.indexOf(index);
      if (pos >= 0) queue.splice(pos, 1);
      queue.unshift(index);
      pump();
    },
    dispose() {
      disposed = true;
      ready.forEach(release);
      ready.clear();
    },
  };
}
