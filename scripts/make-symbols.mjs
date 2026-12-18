import sharp from "sharp";
import { mkdirSync } from "node:fs";

mkdirSync("public/brand", { recursive: true });

// The originals are 600 x 360; this keeps the middle 420 x 252
// so each symbol fills more of its panel.
const FILES = [
  ["image4.png", "symbol-crown"],
  ["image5.png", "symbol-fingerprint"],
  ["image6.png", "symbol-letter"],
];

for (const [src, name] of FILES) {
  await sharp(`brand-source/${src}`)
    .extract({ left: 90, top: 54, width: 420, height: 252 })
    .webp({ quality: 90 })
    .toFile(`public/brand/${name}.webp`);
}

console.log("Symbol images created.");