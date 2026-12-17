import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = "brand-source/gold.png";
const BG = { r: 19, g: 20, b: 22, alpha: 1 }; // site background #131416

// Areas measured on the 1280 x 1280 original
const FULL = { left: 190, top: 131, width: 892, height: 885 }; // crown + name
const CROWN = { left: 190, top: 131, width: 892, height: 691 }; // crown only

mkdirSync("public/brand", { recursive: true });

// Full logo (footer, About page, structured data)
await sharp(SRC)
  .extract(FULL)
  .resize({ width: 800 })
  .png({ compressionLevel: 9 })
  .toFile("public/brand/logo-full.png");

// Crown only (header)
await sharp(SRC)
  .extract(CROWN)
  .resize({ height: 240 })
  .png({ compressionLevel: 9 })
  .toFile("public/brand/logo-symbol.png");

// Favicons: crown centred on the dark background
async function square(size, file, scale) {
  const crown = await sharp(SRC)
    .extract(CROWN)
    .resize({ width: Math.round(size * scale) })
    .toBuffer();
  await sharp({
    create: { width: size, height: size, channels: 4, background: BG },
  })
    .composite([{ input: crown, gravity: "center" }])
    .png()
    .toFile(file);
}
await square(512, "src/app/icon.png", 0.74);
await square(180, "src/app/apple-icon.png", 0.8);

// Social sharing card (1200 x 630)
const logo = await sharp(SRC)
  .extract(FULL)
  .resize({ height: 520 })
  .toBuffer();
await sharp({
  create: { width: 1200, height: 630, channels: 4, background: BG },
})
  .composite([{ input: logo, gravity: "center" }])
  .png()
  .toFile("src/app/[locale]/opengraph-image.png");

console.log("Logo files created.");