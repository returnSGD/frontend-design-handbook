# 扩展版参考资料与来源记录

核验日期：2026-12-05（Asia/Shanghai）。本轮通过 GitHub 公共 API 读取仓库元数据和许可证原文，并查阅下列第一方文档。星标是当次快照，不能代表组件适用性、可访问性或质量保证。本站实现由项目编写原生 HTML / CSS / JavaScript；以下资料用于理解交互类型与设计原则，不表示集成了这些库。

## GitHub 项目

| 项目 | API 星标快照 | 核验到的许可证文件 | 适合观察的内容 |
|---|---:|---|---|
| [Magic UI](https://github.com/magicuidesign/magicui) | 23,989（约 24k） | [LICENSE.md：MIT](https://github.com/magicuidesign/magicui/blob/main/LICENSE.md) | [Magic Card](https://magicui.design/docs/components/magic-card) 的指针高光与边界；Dock、Bento、Blur Fade 等不同层级的视觉组件 |
| [Motion Primitives](https://github.com/ibelick/motion-primitives) | 7,119（约 7.1k） | [LICENCE.md：MIT](https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md) | 磁吸、Dock、形变弹窗、布局过渡；[Magnetic 文档](https://motion-primitives.com/docs/magnetic) 暴露 intensity、range 和 actionArea 等概念 |
| [React Bits](https://github.com/DavidHDev/react-bits) | 53,518（约 53.5k） | [LICENSE.md：MIT + Commons Clause](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) | [Tilted Card](https://reactbits.dev/components/tilted-card) 展示倾斜、反光、层次与翻面，可用于讨论效果强度和阅读性 |
| [Uiverse Galaxy](https://github.com/uiverse-io/galaxy) | 15,538（约 15.5k） | [LICENSE：MIT](https://github.com/uiverse-io/galaxy/blob/main/LICENSE) | CSS / Tailwind 社区按钮、开关、卡片的多样表达；适合比较同一种控件的不同视觉状态 |
| [Hover.css](https://github.com/IanLunn/Hover) | 29,413（约 29.4k） | [license.txt：区分个人/开源与商业用途](https://github.com/IanLunn/Hover/blob/master/license.txt) | 观察微反馈的强弱与目的。本手册不复制其效果类或源码 |

仓库元数据接口形式为 `https://api.github.com/repos/{owner}/{repo}`，许可证接口为该路径下的 `/license`。本轮读取了 `stargazers_count`，并解码许可证接口的正文，而非只依赖搜索摘要。React Bits 与 Hover.css 的 API 许可标识均为 `NOASSERTION`，不能据此推断“没有许可”或“普通 MIT”。

许可证原文显示：React Bits 附加条款限制组件本身、移植版本、工具等再分发；Hover.css 提供不同用途的授权。它们在这里作为效果观察入口，不作为可直接打包转发的代码来源。未来若复制任何第三方代码，应重新核对具体版本、具体文件与附带素材，并保留适用声明；本记录不是一份替代许可证的授权。

## 内容呈现与工程依据

| 来源 | 本手册使用的设计判断 | 适用边界 |
|---|---|---|
| [NNGroup · Visual Hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/) | 用比例、对比与分组安排阅读顺序；相邻信息需要表达真实关系 | 将颜色与大小当成关系信号，不把特定字号和颜色数量当作通用硬规则 |
| [NNGroup · Chunking](https://www.nngroup.com/articles/chunking/) | 以可命名、有意义的单位组织信息，帮助扫描和理解 | 按句数强行切块、把每句话都塞进卡片不等于有效分组 |
| [NNGroup · Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/) | 常用与必要信息留在初始界面，较少用的选项按需展开，入口名称要清晰 | 不把费用、限制、失败原因和完成任务所需条件藏起来 |
| [GOV.UK · Accordion](https://design-system.service.gov.uk/components/accordion/) | 折叠用于相关内容的可选择展开；观察控件标签、展开状态和无脚本访问 | 先确认用户是否需要同时比较全部信息；折叠本身不自动减少认知负担 |
| [GOV.UK · Question pages](https://design-system.service.gov.uk/patterns/question-pages/) | 围绕正在回答的问题组织标题、标签、提示与错误；主任务要清楚 | 不把所有长表单机械拆为单字段页面；须考虑回看和上下文 |
| [web.dev · High-performance CSS animations](https://web.dev/articles/animations-guide) | 优先使用 transform 和 opacity；按实际渲染流水线检查动画成本，谨慎使用 will-change | 使用 transform 不能证明“零性能成本”；模糊、高光和布局折叠仍需测量 |
| [MDN · Pointer events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events) | 统一处理鼠标、笔和触摸；拖动中用 pointer capture，并处理取消 | 支持指针不等于支持键盘；滑动与浏览器原生滚动还需协调 |
| [MDN · prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) | 尊重系统减少运动偏好，提供保留信息与操作的静态替代 | 不能仅把所有动画改成 1ms 而让业务逻辑依赖的回调失效 |

说明：Motion Primitives 文档直开在检索工具中失败，但搜索结果可读到 Magnetic 参数；仓库首页、仓库许可证和 CLI 说明可以读取。GOV.UK 原 writing-for-gov-uk 链接重定向到另一编辑指南且未返回正文，因此没有据此撰写未核验的细节；改用以上 Design System 原始页面。

## 六种指定效果的研究映射

1. **液态分离融合**：将主体与状态球视为相关状态的连续表达，桥接可用 SVG 高斯模糊与 alpha 对比近似。这里是视觉近似，不声称进行真实流体或表面张力模拟。对照重点是融合过程是否保持图形连续、状态标签是否一直可读。
2. **橡皮筋倾角滑块**：位置、速度与越界距离是三个不同输入。位置决定数值，速度影响短暂倾角，越界距离决定阻尼与压缩；把反例设置为不设界限的旋转或真实数值越界，可清楚说明问题。
3. **磁吸视差按钮**：参考 Magnetic 的作用半径与强度概念。主体轻微移动，内部文字增设不同位移比例；视觉层移动不能让实际点击目标逃离用户。
4. **高斯 Dock**：用距离函数让多个邻居连续响应，而不是每次只放大一个图标。键盘聚焦和触摸选中也应有可理解状态；选中应用名称不依赖悬停才出现。
5. **滑动张力锁定与折叠**：先展示未到阈值、达到阈值、释放归档、撤销四种状态。归档是演示状态转换，不应隐式执行真实删除；折叠高度和下排位移需保持阅读连续。
6. **黑钛 3D 反光卡片**：参考倾角卡片与指针高光两类视觉方法，但独立实现坐标映射。反光必须有透明度上限，文字不能被光斑冲淡；减少动态效果时保留材质和信息。

## 可继续加入的八类教学演示

以下是适合补充的教学设计建议，是否已经实现以网站和验证记录为准。

| 演示 | 可操作行为 | 正例与反例的关键差别 | 对应参考 |
|---|---|---|---|
| 聚光卡片的对比度守恒 | 移动高光、调整半径与强度 | 光照帮助材质识别；反例让高光遮盖标题或必须悬停才能读正文 | Magic Card + 视觉层级 |
| Bento 网格的阅读顺序 | 将同一组内容切为整齐网格与跨列网格，切换窄屏 | 格子大小反映内容优先级；反例只有视觉拼贴、DOM 顺序混乱 | Magic UI + Chunking |
| 展开卡片到详情 | 点击摘要展开正文，再收回 | 连续位置线索和可预测返回；反例整块弹跳、焦点遗失 | Motion Primitives + Progressive Disclosure |
| 搜索结果过滤与重排 | 搜索、清空、改排序、模拟无结果 | 保留结果数量、排序含义和焦点；反例无说明地消失或乱跳 | 视觉层级 + MDN Pointer events |
| 骨架屏与真实布局 | 比较骨架占位、空白等待和真实内容 | 预留空间减少跳动；反例为了好看而做与最终内容无关的循环闪光 | web.dev 动画成本 + 原始 SKILL 实现规范 |
| 阅读进度与章节定位 | 滚动文章、直接跳章节、展开长注释 | 进度表示阅读位置，目录显示具体章节；反例劫持滚动、强制逐屏播放 | 原始 SKILL 原生滚动原则 + 内容分块 |
| 数字变化与单位稳定 | 切换同一指标的不同时段 | 单位、时间范围、基线保留；反例数字滚动夸张、标签变化被忽略 | 视觉层级 + Motion Primitives 的数字过渡类型 |
| 手风琴信息边界 | 展开常见问答、比较全部条目 | 初始显示必要信息，次级说明可展开；反例把必要费用和条件藏在多层折叠后 | GOV.UK Accordion + Progressive Disclosure |

## 使用与归因策略

页面中的案例应写为自有虚构场景，清楚标注“教学示例”，不挪用第三方截图、品牌客户案例或用户评价。案例研究未下载第三方图片、音频或实现代码；后续采用的思源字体单独记录在 `assets/fonts/README.md` 与该目录的来源、校验和及 OFL 文件中。源链接指向原始项目和原则文档，中文讲解与案例自行编写。星标快照只为解释选择这些项目作为研究入口。

## 2026-12-06：设计判断与整页编排

核对 [Anthropic 官方 frontend-design](https://github.com/anthropics/skills/blob/41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f/skills/frontend-design/SKILL.md)，固定引用 `41bbe19d1a1a7eaab5e7bb9050a417e5c6cffc8f`，避免后续上游修改影响读者复核。

本轮将首屏表达、结构信息与动效主次三项原则转成独立编写的互动教学，并补充实现前的自评问题。三个实验采用虚构场景，未复制上游文字、界面或实现代码；不把特定字体、英文标签、编号或配色当作一律错误的设计手法。原始下载包保持不变，网站扩展与原始 SKILL 分别说明来源。

- **同一需求，三种首屏**：比较文字、作品和可操作体验的表达差异；选择依据是受众与主要任务，而非形式的新奇程度。
- **装饰删减**：区分可移除的视觉噪声和有意义的分组、流程顺序；删减后仍须保留任务所需信息。
- **整页动效**：将局部效果放到同一页面观察注意力竞争；仅主动播放有限动画，支持中断、减少动态效果与静态阅读。
