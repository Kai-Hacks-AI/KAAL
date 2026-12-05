// A fake GitHub for the Publisher Cases: it answers the few endpoints the Publisher uses and records every request.
import { createServer, type Server } from 'node:http';

export type Seen = { method: string; path: string; auth: string | undefined; body: any };
export type Fake = { origin: string; seen: Seen[]; close: () => Promise<void> };

export async function fakeGitHub(options: { appId: number; reportedAppId?: number; existingTags?: string[]; installationPermissions?: Record<string, string>; redirectTo?: string; respond?: Record<string, { status: number; json?: unknown }> }): Promise<Fake> {
  const seen: Seen[] = [];
  const server: Server = createServer((req, res) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      const body = raw ? JSON.parse(raw) : undefined;
      const path = req.url ?? '';
      seen.push({ method: req.method ?? '', path, auth: req.headers.authorization, body });
      if (options.redirectTo) { res.writeHead(307, { location: options.redirectTo + path }); return res.end(); }
      const send = (status: number, json: unknown) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(json)); };
      const forced = options.respond?.[`${req.method} ${path}`];
      if (forced) return send(forced.status, forced.json ?? { message: 'forced' });
      if (req.method === 'GET' && path === '/app') return send(200, { id: options.reportedAppId ?? options.appId });
      if (req.method === 'GET' && path === '/repos/o/r/installation') return send(200, { id: 7, app_id: options.appId, permissions: options.installationPermissions ?? { contents: 'write', metadata: 'read' } });
      if (req.method === 'POST' && path === '/app/installations/7/access_tokens') return send(201, { token: 'ghs_fake', permissions: body?.permissions ?? {}, repository_selection: 'selected', expires_at: new Date(Date.now() + 3_000_000).toISOString() });
      const ref = path.match(/^\/repos\/o\/r\/git\/ref\/tags\/(.+)$/);
      if (req.method === 'GET' && ref) return (options.existingTags ?? []).includes(decodeURIComponent(ref[1]!)) ? send(200, { ref: `refs/tags/${ref[1]}` }) : send(404, { message: 'Not Found' });
      if (req.method === 'POST' && path === '/repos/o/r/git/refs') return send(201, { ref: body.ref, object: { sha: body.sha } });
      return send(404, { message: 'Not Found' });
    });
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  const port = (server.address() as { port: number }).port;
  return { origin: `http://127.0.0.1:${port}`, seen, close: () => new Promise<void>((ok) => { server.close(() => ok()); server.closeAllConnections(); }) };
}
