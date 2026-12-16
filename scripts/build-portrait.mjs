// FFMPEG=/path/to/ffmpeg node scripts/build-portrait.mjs
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { map } from "./portrait-map.mjs";

const decoder = spawn(
  process.env.FFMPEG || "ffmpeg",
  [
    "-loglevel",
    "error",
    "-nostdin",
    "-i",
    map.source,
    "-map",
    "0:v:0",
    "-an",
    "-vsync",
    "0",
    "-vf",
    "crop=954:1972:46:0,scale=832:1720:flags=lanczos",
    "-pix_fmt",
    "rgba",
    "-f",
    "rawvideo",
    "pipe:1",
  ],
  { stdio: ["ignore", "pipe", "inherit"] },
);
const finished = new Promise((resolve, reject) => {
  decoder.on("error", reject);
  decoder.on("close", resolve);
});
const dir = "public/amandaAnimation4";
await mkdir(dir, { recursive: true });
let count = 0;
// Only the empty sides of the light studio plate are cropped.
const width = 832,
  height = 1720;
const raw = { width, height, channels: 4 };
const clamp = (v) => Math.min(1, Math.max(0, v));

// The sneakers are close to the studio floor in color. Preserve their
// interiors with a fixed sole outline, registered to the stationary feet.
const shoes = await sharp(
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="832" height="1720">
  <path fill="white" d="M292 1640H396V1708Q396 1719 388 1720H305Q294 1719 292 1707Z
  M409 1640H510V1707Q510 1719 496 1720H420Q410 1719 409 1708Z"/></svg>`,
  ),
)
  .extractChannel(3)
  .raw()
  .toBuffer();

function keyBackground(data) {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x,
        i = p * 4;
      const red = data[i],
        green = data[i + 1];
      const legGap = y > 815 && x > 355 && x < 450;
      const armGap =
        y > 440 && y < 773 && ((x > 251 && x < 308) || (x > 513 && x < 601));
      const studio = legGap
        ? 125
        : armGap
          ? 142
          : y < 330
            ? 216
            : y < 705
              ? 189
              : y < 1010
                ? 171
                : y < 1490
                  ? 155
                  : 101;
      // Warm skin has stronger chroma than the light gray backdrop.
      const skin = y < 1000 ? clamp((red - green - 18) / 26) : 0;
      // Keep eye whites and the metal buckle opaque even on bright frames.
      const interior =
        (x > 342 && x < 485 && y > 118 && y < 259) ||
        (x > 370 && x < 470 && y > 569 && y < 708);
      const alpha = interior
        ? 1
        : Math.max(
            shoes[p] / 255,
            skin,
            clamp((studio - green) / (studio * (y < 1000 ? 0.62 : 0.79))),
          );
      data[i + 3] = Math.round(alpha * 255);
      if (alpha > 0 && alpha < 1) {
        for (let c = 0; c < 3; c++) {
          data[i + c] = Math.round(
            255 * clamp((data[i + c] - studio * (1 - alpha)) / (255 * alpha)),
          );
        }
      }
    }
  }
}
const frameSize = width * height * 4;
const bytes = Buffer.alloc(frameSize);
let offset = 0;
for await (const chunk of decoder.stdout) {
  let start = 0;
  while (start < chunk.length) {
    const length = Math.min(frameSize - offset, chunk.length - start);
    chunk.copy(bytes, offset, start, start + length);
    offset += length;
    start += length;
    if (offset !== frameSize) continue;
    offset = 0;

    const data = bytes.subarray(0, width * height * 4);
    keyBackground(data);

    await sharp(data, { raw })
      .extend({
        top: 48,
        bottom: 38,
        left: 0,
        right: 0,
        background: "#00000000",
      })
      .webp({ quality: 87, alphaQuality: 95, effort: 3 })
      .toFile(dir + "/" + count + ".webp");
    count++;
  }
}
if ((await finished) !== 0 || offset || count !== map.frames.length)
  throw Error(
    "Expected " + map.frames.length + " complete frames, got " + count,
  );
await writeFile(
  "components/portrait-frames.json",
  JSON.stringify(map, null, 2) + "\n",
);
console.log("Extracted", count, "frames");
