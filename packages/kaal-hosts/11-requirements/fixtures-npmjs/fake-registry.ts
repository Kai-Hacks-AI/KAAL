// A fake npm registry: serves package documents and tarballs from memory and records every request.
import { createHash } from 'node:crypto';
import { createServer, type Server } from 'node:http';

export type Version = { bytes: Buffer; statedIntegrity?: string | null; statedShasum?: string | null; tarballOrigin?: string; extra?: Record<string, unknown>; attestations?: unknown };
export type Options = {
  packages?: Record<string, { versions: Record<string, Version>; distTags?: Record<string, string>; time?: Record<string, string> }>;
  status?: Record<string, number>; // path -> forced status
  raw?: Record<string, string>; // path -> non-JSON body
};
export type Fake = { origin: string; seen: { method: string; path: string }[]; close: () => Promise<void> };

export const sri = (bytes: Buffer): string => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;

export async function fakeRegistry(options: Options): Promise<Fake> {
  const seen: Fake['seen'] = [];
  const server: Server = createServer((req, res) => {
    const path = req.url ?? '';
    seen.push({ method: req.method ?? '', path });
    const send = (status: number, body: string | Buffer, type = 'application/json') => { res.writeHead(status, { 'content-type': type }); res.end(body); };
    if (options.status?.[path] !== undefined) return send(options.status[path]!, JSON.stringify({ error: 'forced' }));
    if (options.raw?.[path] !== undefined) return send(200, options.raw[path]!, 'text/html');
    if (path.startsWith('/-/') && path.endsWith('.tgz')) {
      const rest = path.slice(3, -4);
      const cut = rest.lastIndexOf('/');
      const pkg = cut < 0 ? undefined : options.packages?.[decodeURIComponent(rest.slice(0, cut))];
      const file = cut < 0 ? '' : decodeURIComponent(rest.slice(cut + 1));
      const found = Object.entries(pkg?.versions ?? {}).find(([v]) => file.endsWith(`-${v}`));
      return found ? send(200, found[1].bytes, 'application/octet-stream') : send(404, '{}');
    }
    const name = decodeURIComponent(path.slice(1));
    const pkg = options.packages?.[name];
    if (!pkg) return send(404, JSON.stringify({ error: 'Not found' }));
    const origin = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
    const versions = Object.fromEntries(Object.entries(pkg.versions).map(([v, x]) => [v, {
      name, version: v,
      ...(x.extra ?? {}),
      dist: {
        ...(x.attestations === undefined ? {} : { attestations: x.attestations }),
        tarball: `${x.tarballOrigin ?? origin}/-/${encodeURIComponent(name)}/${name.split('/').pop()}-${v}.tgz`,
        ...(x.statedIntegrity === null ? {} : { integrity: x.statedIntegrity ?? sri(x.bytes) }),
        ...(x.statedShasum === null ? {} : { shasum: x.statedShasum ?? createHash('sha1').update(x.bytes).digest('hex') }),
      },
    }]));
    return send(200, JSON.stringify({ name, versions, 'dist-tags': pkg.distTags ?? {}, time: pkg.time ?? {} }));
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  const port = (server.address() as { port: number }).port;
  return { origin: `http://127.0.0.1:${port}`, seen, close: () => new Promise<void>((ok) => { server.close(() => ok()); server.closeAllConnections(); }) };
}
