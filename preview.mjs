#!/usr/bin/env node
// ORBIT 12 local static preview. Uses only Node.js built-ins.
import { createServer } from 'node:http';
import { createReadStream, existsSync, realpathSync } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { dirname, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const bundle = dirname(fileURLToPath(import.meta.url));
const dashboard = bundle;
const host = '127.0.0.1';
let port = 8765;
let shouldOpen = true;

function usage() {
  console.log('Usage: node preview.mjs [--port 8765] [--no-open]');
  console.log('The preview listens only on your own computer (127.0.0.1).');
}

for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (arg === '--no-open') shouldOpen = false;
  else if (arg === '--port') {
    const value = process.argv[++i];
    if (!value || !/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 65535) {
      console.error('Choose a port number between 1 and 65535.');
      process.exit(1);
    }
    port = Number(value);
  } else if (arg === '--help' || arg === '-h') {
    usage();
    process.exit(0);
  } else {
    console.error(`Unknown option: ${arg}`);
    usage();
    process.exit(1);
  }
}

if (!existsSync(resolve(dashboard, 'index.html')) || !existsSync(resolve(bundle, 'index.html'))) {
  console.error('The preview files are incomplete. Extract the whole ZIP first, then open START_ORBIT_PREVIEW.cmd from the extracted folder.');
  process.exit(1);
}
const dashboardRoot = realpathSync(dashboard);
const landing = realpathSync(resolve(bundle, 'index.html'));
const baseURL = `http://${host}:${port}`;
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.vtt': 'text/vtt; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4',
  '.webm': 'video/webm', '.mov': 'video/quicktime', '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream', '.pdf': 'application/pdf'
};
const policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob: https:; connect-src 'self' https:; font-src 'self' data:; worker-src 'self' blob:; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'self'";

function headers(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // Local static files only; existing industry demos include inline scripts.
}

function textResponse(req, res, status, message, extra = {}) {
  const body = Buffer.from(message + '\n');
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', 'Content-Length': body.length, ...extra });
  res.end(req.method === 'HEAD' ? undefined : body);
}

// One byte range is sufficient for native video playback and chapter seeking.
function rangeFor(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(String(header).trim());
  if (!match || (!match[1] && !match[2]) || size === 0) return false;
  let start, end;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return false;
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : size - 1;
    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || end < start) return false;
    end = Math.min(end, size - 1);
  }
  return { start, end };
}

async function sendFile(req, res, file) {
  const info = await stat(file);
  if (!info.isFile()) return textResponse(req, res, 404, 'File not found.');
  const range = rangeFor(req.headers.range, info.size);
  if (range === false) return textResponse(req, res, 416, 'Requested range is unavailable.', { 'Content-Range': `bytes */${info.size}` });
  const start = range ? range.start : 0;
  const end = range ? range.end : info.size - 1;
  res.setHeader('Content-Type', mime[extname(file).toLowerCase()] || 'application/octet-stream');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Length', range ? end - start + 1 : info.size);
  if (range) res.setHeader('Content-Range', `bytes ${start}-${end}/${info.size}`);
  res.writeHead(range ? 206 : 200);
  if (req.method === 'HEAD' || info.size === 0) return res.end();
  const stream = createReadStream(file, { start, end });
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
}

const server = createServer(async (req, res) => {
  headers(res);
  if (!['GET', 'HEAD'].includes(req.method)) return textResponse(req, res, 405, 'Only GET and HEAD are supported.', { Allow: 'GET, HEAD' });
  try {
    const url = new URL(req.url, baseURL);
    const path = decodeURIComponent(url.pathname);
    if (path.includes('\0') || path.includes('\\')) return textResponse(req, res, 400, 'Invalid path.');
    if (path === '/favicon.ico') { res.writeHead(204); return res.end(); }
    const resource = path.replace(/^\/+/, '');
    if (resource.split('/').some(part => part === '..' || part.startsWith('.'))) return textResponse(req,res,404,'File not found.');
    let file = await realpath(resolve(dashboardRoot,resource));
    if ((await stat(file)).isDirectory()) {
      if (!path.endsWith('/')) {res.writeHead(308,{Location:path+'/'+url.search});return res.end();}
      file=await realpath(resolve(file,'index.html'));
    }
    const within = relative(dashboardRoot, file);
    if (isAbsolute(within) || within === '..' || within.startsWith('..' + sep)) return textResponse(req, res, 404, 'File not found.');
    return await sendFile(req, res, file);
  } catch (error) {
    if (res.headersSent) return res.destroy();
    const status = error instanceof URIError ? 400 : error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500;
    textResponse(req, res, status, status === 400 ? 'Invalid URL.' : status === 404 ? 'File not found.' : 'Unable to read the local file.');
  }
});

function openBrowser(url) {
  const [command, args] = process.platform === 'win32' ? ['cmd.exe', ['/d', '/c', 'start', '', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  const child = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true });
  child.on('error', () => console.log('Open this address in your browser: ' + url));
  child.unref();
}

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. If this ORBIT preview is already running, open ${baseURL}/.`);
    console.error('Otherwise, stop the program using this port or run: node preview.mjs --port 8766');
    console.error('A different port has separate browser-local saved data.');
  } else console.error('Could not start the local preview: ' + error.message);
  process.exit(1);
});

server.listen(port, host, () => {
  console.log('\nORBIT 12 — local website and demo preview');
  console.log('Preview: ' + baseURL + '/');
  console.log('Hotels:  ' + baseURL + '/orbit-objectives-review/hospitality/');
  console.log('Hotel management: ' + baseURL + '/orbit-objectives-review/owner/');
  console.log('Hotel employee:   ' + baseURL + '/orbit-objectives-review/team/');
  console.log('Park management:  ' + baseURL + '/orbit-objectives-review/aquaverse/management.html');
  console.log('Park employee:    ' + baseURL + '/orbit-objectives-review/aquaverse/team.html');
  console.log('All four demos:   ' + baseURL + '/orbit-objectives-review/demos/');
  console.log('\nNo hosting account or deployment is used. Keep this window open while viewing.');
  console.log('Press Ctrl+C to stop.\n');
  if (shouldOpen) openBrowser(baseURL + '/');
});

function stop() {
  server.close(() => process.exit(0));
  server.closeAllConnections?.();
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
