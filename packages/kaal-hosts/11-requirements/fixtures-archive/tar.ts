// Builds small tarballs for the archive Cases, byte by byte, so a hostile entry (`..`, absolute, links, special files) can be made on any operating system without a tar program.
import { gzipSync } from 'node:zlib';

export type Spec = { path: string; type?: '0' | '1' | '2' | '3' | '5' | 'x'; data?: string | Buffer; linkTarget?: string; mode?: number };

function header(name: string, type: string, size: number, linkTarget: string, mode: number): Buffer {
  const h = Buffer.alloc(512);
  h.write(name, 0, 100, 'utf8');
  h.write(mode.toString(8).padStart(7, '0') + '\0', 100);
  h.write('0000000\0', 108); h.write('0000000\0', 116);
  h.write(size.toString(8).padStart(11, '0') + '\0', 124);
  h.write('00000000000\0', 136);
  h.write('        ', 148);
  h.write(type, 156);
  h.write(linkTarget, 157, 100, 'utf8');
  h.write('ustar\0', 257); h.write('00', 263);
  let sum = 0; for (const b of h) sum += b;
  h.write(sum.toString(8).padStart(6, '0') + '\0 ', 148);
  return h;
}
const padded = (b: Buffer): Buffer => Buffer.concat([b, Buffer.alloc((512 - (b.length % 512)) % 512)]);

export function tar(specs: Spec[]): Buffer {
  const parts: Buffer[] = [];
  for (const s of specs) {
    const data = s.data === undefined ? Buffer.alloc(0) : Buffer.from(s.data);
    const type = s.type ?? (s.path.endsWith('/') ? '5' : '0');
    parts.push(header(s.path, type, type === '0' || type === 'x' ? data.length : 0, s.linkTarget ?? '', s.mode ?? (type === '5' ? 0o755 : 0o644)));
    if (type === '0' || type === 'x') parts.push(padded(data));
  }
  parts.push(Buffer.alloc(1024));
  return Buffer.concat(parts);
}
export const tarball = (specs: Spec[]): Buffer => gzipSync(tar(specs));
