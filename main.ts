// Eight Arms, One Ramen Pot — make.fun entry
// Countable scene: 1 octopus chef, 8 arms each on a job, 1 big pot,
// 3 steaming bowls on the counter, 3 paper lanterns. Drawn from scratch
// with Node's standard library only: shape rasteriser + hand-rolled PNG.
// Revision 2 after viewing rev1: steam is now smooth sine curls (was hard
// zigzag), bowls are taller, the lower hands/tools are redrawn over the
// counter so all 8 jobs read, headband knot is two ribbons, mouth softens
// from angry to focused, lantern glow is feathered in rings.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 3);
type RGB = [number, number, number];
const C = {
  wallTop: [58, 32, 48] as RGB, wallBot: [122, 58, 52] as RGB,
  wood: [92, 52, 34] as RGB, woodDark: [64, 34, 24] as RGB,
  cream: [252, 238, 210] as RGB, lantern: [255, 176, 84] as RGB,
  lantern2: [255, 120, 92] as RGB, red: [196, 48, 48] as RGB,
  octo: [238, 110, 96] as RGB, octoDark: [198, 74, 72] as RGB,
  octoLight: [255, 164, 140] as RGB, white: [255, 252, 244] as RGB,
  ink: [38, 26, 30] as RGB, broth: [246, 178, 84] as RGB,
  noodle: [252, 220, 140] as RGB, green: [92, 168, 92] as RGB,
  egg: [255, 196, 64] as RGB, steel: [150, 158, 170] as RGB,
  steelDark: [96, 104, 118] as RGB, steam: [255, 244, 224] as RGB,
  bowlBlue: [44, 92, 140] as RGB, bowlRed: [176, 52, 52] as RGB,
};

function set(x: number, y: number, c: RGB, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = px[i] * (1 - a) + c[0] * a;
  px[i + 1] = px[i + 1] * (1 - a) + c[1] * a;
  px[i + 2] = px[i + 2] * (1 - a) + c[2] * a;
}
function rect(x0: number, y0: number, x1: number, y1: number, c: RGB, a = 1) {
  for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0 | 0); x < Math.min(W, x1); x++) set(x, y, c, a);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, a = 1) {
  for (let y = Math.max(0, (cy - ry) | 0); y < Math.min(H, cy + ry); y++)
    for (let x = Math.max(0, (cx - rx) | 0); x < Math.min(W, cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(x, y, c, a);
    }
}
function ring(cx: number, cy: number, rx: number, ry: number, w: number, c: RGB, a = 1) {
  for (let y = Math.max(0, (cy - ry - w) | 0); y < Math.min(H, cy + ry + w); y++)
    for (let x = Math.max(0, (cx - rx - w) | 0); x < Math.min(W, cx + rx + w); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry, d = Math.sqrt(dx * dx + dy * dy);
      if (Math.abs(d - 1) * Math.min(rx, ry) <= w) set(x, y, c, a);
    }
}
function line(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB, a = 1) {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0));
  for (let s = 0; s <= steps; s++) {
    const t = steps ? s / steps : 0;
    ellipse(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w / 2, w / 2, c, a);
  }
}
function curve(pts: [number, number][], w: number, c: RGB, a = 1) {
  for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, c, a);
}
function steamCurl(x: number, yBase: number, height: number, phase = 0) {
  const pts: [number, number][] = [];
  for (let s = 0; s <= 24; s++) {
    const t = s / 24;
    pts.push([x + Math.sin(phase + t * Math.PI * 2.2) * 22 * (0.4 + t), yBase - height * t]);
  }
  curve(pts, 13, C.steam, 0.55);
  curve(pts, 7, C.white, 0.5);
}

// warm wall gradient
for (let y = 0; y < H; y++) {
  const t = y / H;
  rect(0, y, W, y + 1, [
    C.wallTop[0] + (C.wallBot[0] - C.wallTop[0]) * t,
    C.wallTop[1] + (C.wallBot[1] - C.wallTop[1]) * t,
    C.wallTop[2] + (C.wallBot[2] - C.wallTop[2]) * t,
  ] as RGB);
}
// noren curtain strips at top
for (let i = 0; i < 5; i++) {
  rect(40 + i * 196, 0, 210 + i * 196, 118, i % 2 ? C.bowlBlue : [36, 74, 116]);
  ellipse(125 + i * 196, 58, 34, 34, C.cream, 0.9);
  ring(125 + i * 196, 58, 34, 34, 5, C.red, 0.9);
}
// 3 lanterns with glow
for (const [lx, lc] of [[170, C.lantern], [512, C.lantern2], [854, C.lantern]] as [number, RGB][]) {
  ellipse(lx, 205, 150, 150, lc, 0.07);
  ellipse(lx, 205, 118, 118, lc, 0.09);
  ellipse(lx, 205, 88, 88, lc, 0.12);
  line(lx, 118, lx, 150, 5, C.ink);
  ellipse(lx, 205, 62, 56, lc);
  for (const dy of [-36, -18, 0, 18, 36]) ring(lx, 205 + dy, 60 - Math.abs(dy) * 0.55, 10, 3, C.red, 0.55);
  rect(lx - 20, 146, lx + 20, 160, C.woodDark);
  rect(lx - 20, 250, lx + 20, 264, C.woodDark);
}
// back shelf with jars
rect(56, 392, 968, 410, C.woodDark);
for (let i = 0; i < 7; i++) {
  const jx = 110 + i * 132;
  rect(jx - 30, 330, jx + 30, 392, [210, 170, 120]);
  rect(jx - 32, 318, jx + 32, 334, C.red);
  ellipse(jx, 362, 16, 16, i % 2 ? C.green : C.egg);
}

// ---- octopus: 8 arms first (behind body), each ending in a job ----
// arm paths from body centre out to tools
const arms: [number, number][][] = [
  [[430, 560], [330, 520], [250, 470], [205, 420]],   // 1 ladle to pot
  [[420, 610], [300, 620], [210, 660], [170, 720]],   // 2 towel
  [[440, 660], [360, 740], [320, 820], [330, 880]],   // 3 bowl left
  [[500, 690], [480, 790], [500, 870], [540, 905]],   // 4 scallions
  [[570, 690], [610, 790], [640, 860], [690, 890]],   // 5 egg
  [[610, 650], [710, 720], [780, 800], [820, 860]],   // 6 bowl right
  [[620, 590], [740, 570], [830, 520], [880, 460]],   // 7 chopsticks noodles
  [[600, 530], [700, 450], [790, 400], [860, 380]],   // 8 order ticket
];
for (const path of arms) {
  curve(path, 54, C.octoDark);
  curve(path, 42, C.octo);
  const [ex, ey] = path[path.length - 1];
  ellipse(ex, ey, 30, 30, C.octo);
  ellipse(ex - 8, ey - 8, 12, 12, C.octoLight);
}
// suckers along arms
for (const path of arms)
  for (let i = 1; i < path.length; i++)
    ellipse((path[i][0] + path[i - 1][0]) / 2, (path[i][1] + path[i - 1][1]) / 2 + 14, 9, 9, C.cream, 0.85);

// body / head
ellipse(512, 520, 168, 190, C.octoDark);
ellipse(512, 505, 156, 178, C.octo);
ellipse(462, 430, 62, 84, C.octoLight, 0.55);
// spots
for (const [sx, sy, sr] of [[420, 400, 16], [600, 390, 13], [640, 470, 11], [395, 500, 12]] as const)
  ellipse(sx, sy, sr, sr, C.octoDark, 0.6);
// chef headband (hachimaki) with knot + red disc
rect(360, 372, 664, 424, C.white);
rect(360, 372, 664, 386, [232, 220, 196]);
ellipse(512, 398, 26, 26, C.red);
curve([[660, 386], [716, 352], [748, 344]], 24, C.white);
curve([[660, 412], [712, 440], [742, 452]], 22, C.white);
ellipse(668, 398, 20, 20, C.white);
// focused eyes: brows angled in, pupils to the pot (left)
line(408, 452, 472, 472, 13, C.ink);
line(616, 452, 552, 472, 13, C.ink);
ellipse(446, 500, 34, 40, C.white);
ellipse(578, 500, 34, 40, C.white);
ellipse(434, 506, 16, 20, C.ink);
ellipse(566, 506, 16, 20, C.ink);
ellipse(428, 496, 6, 7, C.white);
ellipse(560, 496, 6, 7, C.white);
// determined mouth + cheek blush: small flat smile, busy not angry
curve([[480, 578], [512, 592], [544, 578]], 10, C.ink);
ellipse(404, 556, 30, 17, C.lantern2, 0.55);
ellipse(620, 556, 30, 17, C.lantern2, 0.55);
// apron
rect(428, 640, 596, 760, C.cream);
rect(428, 640, 596, 664, C.red);
ellipse(512, 712, 30, 30, C.red, 0.9);
ring(512, 712, 30, 30, 5, C.cream);

// ---- tools in the 8 hands ----
// 1 ladle over pot
line(205, 420, 150, 520, 12, C.wood);
ellipse(142, 538, 34, 22, C.steelDark);
ellipse(142, 532, 28, 16, C.broth);
// 2 towel
rect(126, 700, 214, 786, C.white);
rect(126, 700, 214, 722, C.bowlBlue);
line(146, 722, 146, 786, 5, C.bowlBlue, 0.6);
line(170, 722, 170, 786, 5, C.bowlBlue, 0.6);
// 7 chopsticks lifting noodles (right)
line(880, 460, 940, 380, 9, C.wood);
line(896, 472, 962, 402, 9, C.wood);
for (let i = 0; i < 6; i++)
  curve([[918 + i * 7, 420], [912 + i * 8, 500], [924 + i * 6, 580]], 7, C.noodle);
// 8 order ticket
rect(824, 318, 912, 396, C.white);
for (let i = 0; i < 4; i++) rect(840, 338 + i * 15, 896 - (i % 2) * 22, 346 + i * 15, C.steel);
ellipse(868, 330, 8, 8, C.red);

// ---- counter, 1 big pot, 3 bowls ----
rect(0, 760, W, H, C.wood);
rect(0, 760, W, 792, [128, 76, 46]);
for (let i = 0; i < 6; i++) line(0, 830 + i * 34, W, 830 + i * 34, 4, C.woodDark, 0.55);
// big pot left
ellipse(205, 800, 150, 42, C.steelDark);
rect(58, 716, 352, 800, C.steel);
ellipse(205, 716, 147, 40, C.steelDark);
ellipse(205, 712, 132, 34, C.broth);
for (let i = 0; i < 8; i++) ellipse(120 + i * 24, 706 + (i % 3) * 8, 13, 7, C.noodle);
ellipse(160, 700, 17, 12, C.green);
ellipse(252, 718, 17, 12, C.green);
ring(58, 756, 26, 20, 9, C.steelDark);
ring(352, 756, 26, 20, 9, C.steelDark);
// steam curls over pot
steamCurl(140, 664, 190, 0);
steamCurl(208, 656, 220, 2.1);
steamCurl(272, 664, 180, 4.2);

function bowl(cx: number, cy: number, body: RGB) {
  ellipse(cx, cy + 88, 64, 16, C.woodDark);
  for (let y = 0; y < 92; y++) {
    const wdt = 118 - Math.pow(y / 92, 1.6) * 58;
    rect(cx - wdt, cy + y, cx + wdt, cy + y + 1, body);
  }
  rect(cx - 58, cy + 88, cx + 58, cy + 100, body);
  ellipse(cx, cy, 118, 30, C.white);
  ellipse(cx, cy, 104, 24, C.broth);
  for (let i = 0; i < 7; i++) ellipse(cx - 66 + i * 22, cy - 4 + (i % 3) * 5, 15, 7, C.noodle);
  ellipse(cx - 44, cy - 8, 20, 14, C.white);           // egg white
  ellipse(cx - 44, cy - 8, 10, 8, C.egg);              // yolk
  for (let i = 0; i < 6; i++) ellipse(cx + 18 + i * 13, cy - 10 + (i % 2) * 9, 7, 7, C.green);
  ring(cx, cy + 34, 102, 28, 5, C.cream, 0.8);
  steamCurl(cx - 44, cy - 36, 120, cx * 0.01);
  steamCurl(cx + 38, cy - 36, 104, cx * 0.01 + 2.4);
}
bowl(468, 846, C.bowlBlue);
bowl(712, 868, C.bowlRed);
bowl(916, 832, C.bowlBlue);
// noodle bowl under chopsticks
bowl(928, 628, C.bowlRed);
// lower hands redrawn over the counter so jobs 2-6 read clearly:
// towel (2), serving hand (3), scallions (4), egg (5), serving hand (6)
curve([[300, 700], [240, 760], [196, 812]], 44, C.octoDark);
curve([[300, 700], [240, 760], [196, 812]], 34, C.octo);
rect(150, 792, 240, 884, C.white);
rect(150, 792, 240, 816, C.bowlBlue);
line(176, 816, 176, 884, 5, C.bowlBlue, 0.6);
line(204, 816, 204, 884, 5, C.bowlBlue, 0.6);
ellipse(196, 800, 28, 28, C.octo);
curve([[420, 760], [392, 812], [372, 852]], 42, C.octoDark);
curve([[420, 760], [392, 812], [372, 852]], 32, C.octo);
ellipse(370, 858, 27, 27, C.octo);
curve([[512, 770], [528, 820], [548, 852]], 40, C.octoDark);
curve([[512, 770], [528, 820], [548, 852]], 30, C.octo);
ellipse(552, 856, 26, 26, C.octo);
for (let i = 0; i < 7; i++) ellipse(520 + i * 10, 826 + (i % 3) * 8, 8, 8, C.green);
curve([[606, 770], [640, 818], [676, 846]], 40, C.octoDark);
curve([[606, 770], [640, 818], [676, 846]], 30, C.octo);
ellipse(682, 850, 26, 26, C.octo);
ellipse(700, 828, 24, 18, C.white);
ellipse(700, 828, 12, 10, C.egg);
curve([[700, 740], [770, 796], [826, 826]], 42, C.octoDark);
curve([[700, 740], [770, 796], [826, 826]], 32, C.octo);
ellipse(832, 830, 27, 27, C.octo);

// ---- PNG encode ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
const out = process.env.ENTRY_OUT ?? "/output/entry.png";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`wrote ${out}: ${W}x${H}, ${png.length} bytes, 8 arms, 1 pot, 3 bowls`);
