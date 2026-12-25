# travel-video-generator

当前阶段：**杭州西湖三日慢游网页样片**。先验证旅行内容的视觉呈现与交互，再抽象为可复用模板；视频渲染暂不纳入本阶段。

## 当前技术方案

- 纯 HTML / CSS / JavaScript，无前端构建依赖
- GitHub Actions 自动部署到 GitHub Pages
- 图片由人工生成并导入，不调用 AI 生图 API
- 行程内容独立存放于 `site/data/trip.json`
- 图片放在 `site/assets/`

## 工程检查

```bash
npm install
npx playwright install chromium
npm test
```

浏览器自动化测试覆盖桌面与移动端的页面加载、行程数据、核心章节和地图导航。工程约定见 [AGENTS.md](AGENTS.md) 与 [docs/ENGINEERING.md](docs/ENGINEERING.md)；GSAP 动画规范使用 GreenSock 官方 Skills，见 [docs/GSAP-SKILLS.md](docs/GSAP-SKILLS.md)。

## 本地预览

在项目根目录运行：

```bash
python3 -m http.server 8000 --directory site
```

打开 http://localhost:8000。

## 导入图片

将图片按以下文件名放入 `site/assets/`：

- `map-westlake.jpg`
- `postcard-day-1.jpg`
- `postcard-day-2.jpg`
- `postcard-day-3.jpg`

详细规范见 [site/assets/README.md](site/assets/README.md)。

## GitHub Pages 部署

1. 在仓库 Settings → Pages 中将 Source 设为 **GitHub Actions**（如尚未设置）。
2. 推送到 `main` 会触发自动部署，也可以在 Actions 中手动运行工作流。

部署成功后，页面地址通常为：

`https://xuxiaozhou03.github.io/travel-video-generator/`

## 项目阶段

1. [x] 建立杭州西湖网页样片骨架
2. [x] 建立手动图片导入规范
3. [x] 配置 GitHub Actions Pages 工作流
4. [x] 建立官方 GSAP Skills 与仓库级 AI 开发规范
5. [x] 建立 Playwright 桌面/移动端冒烟测试
6. [ ] 通过浏览器完成视觉与交互验收
4. [ ] 导入最终 AI 手绘地图与三张明信片
5. [ ] 视觉与移动端验收
6. [ ] 抽象为通用旅行攻略模板
7. [ ] 后续再评估视频自动化渲染
