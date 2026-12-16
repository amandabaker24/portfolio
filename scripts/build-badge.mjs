import sharp from "sharp";

const photo = await sharp("public/Burgundy Halter Fashion Portrait.png")
  .extract({ left: 140, top: 82, width: 568, height: 448 })
  .resize(640)
  .flatten({ background: "#c2d0dc" })
  .png()
  .toBuffer();

const navy = "#243e5b";
const blue = "#506783";
const title = (y, text) =>
  `<text x="54" y="${y}" font-size="29" letter-spacing="3" font-weight="bold" fill="${blue}">${text}</text>`;
const face = (inside, file) =>
  sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="720" height="1000">
<rect width="720" height="1000" fill="#fcfaf4"/>
<g font-family="Arial, sans-serif" fill="#202d3b">${inside}</g></svg>`),
  )
    .webp({ quality: 96 })
    .toFile("public/badge-" + file + ".webp");

function barcode(y, height) {
  let bars = "";
  for (let x = 54, i = 0; x < 659; i++) {
    const width = 3 + ((i * 47 + i * i * 7) % 11);
    bars += `<rect x="${x}" y="${y}" width="${width}" height="${height}"/>`;
    x += width + 3 + (i % 5);
  }
  return bars;
}

await face(
  `
<rect width="720" height="157" fill="${navy}"/>
<text x="360" y="96" text-anchor="middle" fill="white" font-size="48" font-weight="bold" letter-spacing="-1">&lt;insert your company name&gt;</text>
<image x="46" y="185" width="628" height="495" xlink:href="data:image/png;base64,${photo.toString("base64")}"/>
<text x="46" y="770" font-size="82" font-weight="bold" letter-spacing="-4">Amanda Baker</text>
<text x="49" y="834" font-size="41" letter-spacing="-1" fill="${blue}">Full Stack Software Engineer</text>
${barcode(878, 76)}
<rect y="980" width="720" height="20" fill="${navy}"/>`,
  "front",
);

await face(
  `
<g font-size="53" font-weight="bold" letter-spacing="-1.6">
<text x="48" y="82">Curious by nature.</text>
<text x="48" y="143">Engineer by choice.</text>
</g>
<g font-size="36" letter-spacing="-0.6">
<text x="54" y="211">Working at a startup has taught me</text>
<text x="54" y="257">how to adapt quickly, take ownership,</text>
<text x="54" y="303">and build things from the ground up.</text>
<text x="54" y="349">I'm looking for a team where I can</text>
<text x="54" y="395">contribute, tackle challenging</text>
<text x="54" y="441">problems, and continue growing as an</text>
<text x="54" y="487">engineer.</text>
<path stroke="#a1afbb" stroke-width="2" d="M54 517H666 M54 970H666"/>
${title(562, "CORE STRENGTHS")}
<text x="54" y="607">Full-stack development, system</text>
<text x="54" y="649">architecture, API integrations, and</text>
<text x="54" y="691">problem-solving.</text>
${title(743, "SEEKING")}
<text x="54" y="788">Software Engineering · Full-Stack</text>
<text x="54" y="830">Engineering</text>
${title(885, "LOCATION")}
<text x="54" y="930">Atlanta, Georgia</text>
</g>`,
  "back",
);
