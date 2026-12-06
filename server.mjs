import { createServer } from 'node:http';
import { stat, readFile } from 'node:fs/promises';
import { resolve, relative, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
const publicFiles = new Set(['/index.html', '/styles.css', '/app.js', '/favicon.svg', '/content-atlas.css', '/content-atlas.js', '/design-decisions.css', '/design-decisions.js', '/physics-labs.css', '/physics-labs.js', '/pattern-gallery.css', '/pattern-gallery.js', '/typography.css', '/assets/fonts/fieldnotes-han-sans-sc.woff2', '/assets/fonts/fieldnotes-han-serif-sc.woff2']);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8', '.json': 'application/json; charset=utf-8', '.zip': 'application/zip', '.woff2': 'font/woff2' };

export function createHandbookServer(root = projectRoot) {
  const server = createServer(async (request, response) => {
    const headers = {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-cache',
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"
    };
    const respond = (status, body, extra = {}) => {
      response.writeHead(status, { ...headers, 'Content-Type': 'text/plain; charset=utf-8', ...extra });
      response.end(request.method === 'HEAD' ? undefined : body);
    };
    if (!['GET', 'HEAD'].includes(request.method)) {
      respond(405, '只支持 GET 和 HEAD 请求。', { Allow: 'GET, HEAD' });
      return;
    }
    let pathname;
    try { pathname = decodeURIComponent(request.url.split('?')[0]); }
    catch { respond(400, '请求路径编码无效。'); return; }
    if (pathname.includes('\0') || pathname.includes('\\')) {
      respond(400, '请求路径无效。');
      return;
    }
    if (pathname === '/') pathname = '/index.html';
    const isDownload = pathname.startsWith('/downloads/');
    const file = resolve(root, `.${pathname}`);
    const rootRelative = relative(root, file);
    const downloadRelative = relative(resolve(root, 'downloads'), file);
    const escapes = path => path === '..' || path.startsWith(`..${sep}`) || resolve(root, path) === path;
    if ((!publicFiles.has(pathname) && !isDownload) || escapes(rootRelative) || (isDownload && escapes(downloadRelative))) {
      respond(404, '未找到文件。');
      return;
    }
    try {
      const info = await stat(file);
      if (!info.isFile()) { respond(404, '未找到文件。'); return; }
      const extension = extname(file).toLowerCase();
      response.writeHead(200, { ...headers, 'Content-Type': types[extension] || 'application/octet-stream', 'Content-Length': info.size, ...(extension === '.zip' ? { 'Content-Disposition': 'attachment; filename="excellent-frontend-design.zip"' } : {}) });
      if (request.method === 'HEAD') { response.end(); return; }
      response.end(await readFile(file));
    } catch (error) {
      if (response.headersSent) {
        console.error('文件读取失败：', error.message);
        response.destroy(error);
      } else if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
        respond(404, '未找到文件。');
      } else {
        console.error('本地服务错误：', error.message);
        respond(500, '读取失败，请查看服务日志。');
      }
    }
  });
  server.requestTimeout = 15_000;
  server.headersTimeout = 10_000;
  server.keepAliveTimeout = 5_000;
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const portArgument = process.argv.slice(2);
  if (portArgument.length > 1 || (portArgument.length && !/^--port=\d+$/.test(portArgument[0]))) {
    console.error('用法：node server.mjs [--port=4173]');
    process.exitCode = 1;
  } else {
    const port = portArgument.length ? Number(portArgument[0].split('=')[1]) : 4173;
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      console.error('端口必须为 1–65535 之间的整数。');
      process.exitCode = 1;
    } else {
      const server = createHandbookServer();
      server.on('error', error => {
        console.error(error.code === 'EADDRINUSE' ? `端口 ${port} 已被占用，请使用 --port=其他端口。` : `启动失败：${error.message}`);
        process.exitCode = 1;
      });
      server.listen(port, '127.0.0.1', () => console.log(`设计有迹 · 本地预览 http://127.0.0.1:${port}`));
      for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close());
    }
  }
}
