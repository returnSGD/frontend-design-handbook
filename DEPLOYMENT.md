# Cloudflare Pages 部署

本仓库是原生 HTML / CSS / JavaScript 静态网站。构建生成 `dist/`，无需数据库、密钥、环境变量或服务端函数。

## 连接 GitHub 仓库

1. 在 Cloudflare 控制台进入 **Workers & Pages**，创建应用并选择 **Pages** 的 Git 仓库导入入口。当前控制台可能先展示 Workers 创建流程；继续到 Pages 后再导入仓库。
2. 连接 GitHub，允许 Cloudflare 访问 `returnSGD/frontend-design-handbook`，然后选中该仓库。
3. 填写下面的构建配置，保存并部署。

| 配置 | 值 |
|---|---|
| 项目名称 | `frontend-design-handbook`，如名称不可用可自行调整 |
| 生产分支 | `main` |
| Framework preset | `None` |
| Build command | `npm run build:pages` |
| Build output directory | `dist` |
| Root directory | 留空 |

这是 Pages 配置，不需要填写 Workers 的 `wrangler deploy` 命令。选择支持本项目的 Node.js 版本即可（18 或更新版本）。构建脚本没有第三方依赖。

部署成功后，以 Cloudflare 实际返回的 URL 为准。连接 Git 后，后续向 `main` 推送更新由 Cloudflare 的 Git 集成触发重新部署；请以控制台的构建日志和部署状态确认结果。

## 本地检查构建

```sh
npm test
npm run build:pages
```

构建按以下顺序执行：

1. 重新生成十二组动效片段，组装完整 `index.html`。
2. 复制 HTML、CSS、JS、favicon、响应头和 `downloads/` 到 `dist/`。
3. 校验页面引用的所有本地文件均存在。

`dist/` 是生成物，不提交到 Git；Cloudflare 从仓库构建。开发脚本、测试和本地记录不进入网站部署产物。首页的完整 SKILL ZIP、Markdown、参考文件仍会随网站提供下载。

## 部署后的核对点

- 首页正常显示，章节导航可跳转。
- 六种物理交互和内容案例脚本加载成功。
- 首屏完整 SKILL ZIP 能下载。
- 手机布局无横向溢出。
- 查看浏览器控制台及 Cloudflare 构建日志，确认没有资源 404 或执行错误。

当前任务只准备和上传 GitHub 仓库；Cloudflare 账号授权、项目创建与线上部署需要在 Cloudflare 中完成。

官方依据：[Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/)、[Build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/)、[Static HTML](https://developers.cloudflare.com/pages/framework-guides/deploy-anything/)。
