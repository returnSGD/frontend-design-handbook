import { readFile, writeFile } from 'node:fs/promises';
const root = new URL('../',import.meta.url);
const html = await readFile(new URL('index.html',root),'utf8');
const baseline = JSON.parse(await readFile(new URL('baseline-v1.json',root),'utf8'));
const prose = html.replace(/<(script|style|code)\b[^>]*>[\s\S]*?<\/\1>/gi,'').replace(/<[^>]+>/g,'');
const han = (prose.match(/[\u4e00-\u9fff]/g)||[]).length;
const report = {
  baseline_han: baseline.han_characters,
  expanded_han: han,
  reading_volume_ratio: Number((han / baseline.han_characters).toFixed(2)),
  baseline_core_labs: 8,
  added_content_cases: 24,
  added_design_decisions: (html.match(/data-decision="/g)||[]).length,
  added_physics_labs: (html.match(/data-fx="/g)||[]).length,
  added_motion_patterns: (html.match(/data-pattern="/g)||[]).length,
  time_claim: '阅读与互动时间是学习安排估算；没有用真实访客计时证明停留时间倍数。',
  method: '汉字统计排除 HTML 标签和 code/script/style 文本，包含可展开的讲解与练习；实验数量按独立教学任务计。'
};
await writeFile(new URL('expansion-metrics.json',root),JSON.stringify(report,null,2)+'\n','utf8');
console.log(JSON.stringify(report,null,2));
