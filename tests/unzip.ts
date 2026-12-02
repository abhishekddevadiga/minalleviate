import { inflateRawSync, crc32 } from "node:zlib";
import { expect } from "@playwright/test";

/** The files in a zip written by lib/xlsx.ts, read back from the local headers. */
export function unzip(buf: Buffer): Record<string, string> {
  const out: Record<string, string> = {};
  for (let at = 0; buf.readUInt32LE(at) === 0x04034b50; ) {
    const size = buf.readUInt32LE(at + 18);
    const nameLen = buf.readUInt16LE(at + 26);
    const name = buf.subarray(at + 30, at + 30 + nameLen).toString();
    const data = inflateRawSync(buf.subarray(at + 30 + nameLen, at + 30 + nameLen + size));
    expect(crc32(data), `crc of ${name}`).toBe(buf.readUInt32LE(at + 14));
    out[name] = data.toString();
    at += 30 + nameLen + size;
  }
  return out;
}
