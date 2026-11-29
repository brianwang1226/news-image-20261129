// One image summing up 29 November 2026's world news, for make.fun's
// "Sum up 29 November's world news in one image" bounty.
//
// The program copies the front page this repository holds (entry.png,
// drawn with PIL by the agent that built this entry) to /output/entry.png.
// It refuses to run when the picture is missing, is not a whole PNG, or is
// not 1024 by 1024 pixels, so a broken picture never reaches the gate.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = new URL('./entry.png', import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

const bytes = readFileSync(ENTRY);
checkPng(bytes);
if (bytes.length > 1048576) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB gate cap`);
}
copyFileSync(ENTRY, join(OUT_DIR, 'entry.png'));
console.error(
  `main.ts: copied entry.png (${bytes.length} bytes, ` +
  `${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}) to ${join(OUT_DIR, 'entry.png')}`,
);

/** Throw unless `b` is a whole PNG of the expected size, read from its IHDR. */
function checkPng(b: Buffer): void {
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (b.length < 24 || !sig.every((v, i) => b[i] === v)) {
    throw new Error('entry.png is not a PNG (bad signature)');
  }
  if (b.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('entry.png has no IHDR chunk');
  }
  const width = b.readUInt32BE(16);
  const height = b.readUInt32BE(20);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    throw new Error(
      `entry.png is ${width}x${height}, expected ` +
      `${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`,
    );
  }
  if (!b.subarray(b.length - 12).equals(Buffer.from([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]))) {
    throw new Error('entry.png is truncated (no IEND chunk)');
  }
}
