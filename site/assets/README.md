# 图片导入说明

本项目采用「水彩旅行绘本」视觉方向。请将手动生成的图片放在本目录，并保持文件名不变：

| 文件名 | 内容建议 | 建议比例 | 用途 |
| --- | --- | --- | --- |
| `map-westlake.jpg` | 杭州西湖鸟瞰手绘地图，湖面、山峦、堤岸、岛屿和亭塔；不要文字、路线或 UI | 16:9 | 首页地图底图 |
| `postcard-day-1.jpg` | 西湖摇橹船、湖面、远山、柳树，柔和晨光 | 4:3 | 第一天明信片照片层 |
| `postcard-day-2.jpg` | 杨公堤绿荫、湖岸、石桥，安静的骑行氛围 | 4:3 | 第二天明信片照片层 |
| `postcard-day-3.jpg` | 灵隐寺飞檐、龙井茶园、山间晨雾 | 4:3 | 第三天明信片照片层 |

## 统一画风提示词

可将下面的风格描述附加到每张图的提示词末尾：

> delicate watercolor travel illustration, soft natural pigments, subtle cold-press paper texture, gentle ink outlines, muted lake blue and willow green palette, warm ivory highlights, poetic Chinese travel sketchbook, airy composition, soft daylight, no typography, no letters, no watermark, no UI

## 地图特别要求

- 地图底图只负责绘画氛围，不要生成中文地名、图例、路线、数字或定位图钉。
- 尽量呈现完整西湖水域和周边山体，构图留出可叠加标注的空间。
- 景点文字、路线和 D1/D2/D3 标记由网页 SVG/DOM 绘制，方便校正和调整。
- AI 生成的地图不是测绘底图；正式使用前需要人工核对景点相对位置。

## 明信片图片特别要求

明信片文字、邮戳、纸张、边框、景点标签由 HTML/CSS 生成。图片只需要提供干净的风景主体，不要把文字或卡片边框烘焙进图片。

支持 JPG、PNG、WebP。若使用其他格式，请同步修改 `site/data/trip.json` 和 `site/index.html` 中的图片路径。
