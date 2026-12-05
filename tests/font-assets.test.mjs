import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createHandbookServer } from '../server.mjs';

test('自托管中文字体包含有效 WOFF2 与完整许可，内容符合来源清单', async () => {
  const base = new URL('../assets/fonts/', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('manifest.json', base), 'utf8'));
  assert.equal(manifest.length, 2);
  for (const entry of manifest) {
    const data = await readFile(new URL(entry.file, base));
    assert.equal(data.subarray(0, 4).toString(), 'wOF2', entry.file);
    assert.equal(createHash('sha256').update(data).digest('hex'), entry.subset_sha256, entry.file);
    assert.ok(entry.characters > 1000, '字体覆盖中文正文与界面字符');
    assert.match(await readFile(new URL(entry.license, base), 'utf8'), /SIL OPEN FONT LICENSE/i);
  }
});

test('本地字体响应 MIME 与二进制内容正确', async () => {
  const server = createHandbookServer();
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  try {
    for (const kind of ['sans', 'serif']) {
      const path = `assets/fonts/fieldnotes-han-${kind}-sc.woff2`;
      const response = await fetch(`http://127.0.0.1:${server.address().port}/${path}`, { signal: AbortSignal.timeout(3000) });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('content-type'), 'font/woff2');
      assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(new URL(`../${path}`, import.meta.url)));
    }
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
});
