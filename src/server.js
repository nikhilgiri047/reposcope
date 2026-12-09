import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseGitLog, analyze, contributorImpact, demoLog } from './repo/engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATIC = path.resolve(__dirname, '..', 'static');

function send(res, status, body, type = 'application/json') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', c => { data += c; if (data.length > 20_000_000) reject(new Error('too large')); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { resolve({ log: data }); } });
    req.on('error', reject);
  });
}
function serveStatic(req, res) {
  let url = req.url.split('?')[0];
  if (url === '/') url = '/index.html';
  const filePath = path.join(STATIC, url);
  if (!filePath.startsWith(STATIC)) { send(res, 403, 'forbidden', 'text/plain'); return; }
  fs.readFile(filePath, (err, buf) => {
    if (err) { send(res, 404, 'not found', 'text/plain'); return; }
    const ext = path.extname(filePath).toLowerCase();
    const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
    res.end(buf);
  });
}

function getCommits(b) {
  if (Array.isArray(b.commits)) return b.commits;
  if (b.log) { const p = parseGitLog(b.log); return p.commits; }
  return null;
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const url = req.url.split('?')[0];
    try {
      if (url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      if (url === '/api/health' && req.method === 'GET') return send(res, 200, { status: 'ok', version: '1.0.0' });
      if (url === '/api/demo' && req.method === 'GET') return send(res, 200, { commits: demoLog() });
      if (url === '/api/analyze' && req.method === 'POST') {
        const b = await readBody(req);
        let commits = getCommits(b);
        if (!commits) { const p = parseGitLog(b.text || ''); if (p.error) return send(res, 200, p); commits = p.commits; }
        const r = analyze(commits);
        return send(res, 200, r);
      }
      if (url === '/api/impact' && req.method === 'POST') {
        const b = await readBody(req);
        let commits = getCommits(b);
        if (!commits) { const p = parseGitLog(b.text || ''); if (p.error) return send(res, 200, p); commits = p.commits; }
        return send(res, 200, contributorImpact(commits, b.author));
      }
      return serveStatic(req, res);
    } catch (e) {
      return send(res, 500, { error: e.message });
    }
  });
}
export function start(port = 8100, host = '127.0.0.1') {
  const server = createServer();
  server.listen(port, host, () => console.log(`RepoScope listening on http://${host}:${port}`));
  return server;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const port = parseInt(process.env.PORT || '', 10) || 8100;
  start(port);
}
