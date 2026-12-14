// Renders src/app/icon.svg into PNG/ICO favicon assets.
// Output: src/app/icon.png (32), src/app/apple-icon.png (180),
//         src/app/favicon.ico (16 + 32 + 48 packed).
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const svgPath = new URL("../src/app/icon.svg", import.meta.url);
const svg = await readFile(svgPath);

// --- PNGs ---
const png32 = await sharp(svg, { density: 300 }).resize(32, 32).png().toBuffer();
await writeFile(new URL("../src/app/icon.png", import.meta.url), png32);

const png180 = await sharp(svg, { density: 300 }).resize(180, 180).png().toBuffer();
await writeFile(new URL("../src/app/apple-icon.png", import.meta.url), png180);

// --- ICO packing (PNG-embedded entries; widely supported) ---
async function png(size) {
  return sharp(svg, { density: 300 }).resize(size, size).png().toBuffer();
}
const png16 = await png(16);
const png48 = await png(48);

const entries = [png16, png32, png48];
const headerSize = 6;
const entrySize = 16;
const dataOffset = headerSize + entrySize * entries.length;
const totalSize = dataOffset + entries.reduce((sum, b) => sum + b.length, 0);

const ico = Buffer.alloc(totalSize);
// ICONDIR
ico.writeUInt16LE(0, 0); // reserved
ico.writeUInt16LE(1, 2); // type: icon
ico.writeUInt16LE(entries.length, 4); // count

let offset = dataOffset;
entries.forEach((buf, i) => {
  const entryOffset = headerSize + i * entrySize;
  const size = i === 0 ? 16 : i === 1 ? 32 : 48;
  ico.writeUInt8(size === 256 ? 0 : size, entryOffset); // width (0 = 256)
  ico.writeUInt8(size === 256 ? 0 : size, entryOffset + 1); // height
  ico.writeUInt8(0, entryOffset + 2); // palette
  ico.writeUInt8(0, entryOffset + 3); // reserved
  ico.writeUInt16LE(1, entryOffset + 4); // planes
  ico.writeUInt16LE(32, entryOffset + 6); // bpp
  ico.writeUInt32LE(buf.length, entryOffset + 8);
  ico.writeUInt32LE(offset, entryOffset + 12);
  buf.copy(ico, offset);
  offset += buf.length;
});

await writeFile(new URL("../src/app/favicon.ico", import.meta.url), ico);
console.log("icon.png, apple-icon.png, favicon.ico written");
