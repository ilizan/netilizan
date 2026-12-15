# ilizan

项目使用 Vite 8、Vue 3 和 Vue Router 4。整个目录可以单独复制、构建和部署。需要 Node.js 20.19+ 或 22.12+，建议使用 22 或更新的 LTS 版本。

## 开发

在本目录运行以下命令。

```sh
npm ci
npm run dev
```

- `npm test` 构建并检查页面入口、域名和笔记资源。
- `npm run build` 生成 `dist/`。
- `npm run preview` 在本地预览构建结果。

## 两个路由

| 路由 | 功能 |
| --- | --- |
| `/` | 星空首页，可暂停动画或全屏浏览 |
| `/cmd` | 开发笔记，默认打开 Node.js |

笔记使用查询参数切换，支持直接访问、刷新和浏览器前进后退。例如 `/cmd?topic=git`。主题标识见 `src/notes/pages.js`，正文位于 `src/notes/articles/`。WebRTC 示例需要 HTTPS 或 localhost，点击开启后才会申请设备权限。

## 文件与部署

- `archive/cmd/` 完整保留旧版 30 个文件。原 HTML 和 CSS 用于查阅。新版通过 `src/notes/assets.js` 引用这里的图片和附件，无需父目录的任何文件。修改新版正文请编辑 Vue 组件。
- 历史笔记涉及旧版开发工具，部分命令只适用于当时的版本。Python 2.7 安装包仅作为历史附件保留。
- 默认按域名根路径部署。构建会生成 `dist/cmd/index.html`，使静态服务器能直接打开笔记。发布 `dist/` 里的内容即可。原来的独立笔记 HTML 地址没有单独发布。
- `public/CNAME` 沿用 ilizan.cn。原统计脚本仅在生产构建的 ilizan.cn 和 www.ilizan.cn 上加载。

## GitHub Pages 自动部署

在仓库的 [Settings → Pages](https://github.com/ilizan/netilizan/settings/pages) 中，将 **Build and deployment → Source** 设为 **GitHub Actions**，自定义域名保持为 `ilizan.cn`。

向 `master` 推送包含 `vite/` 变更的提交时，GitHub Actions 会在该目录运行 `npm ci` 和 `npm test`。构建和测试全部通过后，只发布 `vite/dist/` 的内容。无需提交 `dist/` 或 `node_modules/`。

可在 [Deploy Vite to GitHub Pages](https://github.com/ilizan/netilizan/actions/workflows/deploy-vite.yml) 查看进度，或点击 **Run workflow** 并选择 `master` 手动部署。
