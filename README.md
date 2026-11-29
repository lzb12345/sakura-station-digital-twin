# 花间慢行 · 樱花季微缩车站数字孪生

这是一个基于 Three.js 的樱花季微缩车站网页，包含住宅空间复原、完整天花与灯具、双层观光巴士、环路行驶、落花、信封车票、海报轮播、音乐卡点和中日韩三语切换。

## 本地运行

```bash
cd 源码
npm install
npm run dev
```

生产构建和回归测试如下。

```bash
cd 源码
npm run build
npm test
```

构建产物位于 `源码/dist/`，其中 `index.html` 是静态网站入口。`源码/node_modules/` 和 `源码/dist/` 不进入版本库。

## Pages 部署参数

仓库根目录保持为 `/`，Node.js 使用 20。构建命令如下。

```bash
npm install --prefix 源码 --no-audit --no-fund && npm run build --prefix 源码
```

输出目录为 `源码/dist`。Cloudflare Pages 和腾讯云 EdgeOne Pages 均可直接使用这一组参数。

## 交互范围

- Three.js 场景支持拖拽旋转、平移和滚轮或双指缩放。
- 车辆或房间可切换环路行驶状态，倍速菜单提供 0×、1.5×、2×、2.5×、3×、3.5×、4×、4.5×、5×。
- 树冠点击会摇落花瓣，候车亭海报点击会平滑走近并暂停轮播。
- 领取车票会打开信封，副券支持带阻力撕下和重新接回。
- 页面支持简体中文、韩语和日语，语言选择保存在浏览器本地。

## 访问入口

建议将阿里云域名 `bloom.liuyibin.fun` 作为 Cloudflare Pages 主入口。EdgeOne 使用平台分配的预览域名进行第二份发布验证，避免同一个 DNS 主机名同时指向两个平台。

## 版本更新

修改 `源码/` 后执行 `npm test` 和 `npm run build`，提交并推送 `main` 分支。Cloudflare Pages 与 EdgeOne Pages 配置 GitHub 自动部署后，会按新提交重新构建并发布。

## 资料与许可

设计说明、施工图核对报告、外部空间方案和原始参考文件保留在仓库根目录。`THIRD_PARTY_NOTICES.md` 记录了 `jal-co/boarding-pass` 的 MIT 许可与适配说明。

