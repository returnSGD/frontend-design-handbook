import { readFile, writeFile } from 'node:fs/promises';
const root = new URL('../',import.meta.url);
let html = await readFile(new URL('index.html',root),'utf8');
const fragments = ['content-atlas','design-decisions','physics-labs','pattern-gallery','references-section'];
const content = (await Promise.all(fragments.map(name => readFile(new URL(`${name}.html`,root),'utf8')))).join('\n');
const start = '<!-- EXTENDED HANDBOOK START -->';
const end = '<!-- EXTENDED HANDBOOK END -->';
const replacement = `${start}\n${content}\n${end}`;
if(html.includes(start)) {
 const a=html.indexOf(start),b=html.indexOf(end);
 if(b<a) throw new Error('扩展内容结束标记缺失');
 html=html.slice(0,a)+replacement+html.slice(b+end.length);
} else {
 const anchor='    <section class="closing"';
 if(!html.includes(anchor)) throw new Error('页面插入锚点缺失');
 html=html.replace(anchor,replacement+'\n'+anchor);
}
await writeFile(new URL('index.html',root),html,'utf8');
console.log(`Assembled ${fragments.length} static handbook fragments.`);
