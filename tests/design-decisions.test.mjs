import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHandbookServer } from '../server.mjs';

test('设计判断章节完整组装，位于内容图谱与物理实验之间', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const fragment = await readFile(new URL('../design-decisions.html', import.meta.url), 'utf8');
  assert.ok(html.includes(fragment.trim()), '入口必须包含完整静态正文，不能依赖脚本取回章节');
  assert.equal((fragment.match(/data-decision="/g) || []).length, 3, '三组独立的设计判断练习');
  const order = ['content-atlas', 'design-decisions', 'advanced-labs'].map(id => html.indexOf(`id="${id}"`));
  assert.ok(order[0] >= 0 && order[0] < order[1] && order[1] < order[2], '学习路径应由内容表达进入设计取舍，再探索物理效果');
  assert.match(html, /href="#design-decisions"/);
  assert.match(html, /href="#dd-motion"/);
});

test('设计判断资源按完整内容与正确 MIME 提供，并支持 HEAD', async () => {
  const server = createHandbookServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  try {
    for (const [name, mime] of [['design-decisions.css', /text\/css/], ['design-decisions.js', /javascript/]]) {
      const url = `http://127.0.0.1:${server.address().port}/${name}`;
      const local = await readFile(new URL(`../${name}`, import.meta.url));
      const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
      assert.equal(response.status, 200, name);
      assert.match(response.headers.get('content-type'), mime);
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), local);
      const head = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(3000) });
      assert.equal(head.status, 200, name);
      assert.equal(Number(head.headers.get('content-length')), local.length);
      assert.equal((await head.arrayBuffer()).byteLength, 0);
    }
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
