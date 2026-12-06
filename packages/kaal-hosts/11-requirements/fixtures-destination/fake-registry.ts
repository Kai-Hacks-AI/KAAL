// A fake npm registry for the destination Cases: it answers the packument and the tarball and records every request.
import { createServer, type Server } from 'node:http';

export type Seen = { method: string; path: string; auth: string | undefined };
export type Fake = { origin: string; seen: Seen[]; close: () => Promise<void> };
export type Version = { integrity?: string; tarball?: Buffer };

// `packages` maps a package name to its versions and dist-tags. `respond` forces a status/body for one path.
export async function fakeRegistry(options: { packages: Record<string, { versions: Record<string, Version>; tags?: Record<string, string> }>; respond?: Record<string, { status: number; body?: unknown }>; renameTo?: string }): Promise<Fake> {
  const seen: Seen[] = [];
  const server: Server = createServer((req, res) => {
    const path = req.url ?? '';
    seen.push({ method: req.method ?? '', path, auth: req.headers.authorization });
    const send = (status: number, body: unknown, type = 'application/json') => { res.writeHead(status, { 'content-type': type }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
    const forced = options.respond?.[`${req.method} ${path}`];
    if (forced) return send(forced.status, forced.body ?? { error: 'forced' });
    const bytes = path.match(/^\/-\/tarball\/(.+)\/(.+)$/);
    if (req.method === 'GET' && bytes) {
      const v = options.packages[decodeURIComponent(bytes[1]!)]?.versions[decodeURIComponent(bytes[2]!)];
      return v?.tarball ? send(200, v.tarball, 'application/octet-stream') : send(404, { error: 'Not found' });
    }
    const name = decodeURIComponent(path.slice(1));
    const pkg = options.packages[name];
    if (req.method !== 'GET' || !pkg) return send(404, { error: 'Not found' });
    const origin = `http://${req.headers.host}`;
    const versions = Object.fromEntries(Object.entries(pkg.versions).map(([v, d]) => [v, { name: options.renameTo ?? name, version: v, dist: { ...(d.integrity ? { integrity: d.integrity } : {}), tarball: `${origin}/-/tarball/${encodeURIComponent(name)}/${encodeURIComponent(v)}` } }]));
    return send(200, { name: options.renameTo ?? name, 'dist-tags': pkg.tags ?? {}, versions });
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  const port = (server.address() as { port: number }).port;
  return { origin: `http://127.0.0.1:${port}`, seen, close: () => new Promise<void>((ok) => { server.close(() => ok()); server.closeAllConnections(); }) };
}
