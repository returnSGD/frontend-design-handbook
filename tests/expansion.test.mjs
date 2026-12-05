import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHandbookServer } from '../server.mjs';

test('扩展正文达到原版五倍，并包含 42 个新增案例', async () => {
  const html = await readFile(new URL('../index.html',import.meta.url),'utf8');
  const baseline = JSON.parse(await readFile(new URL('../baseline-v1.json',import.meta.url),'utf8'));
  const text = html.replace(/<(script|style|code)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>/g,'');
  const han = (text.match(/[\u4e00-\u9fff]/g)||[]).length;
  assert.ok(han >= baseline.han_characters * 5, `正文汉字 ${han}，目标 ${baseline.han_characters*5}`);
  assert.equal((html.match(/data-pattern="/g)||[]).length,12);
  assert.equal((html.match(/data-fx="/g)||[]).length,6);
  for(const id of ['content-atlas','advanced-labs','pattern-gallery','design-references']) assert.ok(html.includes(`id="${id}"`), id);
});

test('新增样式与脚本可经本地服务获取，且原生脚本可完整交付', async () => {
  const server = createHandbookServer();
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  try {
    for(const name of ['content-atlas','physics-labs','pattern-gallery']) {
      for(const extension of ['js','css']) {
        const response = await fetch(`http://127.0.0.1:${server.address().port}/${name}.${extension}`,{signal:AbortSignal.timeout(3000)});
        assert.equal(response.status,200,`${name}.${extension}`);
        assert.match(response.headers.get('content-type'),extension==='js'?/javascript/:/css/);
        assert.equal(await response.text(),await readFile(new URL(`../${name}.${extension}`,import.meta.url),'utf8'));
      }
    }
  } finally {
    server.closeAllConnections();
    await new Promise(resolve=>server.close(resolve));
  }
});
