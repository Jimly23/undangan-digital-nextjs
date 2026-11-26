/**
 * Pure TypeScript ISO/IEC 18004 QR Code Matrix Generator (Error Correction Level M, Versions 1-10).
 * Zero external dependencies — generates scannable QR matrices for check-in tokens.
 */

interface VersionSpec {
  version: number;
  size: number;
  dataCodewords: number;
  eccPerBlock: number;
  blocks: [number, number][]; // [count, dataCodewordsPerBlock]
  alignCenters: number[];
  remainderBits: number;
}

const VERSIONS_M: VersionSpec[] = [
  { version: 1, size: 21, dataCodewords: 16, eccPerBlock: 10, blocks: [[1, 16]], alignCenters: [], remainderBits: 0 },
  { version: 2, size: 25, dataCodewords: 28, eccPerBlock: 16, blocks: [[1, 28]], alignCenters: [6, 18], remainderBits: 7 },
  { version: 3, size: 29, dataCodewords: 44, eccPerBlock: 26, blocks: [[1, 44]], alignCenters: [6, 22], remainderBits: 7 },
  { version: 4, size: 33, dataCodewords: 64, eccPerBlock: 18, blocks: [[2, 32]], alignCenters: [6, 26], remainderBits: 7 },
  { version: 5, size: 37, dataCodewords: 86, eccPerBlock: 24, blocks: [[2, 43]], alignCenters: [6, 30], remainderBits: 7 },
  { version: 6, size: 41, dataCodewords: 108, eccPerBlock: 16, blocks: [[4, 27]], alignCenters: [6, 34], remainderBits: 7 },
  { version: 7, size: 45, dataCodewords: 124, eccPerBlock: 18, blocks: [[4, 31]], alignCenters: [6, 22, 38], remainderBits: 0 },
  { version: 8, size: 49, dataCodewords: 154, eccPerBlock: 22, blocks: [[2, 38], [2, 39]], alignCenters: [6, 24, 42], remainderBits: 0 },
  { version: 9, size: 53, dataCodewords: 182, eccPerBlock: 22, blocks: [[3, 36], [2, 37]], alignCenters: [6, 26, 46], remainderBits: 0 },
  { version: 10, size: 57, dataCodewords: 216, eccPerBlock: 26, blocks: [[4, 43], [1, 44]], alignCenters: [6, 28, 50], remainderBits: 0 },
];

// GF(256) with primitive polynomial 0x11D
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data: number[], eccCount: number): number[] {
  const gen = rsGeneratorPoly(eccCount);
  const res = new Array(eccCount).fill(0);
  for (const byte of data) {
    const factor = byte ^ res[0];
    res.shift();
    res.push(0);
    for (let i = 0; i < eccCount; i++) {
      res[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return res;
}

function appendBits(bits: number[], value: number, length: number): void {
  for (let i = length - 1; i >= 0; i--) {
    bits.push((value >>> i) & 1);
  }
}

function encodeDataBits(bytes: Uint8Array, spec: VersionSpec): number[] {
  const bits: number[] = [];
  // Byte mode indicator (0100)
  appendBits(bits, 0b0100, 4);
  // Character count indicator (8 bits for V1-V9, 16 bits for V10+)
  const ccLen = spec.version <= 9 ? 8 : 16;
  appendBits(bits, bytes.length, ccLen);
  for (const b of bytes) {
    appendBits(bits, b, 8);
  }

  const maxBits = spec.dataCodewords * 8;
  const termLen = Math.min(4, maxBits - bits.length);
  appendBits(bits, 0, termLen);

  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  let padIdx = 0;
  const padBytes = [0xec, 0x11];
  while (bits.length < maxBits) {
    appendBits(bits, padBytes[padIdx % 2], 8);
    padIdx++;
  }

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let val = 0;
    for (let j = 0; j < 8; j++) {
      val = (val << 1) | bits[i + j];
    }
    codewords.push(val);
  }

  // Split into RS blocks and interleave
  const dataBlocks: number[][] = [];
  const eccBlocks: number[][] = [];
  let offset = 0;
  for (const [count, blockDataLen] of spec.blocks) {
    for (let b = 0; b < count; b++) {
      const slice = codewords.slice(offset, offset + blockDataLen);
      offset += blockDataLen;
      dataBlocks.push(slice);
      eccBlocks.push(rsComputeEcc(slice, spec.eccPerBlock));
    }
  }

  const finalCodewords: number[] = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) finalCodewords.push(block[i]);
    }
  }
  for (let i = 0; i < spec.eccPerBlock; i++) {
    for (const block of eccBlocks) {
      finalCodewords.push(block[i]);
    }
  }

  const outBits: number[] = [];
  for (const cw of finalCodewords) {
    appendBits(outBits, cw, 8);
  }
  for (let i = 0; i < spec.remainderBits; i++) {
    outBits.push(0);
  }
  return outBits;
}

function drawFinder(grid: number[][], isFunction: boolean[][], row: number, col: number): void {
  const size = grid.length;
  for (let dy = -1; dy <= 7; dy++) {
    for (let dx = -1; dx <= 7; dx++) {
      const y = row + dy;
      const x = col + dx;
      if (y < 0 || y >= size || x < 0 || x >= size) continue;
      const inOuter = dy >= 0 && dy <= 6 && dx >= 0 && dx <= 6;
      const isDark =
        inOuter &&
        (dy === 0 || dy === 6 || dx === 0 || dx === 6 || (dy >= 2 && dy <= 4 && dx >= 2 && dx <= 4));
      grid[y][x] = isDark ? 1 : 0;
      isFunction[y][x] = true;
    }
  }
}

function drawAlignment(grid: number[][], isFunction: boolean[][], cy: number, cx: number): void {
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const dist = Math.max(Math.abs(dy), Math.abs(dx));
      grid[cy + dy][cx + dx] = dist !== 1 ? 1 : 0;
      isFunction[cy + dy][cx + dx] = true;
    }
  }
}

function computeFormatBits(mask: number): number {
  // Error correction level M = 0b00
  const data = (0b00 << 3) | mask;
  let rem = data << 10;
  for (let i = 4; i >= 0; i--) {
    if ((rem >>> (i + 10)) & 1) {
      rem ^= 0x537 << i;
    }
  }
  return ((data << 10) | rem) ^ 0x5412;
}

function computeVersionBits(version: number): number {
  let rem = version << 12;
  for (let i = 5; i >= 0; i--) {
    if ((rem >>> (i + 12)) & 1) {
      rem ^= 0x1f25 << i;
    }
  }
  return (version << 12) | rem;
}

function applyFormatAndVersion(grid: number[][], isFunction: boolean[][], version: number, mask: number): void {
  const size = grid.length;
  const fmt = computeFormatBits(mask);

  for (let i = 0; i <= 5; i++) {
    const bit = (fmt >>> i) & 1;
    grid[8][i] = bit;
    isFunction[8][i] = true;
  }
  grid[8][7] = (fmt >>> 6) & 1;
  isFunction[8][7] = true;
  grid[8][8] = (fmt >>> 7) & 1;
  isFunction[8][8] = true;
  grid[7][8] = (fmt >>> 8) & 1;
  isFunction[7][8] = true;
  for (let i = 9; i < 15; i++) {
    const bit = (fmt >>> i) & 1;
    grid[14 - i][8] = bit;
    isFunction[14 - i][8] = true;
  }

  for (let i = 0; i < 8; i++) {
    const bit = (fmt >>> i) & 1;
    grid[size - 1 - i][8] = bit;
    isFunction[size - 1 - i][8] = true;
  }
  for (let i = 8; i < 15; i++) {
    const bit = (fmt >>> i) & 1;
    grid[8][size - 15 + i] = bit;
    isFunction[8][size - 15 + i] = true;
  }
  grid[size - 8][8] = 1;
  isFunction[size - 8][8] = true;

  if (version >= 7) {
    const vBits = computeVersionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >>> i) & 1;
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      grid[a][b] = bit;
      isFunction[a][b] = true;
      grid[b][a] = bit;
      isFunction[b][a] = true;
    }
  }
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return false;
  }
}

function penaltyScore(grid: number[][]): number {
  const size = grid.length;
  let score = 0;

  // Rule 1: 5+ consecutive modules in row/col
  for (let r = 0; r < size; r++) {
    let runColor = grid[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (grid[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = grid[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c++) {
    let runColor = grid[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (grid[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = grid[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = grid[r][c];
      if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  // Rule 4: dark ratio
  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 1) dark++;
    }
  }
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;

  return score;
}

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const spec = VERSIONS_M.find((v) => {
    const headerBits = 4 + (v.version <= 9 ? 8 : 16);
    return headerBits + bytes.length * 8 <= v.dataCodewords * 8;
  });

  if (!spec) {
    throw new Error('QR payload exceeds supported length');
  }

  const size = spec.size;
  const grid = Array.from({ length: size }, () => new Array(size).fill(0));
  const isFunction = Array.from({ length: size }, () => new Array(size).fill(false));

  drawFinder(grid, isFunction, 0, 0);
  drawFinder(grid, isFunction, 0, size - 7);
  drawFinder(grid, isFunction, size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    const val = i % 2 === 0 ? 1 : 0;
    grid[6][i] = val;
    isFunction[6][i] = true;
    grid[i][6] = val;
    isFunction[i][6] = true;
  }

  for (const r of spec.alignCenters) {
    for (const c of spec.alignCenters) {
      if (isFunction[r][c]) continue;
      drawAlignment(grid, isFunction, r, c);
    }
  }

  // Reserve format/version cells before data placement
  applyFormatAndVersion(grid, isFunction, spec.version, 0);

  const bits = encodeDataBits(bytes, spec);
  let bitIdx = 0;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let i = 0; i < size; i++) {
      const r = upward ? size - 1 - i : i;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (!isFunction[r][c]) {
          grid[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
        }
      }
    }
    upward = !upward;
  }

  let bestMask = 0;
  let bestScore = Infinity;
  let bestGrid = grid;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = grid.map((row) => [...row]);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunction[r][c] && maskCondition(mask, r, c)) {
          candidate[r][c] ^= 1;
        }
      }
    }
    applyFormatAndVersion(candidate, isFunction, spec.version, mask);
    const score = penaltyScore(candidate);
    if (score < bestScore) {
      bestScore = score;
      bestMask = mask;
      bestGrid = candidate;
    }
  }

  void bestMask;
  return bestGrid.map((row) => row.map((cell) => cell === 1));
}
