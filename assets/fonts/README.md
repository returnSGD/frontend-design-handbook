# 思源中文字体的站点子集

本目录的两份 WOFF2 字体由 Adobe 官方思源黑体 SC（Source Han Sans SC）与思源宋体 SC（Source Han Serif SC）制作。

- 正文、导航、按钮：基于思源黑体的 `Fieldnotes Han Sans`。
- 首页与章节、案例、实验标题：基于思源宋体的 `Fieldnotes Han Serif`。
- 源文件版本、固定下载地址、SHA-256、字符数与体积见 `manifest.json`。
- 两份上游 SIL Open Font License 1.1 全文随字体保留；Adobe 的原始版权与许可字段也保存在字体内。
- 子集化属于修改版本，因此内部字体名称已改为 Fieldnotes Han Sans / Serif，遵守保留字体名称 `Source` 的要求。来源说明不代表 Adobe 对本站的认可。

字体按当前静态正文、代码示例、界面脚本里的动态文本，以及 ASCII 和中文标点生成字符子集，保留可变字重。缺少的用户输入字符仍可由系统字体回退显示。

## 更新内容后的维护

常规 Cloudflare 构建直接部署本目录已提交的 WOFF2，不需要 Python 或第三方字体 CDN。若新增了当前字体未覆盖的字符，可在具备 `fontTools` 和 WOFF2 支持的维护环境执行：

```sh
npm run build:handbook
python tools/subset-fonts.py
npm test
npm run build:pages
```

生成器固定使用 Adobe 官方提交，原始大文件缓存于被 Git 忽略的 `.runtime/fonts-upstream/`；不向访客发送原始大字体。`font-display: swap` 保证字体下载期间正文仍可阅读。

来源：[思源黑体](https://github.com/adobe-fonts/source-han-sans)、[思源宋体](https://github.com/adobe-fonts/source-han-serif)。
