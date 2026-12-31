// QR codes, made here: a service that makes them would have to be told what they
// say, and an invite is nobody else's business. Pure, no imports.
//
// Enough of ISO/IEC 18004 for a link: bytes, error correction M (15 % can be
// unreadable) and up to version 10, 213 characters.

/** [error correction per block, [blocks, data in each], …] of versions 1 to 10. */
const BLOCKS: readonly (readonly [number, ...(readonly [number, number])[]])[] = [
  [10, [1, 16]],
  [16, [1, 28]],
  [26, [1, 44]],
  [18, [2, 32]],
  [24, [2, 43]],
  [16, [4, 27]],
  [18, [4, 31]],
  [22, [2, 38], [2, 39]],
  [22, [3, 36], [2, 37]],
  [26, [4, 43], [1, 44]],
];
/** The middles of the small squares, besides 6. */
const ALIGNED = [[], [18], [22], [26], [30], [34], [22, 38], [24, 42], [26, 46], [28, 50]] as const;
const FORMAT_M = 0;

// ── Reed–Solomon, in GF(2⁸) ─────────────────────────────────────────────────

const EXP: number[] = [];
const LOG: number[] = [];
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x;
  LOG[x] = i;
  x = (x << 1) ^ (x & 128 ? 0x11d : 0);
}
const times = (a: number, b: number) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

/** The [n] bytes that correct errors in [data]. */
function correction(data: number[], n: number): number[] {
  let divisor = [1];
  for (let i = 0; i < n; i++) {
    divisor = [...divisor, 0].map((c, j) => c ^ times(divisor[j - 1] ?? 0, EXP[i]));
  }
  const rest = [...data, ...Array<number>(n).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const factor = rest[i];
    divisor.forEach((c, j) => (rest[i + j] ^= times(c, factor)));
  }
  return rest.slice(data.length);
}

/** Everything a code of this [version] carries, in the order it is drawn. */
function codewords(bytes: Uint8Array, version: number): number[] {
  const [ecc, ...groups] = BLOCKS[version - 1];
  const capacity = groups.reduce((sum, [blocks, size]) => sum + blocks * size, 0);
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  push(4, 4); // bytes
  push(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((byte) => push(byte, 8));
  push(0, Math.min(4, capacity * 8 - bits.length));
  push(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacity * 8; pad ^= 0xec ^ 0x11) push(pad, 8);

  const data = Array.from({ length: capacity }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(""), 2));
  const blocks = groups.flatMap(([count, size]) => Array.from({ length: count }, () => data.splice(0, size)));
  const checks = blocks.map((block) => correction(block, ecc));
  const inTurns = (lists: number[][]) =>
    Array.from({ length: Math.max(...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((l) => l[i] ?? [])).flat();
  return [...inTurns(blocks), ...inTurns(checks)];
}

// ── Drawing ─────────────────────────────────────────────────────────────────

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** [value] followed by the bits that check it. */
function checked(value: number, bits: number, divisor: number) {
  let rest = value << bits;
  for (let i = 31; i >= bits; i--) if ((rest >>> i) & 1) rest ^= divisor << (i - bits);
  return (value << bits) | rest;
}

type Modules = (boolean | undefined)[][];

/** The squares, corners and lines that are the same in every code of a version. */
function frame(version: number): Modules {
  const size = version * 4 + 17;
  const modules: Modules = Array.from({ length: size }, () => Array<boolean | undefined>(size).fill(undefined));
  const set = (x: number, y: number, dark: boolean) => {
    if (x >= 0 && y >= 0 && x < size && y < size) modules[y][x] = dark;
  };
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  const square = (cx: number, cy: number, reach: number, light: readonly number[]) => {
    for (let dy = -reach; dy <= reach; dy++) {
      for (let dx = -reach; dx <= reach; dx++) {
        set(cx + dx, cy + dy, !light.includes(Math.max(Math.abs(dx), Math.abs(dy))));
      }
    }
  };
  const middles = [6, ...ALIGNED[version - 1]];
  for (const y of middles) {
    for (const x of middles) {
      const corner = (x === 6 && (y === 6 || y === size - 7)) || (x === size - 7 && y === 6);
      if (!corner && middles.length > 1) square(x, y, 2, [1]);
    }
  }
  for (const [x, y] of [[3, 3], [size - 4, 3], [3, size - 4]]) square(x, y, 4, [2, 4]);
  if (version >= 7) {
    const bits = checked(version, 12, 0x1f25);
    for (let i = 0; i < 18; i++) {
      const [a, b] = [size - 11 + (i % 3), Math.floor(i / 3)];
      set(a, b, ((bits >> i) & 1) === 1);
      set(b, a, ((bits >> i) & 1) === 1);
    }
  }
  return modules;
}

/** Writes which mask was used, twice. */
function format(modules: Modules, mask: number) {
  const size = modules.length;
  const bits = checked((FORMAT_M << 3) | mask, 10, 0x537) ^ 0x5412;
  for (let i = 0; i < 15; i++) {
    const dark = ((bits >> i) & 1) === 1;
    const near = i < 6 ? i : i < 8 ? i + 1 : 14 - i;
    if (i < 8) modules[near][8] = dark;
    else modules[8][i === 8 ? 7 : near] = dark;
    if (i < 8) modules[8][size - 1 - i] = dark;
    else modules[size - 15 + i][8] = dark;
  }
  modules[size - 8][8] = true;
}

/** How hard it is to read: long lines, blocks, lookalikes of a corner, too much of one colour. */
function penalty(modules: Modules) {
  const size = modules.length;
  const lines = [...modules, ...modules.map((_, x) => modules.map((row) => row[x]))].map((line) =>
    line.map((dark) => (dark ? "1" : "0")).join(""),
  );
  let score = 0;
  for (const line of lines) {
    for (const run of line.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2;
    for (const lookalike of ["10111010000", "00001011101"]) {
      for (let at = line.indexOf(lookalike); at >= 0; at = line.indexOf(lookalike, at + 1)) score += 40;
    }
  }
  let dark = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (modules[y][x]) dark++;
      if (x && y && [modules[y - 1][x], modules[y][x - 1], modules[y - 1][x - 1]].every((m) => m === modules[y][x])) score += 3;
    }
  }
  return score + 10 * Math.floor(Math.abs((dark * 20) / (size * size) - 10));
}

/** The QR code of [text]: true is dark. Row by row, without the margin. */
export function qrModules(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const version = 1 + BLOCKS.findIndex(([, ...groups], i) =>
    groups.reduce((sum, [blocks, size]) => sum + blocks * size, 0) >= bytes.length + (i < 9 ? 2 : 3));
  if (version === 0) throw new RangeError(`too long for a QR code: ${bytes.length} bytes`);

  const blank = frame(version);
  format(blank, 0); // these places are taken, whatever the mask
  const size = blank.length;
  const bits = codewords(bytes, version).flatMap((byte) => Array.from({ length: 8 }, (_, i) => (byte >> (7 - i)) & 1));
  const free: [number, number][] = [];
  for (let right = size - 1, up = true; right > 0; right -= right === 8 ? 3 : 2, up = !up) {
    for (let i = 0; i < size; i++) {
      const y = up ? size - 1 - i : i;
      for (const x of [right, right - 1]) if (blank[y][x] === undefined) free.push([x, y]);
    }
  }
  const drawn = MASKS.map((mask, which) => {
    const modules = blank.map((row) => [...row]);
    free.forEach(([x, y], i) => (modules[y][x] = (bits[i] ?? 0) === 1 !== mask(x, y)));
    format(modules, which);
    return modules as boolean[][];
  });
  const scores = drawn.map(penalty);
  return drawn[scores.indexOf(Math.min(...scores))];
}

/** Light all around, as wide as four squares: without it phones don't find the code. */
export const QR_MARGIN = 4;

/** The dark squares of the code of [text] as one SVG path, in a square of [size], margin included. */
export function qrPath(text: string): { size: number; d: string } {
  const modules = qrModules(text);
  const d = modules.flatMap((row, y) => {
    const runs: string[] = [];
    for (let x = 0; x < row.length; x++) {
      if (!row[x] || row[x - 1]) continue;
      let length = 1;
      while (row[x + length]) length++;
      runs.push(`M${x + QR_MARGIN} ${y + QR_MARGIN}h${length}v1h-${length}z`);
    }
    return runs;
  });
  return { size: modules.length + 2 * QR_MARGIN, d: d.join("") };
}
