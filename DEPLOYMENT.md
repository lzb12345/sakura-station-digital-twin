# 部署记录与配置

## 平台顺序

1. GitHub 保存唯一源代码版本。
2. Cloudflare Pages 连接 GitHub 仓库，作为主访问入口。
3. 腾讯云 EdgeOne Pages/Makers 使用同一仓库创建第二份发布，用于国内网络环境验证。
4. 阿里云 DNS 只把主机名 `bloom.liuyibin.fun` 指向 Cloudflare Pages。EdgeOne 保留平台分配的二级预览域名，避免一条 CNAME 同时指向两个服务商。

当前 Cloudflare Pages 预览地址为 [sakura-station-digital-twin.pages.dev](https://sakura-station-digital-twin.pages.dev)。该地址已返回 HTTP 200，并已验证新提交的语言菜单向下展开样式。

## 构建参数

- Framework preset: `Vite` 或 `None`
- Root directory: `/`
- Build command: `npm install --prefix 源码 --no-audit --no-fund && npm run build --prefix 源码`
- Output directory: `源码/dist`
- Node.js: `20`
- Branch: `main`

## GitHub 更新流程

```bash
git add .
git commit -m "更新樱花车站场景"
git push origin main
```

推送前先在 `源码` 目录运行 `npm test` 和 `npm run build`。依赖目录、构建目录和本地压缩包由 `.gitignore` 排除。

## 域名绑定

在 Cloudflare Pages 的 Custom domains 添加 `bloom.liuyibin.fun`，记录页面给出的 Pages 目标后，在阿里云 DNS 为 `bloom` 添加 CNAME。DNS 生效后在 Cloudflare 完成证书签发和 HTTPS 检查。EdgeOne 的自定义域名若要单独绑定，应使用另一个主机名，例如 `edge.bloom.liuyibin.fun`，不能与 Cloudflare 共用同一条 CNAME。

阿里云域名控制台截图中可用的域名包括 `yibinai.cn`、`liuyibin.online`、`liuyibin.icu`、`liuyibin.shop` 和 `liuyibin.fun`。本方案预选 `bloom.liuyibin.fun`，待在阿里云 DNS 中新增 CNAME 后即可启用。当前已完成 Pages 预览发布，尚未写入这条 DNS 记录。

## 验证

- 访问 GitHub 仓库，确认 `main` 的最新提交和公开可见性。
- 访问 Cloudflare 主域名，确认首页、三语切换、Three.js 场景和静态资源加载。
- 访问 EdgeOne 预览域名，确认同一构建可以打开。
- 在桌面端和移动端检查拖拽、缩放、海报 1.5 秒轮播、落花、车票信封和 BGM 控件。

