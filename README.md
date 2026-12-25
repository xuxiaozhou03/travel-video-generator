# travel-video-generator

当前阶段：**杭州西湖三日慢游网页样片**。先验证旅行内容的视觉呈现与交互，再抽象为可复用模板；视频渲染暂不纳入本阶段。

## 当前技术方案

- 纯 HTML / CSS / JavaScript，无前端构建依赖
- GitHub Actions 自动部署到 GitHub Pages
- 图片由人工生成并导入，不调用 AI 生图 API
- 行程内容独立存放于 `site/data/trip.json`
- 图片放在 `site/assets/`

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

1. 将此功能分支合并到 `main`。
2. 在仓库 Settings → Pages 中将 Source 设为 **GitHub Actions**（如尚未设置）。
3. 推送到 `main` 会触发自动部署，也可以在 Actions 中手动运行工作流。

部署成功后，页面地址通常为：

`https://xuxiaozhou03.github.io/travel-video-generator/`

## 项目阶段

1. [x] 建立杭州西湖网页样片骨架
2. [x] 建立手动图片导入规范
3. [x] 配置 GitHub Actions Pages 工作流
4. [ ] 导入最终 AI 手绘地图与三张明信片
5. [ ] 视觉与移动端验收
6. [ ] 抽象为通用旅行攻略模板
7. [ ] 后续再评估视频自动化渲染
