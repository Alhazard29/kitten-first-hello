// First Hello: a tiny calico kitten touches noses with a garden snail.
// Copies the committed picture kitten.png, byte for byte, to entry.png
// inside MAKEFUN_OUTPUT_DIR (default /output). No network, clock or
// randomness: two runs write the same bytes.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_BYTES = 1_048_576; // gate: at most 1 MiB
const MAX_SIDE = 1024; // gate: at most 1024 by 1024 pixels
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_END = Buffer.from([0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]); // "IEND" + its CRC

// Throws unless the bytes are a whole PNG inside the gate's caps.
function checkPicture(bytes: Buffer): void {
  if (bytes.length < 57) throw new Error("picture is empty or too short to be a PNG");
  if (bytes.length > MAX_BYTES) throw new Error(`picture is ${bytes.length} bytes, over the ${MAX_BYTES} cap`);
  if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) throw new Error("picture does not start with the PNG signature");
  if (bytes.toString("latin1", 12, 16) !== "IHDR") throw new Error("picture has no IHDR header chunk");
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width < 1 || height < 1 || width > MAX_SIDE || height > MAX_SIDE) {
    throw new Error(`picture is ${width} by ${height}, outside 1..${MAX_SIDE} a side`);
  }
  if (!bytes.subarray(bytes.length - 8).equals(PNG_END)) throw new Error("picture is cut short: no IEND at its end");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const picture = readFileSync(join(import.meta.dirname, "kitten.png"));
checkPicture(picture);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), picture);
