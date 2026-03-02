import sharp from "sharp";
import { mkdirSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = resolve(__dirname, "../icons");
mkdirSync(iconsDir, { recursive: true });

function createSvg(size) {
  const r = size * 0.18;
  const pad = size * 0.12;

  // Three "text lines" with the middle one highlighted
  const lineH = size * 0.08;
  const lineGap = size * 0.06;
  const lineY1 = size * 0.28;
  const lineY2 = lineY1 + lineH + lineGap;
  const lineY3 = lineY2 + lineH + lineGap;
  const lineX = size * 0.2;
  const lineW1 = size * 0.6;
  const lineW2 = size * 0.55;
  const lineW3 = size * 0.45;

  // Highlight bar (behind middle line, wider and taller)
  const hlPad = size * 0.04;
  const hlX = lineX - hlPad;
  const hlY = lineY2 - hlPad;
  const hlW = lineW2 + hlPad * 2;
  const hlH = lineH + hlPad * 2;

  // Pen/marker shape at the right end of highlight
  const penTipX = hlX + hlW;
  const penTipY = hlY;
  const penW = size * 0.2;
  const penH = hlH;
  const penAngle = -15;

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <!-- Background -->
  <rect width="${size}" height="${size}" rx="${r}" fill="#2C3E50"/>

  <!-- Text lines -->
  <rect x="${lineX}" y="${lineY1}" width="${lineW1}" height="${lineH}" rx="${lineH / 2}" fill="#BDC3C7"/>

  <!-- Highlight bar behind middle line -->
  <rect x="${hlX}" y="${hlY}" width="${hlW}" height="${hlH}" rx="${size * 0.02}" fill="#F1C40F" opacity="0.85"/>

  <!-- Middle text line (on top of highlight) -->
  <rect x="${lineX}" y="${lineY2}" width="${lineW2}" height="${lineH}" rx="${lineH / 2}" fill="#ECF0F1"/>

  <rect x="${lineX}" y="${lineY3}" width="${lineW3}" height="${lineH}" rx="${lineH / 2}" fill="#BDC3C7"/>

  <!-- Marker pen -->
  <g transform="rotate(${penAngle} ${penTipX + penW * 0.3} ${penTipY + penH / 2})">
    <!-- Pen body -->
    <rect x="${penTipX}" y="${penTipY - penH * 0.15}" width="${penW}" height="${penH * 1.3}" rx="${size * 0.03}" fill="#E67E22"/>
    <!-- Pen tip -->
    <rect x="${penTipX - size * 0.03}" y="${penTipY}" width="${size * 0.06}" height="${penH}" rx="${size * 0.015}" fill="#D35400"/>
    <!-- Pen grip lines -->
    <rect x="${penTipX + penW * 0.35}" y="${penTipY - penH * 0.1}" width="${size * 0.015}" height="${penH * 1.2}" rx="${size * 0.005}" fill="#D35400" opacity="0.5"/>
    <rect x="${penTipX + penW * 0.55}" y="${penTipY - penH * 0.1}" width="${size * 0.015}" height="${penH * 1.2}" rx="${size * 0.005}" fill="#D35400" opacity="0.5"/>
  </g>
</svg>`;
}

const sizes = [16, 48, 128];

for (const size of sizes) {
  const svg = createSvg(size);
  await sharp(Buffer.from(svg))
    .png()
    .toFile(resolve(iconsDir, `icon${size}.png`));
  console.log(`Generated icon${size}.png`);
}

console.log("Done!");
