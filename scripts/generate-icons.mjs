import sharp from "sharp";
import toIco from "to-ico";
import { mkdir, writeFile, copyFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, "..");
const publicDir = join(rootDir, "public");
const appDir = join(rootDir, "app");
const iconsDir = join(publicDir, "icons");

/** Header logo mark: Layers icon on teal gradient rounded square (matches app header). */
const logoSvg512 = `
<svg width="512" height="512" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
      <stop stop-color="#009CC4"/>
      <stop offset="1" stop-color="#0077A8"/>
    </linearGradient>
  </defs>
  <rect width="32" height="32" rx="7.5" fill="url(#g)"/>
  <g transform="translate(4 4)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.91a1 1 0 0 0 0-1.83Z"/>
    <path d="m22 17.65-8.58 3.91a2 2 0 0 1-1.66 0L2 17.65"/>
    <path d="m22 12.65-8.58 3.91a2 2 0 0 1-1.66 0L2 12.65"/>
  </g>
</svg>
`;

await mkdir(iconsDir, { recursive: true });
const buffer = Buffer.from(logoSvg512);

await sharp(buffer).resize(512, 512).png().toFile(join(iconsDir, "icon-512.png"));
await sharp(buffer).resize(192, 192).png().toFile(join(iconsDir, "icon-192.png"));

const favicon16 = await sharp(buffer).resize(16, 16).png().toBuffer();
const favicon32 = await sharp(buffer).resize(32, 32).png().toBuffer();
const ico = await toIco([favicon16, favicon32]);
await writeFile(join(publicDir, "favicon.ico"), ico);
await writeFile(join(appDir, "favicon.ico"), ico);
await copyFile(join(publicDir, "favicon.svg"), join(appDir, "icon.svg"));

console.log(
  "Generated public/icons/*.png, public/favicon.ico, app/favicon.ico, and app/icon.svg",
);
