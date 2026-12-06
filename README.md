# 设计有迹 · 前端设计快速手册

当前版本：**v2 扩展实践版**。包含 8 组基础学习实验、24 个内容呈现案例、3 组设计判断实验、6 个物理交互实验与 12 组常用动效，共 53 个独立学习实验。阅读规模由 `baseline-v1.json` 与 `expansion-metrics.json` 使用同一统计口径比较；实际学习时长取决于操作与阅读深度。

这是一个可直接编辑的原生网站，没有第三方运行时依赖，内容依据 [Excellent Frontend Design v0.2.0](./downloads/excellent-frontend-design/SKILL.md)。

设计判断章节参考 [Anthropic 的 frontend-design](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/SKILL.md)，以原创教学场景展开首屏选择、装饰取舍和整页动效编排。首页下载包继续保留原始 SKILL，便于核对来源与校验和。

## 部署到 Cloudflare Pages

连接此 GitHub 仓库，使用下列设置：

| 设置 | 值 |
|---|---|
| 生产分支 | `main` |
| 框架预设 | `None` |
| 构建命令 | `npm run build:pages` |
| 构建输出目录 | `dist` |
| 根目录 | 留空，使用仓库根目录 |

完整步骤见 [DEPLOYMENT.md](./DEPLOYMENT.md)。构建不需要第三方依赖，使用 Node.js 18 或更新版本。网站只需静态托管，无需运行 Node 服务。

## 本地启动

在当前目录执行（需要 Node.js 18 或更新版本）：

```powershell
node server.mjs
```

打开 **http://127.0.0.1:4173**。按 `Ctrl+C` 停止。端口占用时使用 `node server.mjs --port=4174`。

服务仅监听本机 `127.0.0.1`。也可以使用任意静态服务器托管 HTML、CSS、JS、SVG 和 downloads 目录。双击 `index.html` 可阅读大部分内容；建议通过 HTTP 访问，以获得一致的下载、复制和本地存储行为。

## 文件

- `index.html`：完整语义化页面与正文、代码示例。
- `styles.css`：视觉变量、桌面与移动布局、打印及减少动态效果样式。
- `app.js`：对比、实验控件、模拟状态、代码复制与清单记录。
- `favicon.svg`：本地绘制的网站图标。
- `typography.css` 与 `assets/fonts/`：标题思源宋体、正文思源黑体的站内 WOFF2 字符子集、排版规则与字体许可；不请求第三方字体服务。
- `downloads/excellent-frontend-design.zip`：原始 SKILL 完整包，包含单一技能根目录。
- `downloads/excellent-frontend-design/`：可单独阅读、下载的原始文件。
- `server.mjs`：使用 Node 内置模块的本地静态服务。
- `tests/`：使用 Node 自带测试运行器验证服务契约和下载完整性。
- `DEPLOYMENT.md`：Cloudflare Pages 连接仓库与部署设置。
- `tools/build-pages.mjs`：生成只包含网站资源的 `dist/` 目录，验证页面引用的本地文件。
- `content-atlas.html / .css / .js`：24 个内容呈现案例，包含正反例、具体练习和解释。
- `design-decisions.html / .css / .js`：三种首屏、装饰删减和整页动效对照，以及实现前的设计自评。
- `physics-labs.html / .css / .js`：液态融合、弹性滑块、磁吸、高斯 Dock、滑动归档和黑钛 3D 卡片。
- `pattern-gallery.html / .css / .js`：12 组日常动效的独立实验。
- `references-section.html` 与 `RESEARCH.md`：GitHub 项目、原始设计文档、核验日期与源码许可链接。
- `tools/assemble-handbook.mjs`：把静态章节片段合入 `index.html`；最终页面无需构建工具即可托管。
- `tools/build-pattern-gallery.mjs`：12 组常用动效案例的内容源与静态生成器。

## 网站内容与操作

1. 首屏提供完整 SKILL 下载与安装说明。单独的 `SKILL.md` 引用其他文件，推荐下载 ZIP。
2. 同内容对比可切换整体设计、字体层级、留白节奏和色彩角色。
3. 设计方向可切换创意表达和雇主品牌；Brief 可复制。
4. 字号、行高、间距可以调整；颜色角色可查看；各节提供可复制代码。
5. 保存笔记为本地模拟，约 0.9 秒后显示成功或失败，不发送任何内容。
6. 动效为主动触发，支持三种示例、时长和缓动设置；系统减少动态效果优先，用户也可主动减少。
7. 清单记录仅保存在当前浏览器的 localStorage，可以重置。

## 验证

```powershell
npm test
node --check app.js
node --check server.mjs
```

浏览器检查应包含桌面、窄屏、键盘、下载、复制、表单边界、动画中断、减少动态效果和控制台。测试与截图不是生产性能或全部无障碍验收的证明。

## 扩展内容的维护

基础内容直接编辑 `index.html`。内容图谱、设计判断、物理实验和参考资料分别编辑对应 `.html` 片段；常用动效的说明编辑 `tools/build-pattern-gallery.mjs`。然后执行：

```powershell
npm run build:handbook
node tools/measure-handbook.mjs
npm test
```

组装器只替换 index.html 的 `EXTENDED HANDBOOK START / END` 标记区域，保留基础内容。CSS 和 JS 始终独立交付，页面不请求外部 CDN、图片或字体。

完整学习建议拆为数次：基础篇热身，24 个内容案例每次学习一组，再用三组设计判断对照练习取舍，接着逐个调整六种物理效果的参数，最后完成十二种动效与交付检查。每个实验先预测结果，再观察正反例，改变一个参数，尝试键盘或减少动态效果，最后回答练习。不要以滚到页面底部代替理解与验证。
