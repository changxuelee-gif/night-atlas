import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * 生成夜航生灵的图标与 OG 封面（纯 Node 绘制 PNG，无第三方依赖）。
 * 视觉：深蓝夜空 + 一点萤火 + 极简等高线。
 */

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(here, '..', 'public');
mkdirSync(publicDir, { recursive: true });

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuffer = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * stride] = 0;
    rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** 2x 超采样渲染，shade(x, y) 返回 [r,g,b] 0–1 */
function render(width, height, shade, superSample = 2) {
  const w = width * superSample;
  const h = height * superSample;
  const rgba = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let sy = 0; sy < superSample; sy += 1) {
        for (let sx = 0; sx < superSample; sx += 1) {
          const nx = (x * superSample + sx + 0.5) / w;
          const ny = (y * superSample + sy + 0.5) / h;
          const color = shade(nx, ny);
          r += color[0];
          g += color[1];
          b += color[2];
        }
      }
      const count = superSample * superSample;
      const index = (y * width + x) * 4;
      rgba[index] = Math.round(clamp01(r / count) * 255);
      rgba[index + 1] = Math.round(clamp01(g / count) * 255);
      rgba[index + 2] = Math.round(clamp01(b / count) * 255);
      rgba[index + 3] = 255;
    }
  }
  return encodePng(width, height, rgba);
}

const BG = [0x07 / 255, 0x11 / 255, 0x1f / 255];
const GLOW = [0xc8 / 255, 0xf2 / 255, 0x7a / 255];
const CYAN = [0x6f / 255, 0xe7 / 255, 0xd2 / 255];
const CONTOUR = [0x9f / 255, 0xcd / 255, 0xda / 255];

/** 图标：等高线 + 萤火点；safeScale 用于 maskable 安全区 */
function iconShade(nx, ny, safeScale = 1) {
  const x = 0.5 + (nx - 0.5) / safeScale;
  const y = 0.5 + (ny - 0.5) / safeScale;

  let r = BG[0];
  let g = BG[1];
  let b = BG[2];

  // 夜空晕光
  const haze = Math.max(0, 1 - Math.hypot(x - 0.5, y - 0.47) / 0.56) ** 2;
  r += CYAN[0] * haze * 0.16;
  g += CYAN[1] * haze * 0.16;
  b += CYAN[2] * haze * 0.16;

  // 极简等高线（以左下为中心的同心弧）
  const contourDist = Math.hypot(x - 0.38, y - 0.58);
  const rings = [
    [0.19, 0.006, 0.2],
    [0.29, 0.0055, 0.16],
    [0.39, 0.005, 0.13],
    [0.49, 0.0045, 0.1],
    [0.59, 0.004, 0.075],
  ];
  for (const [radius, width, alpha] of rings) {
    const delta = Math.abs(contourDist - radius);
    if (delta < width) {
      const strength = alpha * (1 - delta / width);
      r += CONTOUR[0] * strength;
      g += CONTOUR[1] * strength;
      b += CONTOUR[2] * strength;
    }
  }

  // 萤火点
  const fireflyX = 0.585;
  const fireflyY = 0.415;
  const dist = Math.hypot(x - fireflyX, y - fireflyY);
  const glow = Math.max(0, 1 - dist / 0.235) ** 2;
  r += GLOW[0] * glow * 0.72;
  g += GLOW[1] * glow * 0.95;
  b += GLOW[2] * glow * 0.55;
  const core = Math.max(0, 1 - dist / 0.072) ** 2;
  r += 0.22 * core;
  g += 0.16 * core;
  b += 0.1 * core;
  const hot = Math.max(0, 1 - dist / 0.032) ** 2;
  r += 0.62 * hot;
  g += 0.5 * hot;
  b += 0.45 * hot;

  // 第二点微光
  const dist2 = Math.hypot(x - 0.675, y - 0.63);
  const glow2 = Math.max(0, 1 - dist2 / 0.075) ** 2;
  r += GLOW[0] * glow2 * 0.3;
  g += GLOW[1] * glow2 * 0.4;
  b += GLOW[2] * glow2 * 0.22;

  return [clamp01(r), clamp01(g), clamp01(b)];
}

/** OG 封面：夜景地平线 + 等高线 + 萤火群 */
function coverShade(nx, ny) {
  const horizon = 0.68;
  let r = BG[0] + nx * 0.012;
  let g = BG[1] + ny * 0.012;
  let b = BG[2] + ny * 0.02;

  // 地平线暖青辉光
  const horizonGlow = Math.max(0, 1 - Math.abs(ny - horizon) / 0.3) ** 2;
  r += CYAN[0] * horizonGlow * 0.12;
  g += CYAN[1] * horizonGlow * 0.14;
  b += CYAN[2] * horizonGlow * 0.13;

  // 等高线（左侧）
  const contourDist = Math.hypot((nx - 0.22) * 1.7, ny - 0.62);
  for (const [radius, width, alpha] of [
    [0.14, 0.0022, 0.16],
    [0.22, 0.002, 0.13],
    [0.3, 0.0018, 0.1],
    [0.38, 0.0016, 0.08],
  ]) {
    const delta = Math.abs(contourDist - radius);
    if (delta < width) {
      const strength = alpha * (1 - delta / width);
      r += CONTOUR[0] * strength;
      g += CONTOUR[1] * strength;
      b += CONTOUR[2] * strength;
    }
  }

  // 地平线
  const lineDelta = Math.abs(ny - horizon);
  if (lineDelta < 0.0016) {
    const strength = 0.34 * (1 - lineDelta / 0.0016);
    r += CONTOUR[0] * strength;
    g += CONTOUR[1] * strength;
    b += CONTOUR[2] * strength;
  }

  // 萤火群（右侧）
  const dots = [
    [0.72, 0.42, 0.055],
    [0.79, 0.55, 0.032],
    [0.66, 0.58, 0.026],
    [0.83, 0.36, 0.022],
    [0.62, 0.34, 0.018],
    [0.75, 0.66, 0.02],
  ];
  for (const [dx, dy, radius] of dots) {
    const dist = Math.hypot(nx - dx, ny - dy);
    const glow = Math.max(0, 1 - dist / (radius * 2.8)) ** 2;
    r += GLOW[0] * glow * 0.34;
    g += GLOW[1] * glow * 0.46;
    b += GLOW[2] * glow * 0.26;
    const core = Math.max(0, 1 - dist / radius) ** 2;
    r += 0.5 * core;
    g += 0.42 * core;
    b += 0.28 * core;
  }

  // 四周暗角
  const vignette = Math.max(0, Math.hypot(nx - 0.5, ny - 0.5) - 0.42) * 1.4;
  r *= 1 - vignette;
  g *= 1 - vignette;
  b *= 1 - vignette;

  return [clamp01(r), clamp01(g), clamp01(b)];
}

function writePng(name, buffer) {
  writeFileSync(resolve(publicDir, name), buffer);
  console.log(`✓ ${name} (${(buffer.length / 1024).toFixed(1)} KB)`);
}

writePng('icon-1024.png', render(1024, 1024, (x, y) => iconShade(x, y, 1), 1));
writePng('icon-512.png', render(512, 512, (x, y) => iconShade(x, y, 0.86)));
writePng('icon-192.png', render(192, 192, (x, y) => iconShade(x, y, 0.86), 3));
writePng('apple-touch-icon.png', render(180, 180, (x, y) => iconShade(x, y, 0.9), 3));
const png32 = render(32, 32, (x, y) => iconShade(x, y, 0.9), 4);
const png16 = render(16, 16, (x, y) => iconShade(x, y, 0.92), 4);
writePng('favicon-32.png', png32);
writePng('favicon-16.png', png16);
writePng('og-cover.png', render(1200, 630, coverShade, 1));

// favicon.ico：内嵌 16/32 两张 PNG（Vista 之后浏览器均支持）
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(2, 4);
const entries = [
  { size: 16, data: png16 },
  { size: 32, data: png32 },
];
let offset = 6 + entries.length * 16;
const icoParts = [icoHeader];
for (const entry of entries) {
  const header = Buffer.alloc(16);
  header[0] = entry.size === 256 ? 0 : entry.size;
  header[1] = entry.size === 256 ? 0 : entry.size;
  header[2] = 0;
  header[3] = 0;
  header.writeUInt16LE(1, 4);
  header.writeUInt16LE(32, 6);
  header.writeUInt32LE(entry.data.length, 8);
  header.writeUInt32LE(offset, 12);
  offset += entry.data.length;
  icoParts.push(header);
}
entries.forEach((entry) => icoParts.push(entry.data));
writeFileSync(resolve(publicDir, 'favicon.ico'), Buffer.concat(icoParts));
console.log('✓ favicon.ico');

// SVG 版图标（矢量备用）
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-label="夜航生灵">
  <rect width="512" height="512" fill="#07111F"/>
  <g fill="none" stroke="#9FCDDA" stroke-opacity="0.18">
    <circle cx="195" cy="297" r="97" stroke-width="2.5"/>
    <circle cx="195" cy="297" r="148" stroke-width="2.2"/>
    <circle cx="195" cy="297" r="199" stroke-width="1.8"/>
    <circle cx="195" cy="297" r="251" stroke-width="1.4"/>
  </g>
  <circle cx="300" cy="212" r="62" fill="#C8F27A" opacity="0.16"/>
  <circle cx="300" cy="212" r="34" fill="#C8F27A" opacity="0.5"/>
  <circle cx="300" cy="212" r="15" fill="#EAFBC0"/>
  <circle cx="345" cy="323" r="22" fill="#C8F27A" opacity="0.2"/>
  <circle cx="345" cy="323" r="6" fill="#C8F27A" opacity="0.8"/>
</svg>
`;
writeFileSync(resolve(publicDir, 'icon.svg'), iconSvg);
console.log('✓ icon.svg');
