import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHandbookServer } from '../server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const server = createHandbookServer(root);
let port;
before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  port = server.address().port;
});
after(async () => { await new Promise(resolve => server.close(resolve)); });

function get(path, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = request({ hostname: '127.0.0.1', port, path, method, timeout: 3000 }, res => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks) }));
      res.on('error', reject);
    });
    req.on('timeout', () => req.destroy(new Error('本地请求超时')));
    req.on('error', reject);
    req.end();
  });
}

test('入口与核心资源可用，并返回正确 MIME', async () => {
  for (const [path, mime] of [['/', 'text/html'], ['/styles.css', 'text/css'], ['/app.js', 'text/javascript'], ['/favicon.svg', 'image/svg+xml']]) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.ok(res.headers['content-type'].startsWith(mime), path);
    assert.ok(res.body.length > 0);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
  }
  assert.match((await get('/')).body.toString(), /<html lang="zh-CN"/);
});

test('完整包 GET / HEAD 字节一致，Markdown 可独立访问', async () => {
  const path = '/downloads/excellent-frontend-design.zip';
  const downloaded = await get(path);
  const local = await readFile(resolve(root, `.${path}`));
  assert.equal(downloaded.status, 200);
  assert.deepEqual(downloaded.body, local);
  assert.match(downloaded.headers['content-disposition'], /attachment/);
  const head = await get(path, 'HEAD');
  assert.equal(head.status, 200);
  assert.equal(Number(head.headers['content-length']), local.length);
  assert.equal(head.body.length, 0);
  const skill = await get('/downloads/excellent-frontend-design/SKILL.md');
  assert.equal(skill.status, 200);
  assert.match(skill.body.toString(), /name: excellent-frontend-design/);
});

test('20 个原始 SKILL 文件均符合来源校验和', async () => {
  const manifest = JSON.parse((await readFile(resolve(root, 'downloads/source-manifest.json'), 'utf8')).replace(/^\uFEFF/, ''));
  assert.equal(manifest.length, 20);
  for (const entry of manifest) {
    const data = await readFile(resolve(root, 'downloads/excellent-frontend-design', entry.path));
    assert.equal(createHash('sha256').update(data).digest('hex'), entry.sha256, entry.path);
  }
});

test('页面本地资源、源文档与锚点全部有效', async () => {
  const html = await readFile(resolve(root, 'index.html'), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length, 'HTML id 必须唯一');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('./')) assert.ok((await stat(resolve(root, url))).isFile(), url);
    if (url.startsWith('#')) assert.ok(ids.includes(url.slice(1)), url);
  }
});

test('目录、服务源码和越界文件不可访问', async () => {
  for (const path of ['/server.mjs', '/package.json', '/.git/config', '/tests/handbook.test.mjs', '/downloads/', '/downloads/%2e%2e/server.mjs', '/downloads/%2e%2e/%2e%2e/secret.txt', '//server.mjs']) {
    assert.equal((await get(path)).status, 404, path);
  }
});

test('非法路径、未知文件和不支持的方法得到明确响应', async () => {
  for (const path of ['/%zz', '/downloads/%00SKILL.md', '/downloads/%5c..%5cserver.mjs']) {
    assert.equal((await get(path)).status, 400, path);
  }
  assert.equal((await get('/not-found.html')).status, 404);
  const post = await get('/', 'POST');
  assert.equal(post.status, 405);
  assert.equal(post.headers.allow, 'GET, HEAD');
});
