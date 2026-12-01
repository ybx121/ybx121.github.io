# ybx121.github.io · 清蓝个人主页

白底蓝色的中英双语个人主页。桌面端采用左侧个人资料、右侧纵向内容的布局，项目统一左图右文。手机端自动调整为单列。

## 晴空视觉设计

首页与博客采用 `DESIGN_PROPOSAL.md` 中的 Clear Sky（晴空）风格：浅蓝背景、玻璃感资料卡片、统一的栏目标题、轻量时间线和旅行地图。

- `dist/styles.css` 顶部的 `:root` 集中定义设计变量。主色为 `--blue-500`，文字强调使用 `--blue-700`，背景使用 `--sky-25`，卡片边框、圆角、阴影和动画时间也在同处配置。
- `dist/blog/blog.css` 保留相同的变量定义；调整全站颜色时同步修改两处。次要文字采用经过加深的颜色，渐变按钮的文字区域保持深蓝底色，以保证可读性。
- 首页提供导航选中指示、阅读进度、首次滚动入场、复制成功反馈和地图提示。系统开启“减少动态效果”时，直接呈现最终状态。
- 在根元素 `<html>` 上添加 `motion-off` 类可统一关闭 CSS 与 JavaScript 动效；移除后恢复跟随系统偏好。栏目子项按 60ms 间隔入场，地图提示淡入 120ms；地图切换先淡出 200ms，再淡入 200ms。
- 滚动导航使用视口高度 40% 至 45% 的观察区域；精确停靠的锚点优先保持其所属栏目。快速连续跳转时，前一次滚动的结束事件不会提前解除新跳转的高亮。
- 资料卡片按实际高度决定是否吸附；较矮窗口中随页面正常滚动。手机上的返回顶部按钮会避让地图控件。
- 空动态、论文和项目展示已有提示文案，足球空栏目展示图标占位。添加真实内容后自动替换占位，不需要修改样式。
- 已到访地图地区采用蓝色，悬停时变浅；未到访地区采用浅冰蓝。地区状态同时通过提示、下拉选择和文字状态行表达。
- 地图边界文件在接近旅行区域时加载，并保留占位尺寸，避免影响首屏。头像在入口 HTML 中预加载。
- 头像继续使用本地 SVG；原有图片资源均保留。

已验证的浏览器版本、尚未验证的环境及补测方法见[晴空改版验证记录](VALIDATION.md)。

## 本地查看

首次预览先安装依赖，再运行预览命令并打开终端显示的地址。

```sh
npm ci --ignore-scripts
npm run dev
```

预览命令会先生成博客页面。邮箱和引用的复制功能需要 HTTPS 或本地 HTTP 预览环境。

## 替换个人内容

修改 `dist/content.js`。中英文内容分别填写在 `zh` 和 `en` 字段中。

- `profile` 包含姓名、学校专业、简介、邮箱、研究兴趣、社交账号和教育经历。教育经历同时显示在首页和简历中，支持院校图标、学校链接、时间、专业学位和补充说明。
- `profile.socials` 配置个人资料底部的 GitHub、文章与笔记、抖音和小红书图标。填写对应 `url` 即可启用跳转，留空的入口点击后会提示待添加链接。
- 教育经历位于正文最前面，采用左侧时间轴、右侧学校标识与学位信息的布局。`profile.education[].timelinePeriod` 设置时间轴的简短年份，`period` 保留完整时间供简历与提示使用；`tags` 设置下方标签，当前为 `Computer Science`。添加更多教育条目时会自动沿同一时间轴排列。
- 上海科技大学的校徽与校名组合标识来自[学校官网的标识文件](https://www.shanghaitech.edu.cn/_upload/tpl/00/20/32/template32/images/logo_red.svg)，本地文件为 `dist/assets/shanghaitech-logo.svg`，保留官方原色，用于标示教育单位。
- `profile.emails` 保存邮箱列表，每项包含 `address` 和 `visible`。当前保留学校邮箱和新浪邮箱，只显示新浪邮箱；学校邮箱的 `visible` 为 `false`。将其改为 `true` 后，主页和简历就会显示两个邮箱，主页上的每个邮箱均有对应的复制按钮。
- 将个人照片放入 `dist/assets/`，再修改 `profile.portrait`，并同步更新 `dist/index.html` 中头像预加载链接的 `href`。
- 有正式 PDF 简历时，将其放入 `dist/assets/`，把 `profile.cvUrl` 设置为 `assets/cv.pdf`。未设置时，简历按钮打开根据配置生成的可打印简历。
- `news` 填写近期动态。超过六条时显示展开按钮。
- `publications` 只填写正式发表的论文。提供真实的作者顺序、发表信息和资源链接。
- `projects` 填写项目简介和详情，各项目会自动上下排列。
- `life.football` 填写足球介绍与配图。
- `news`、`publications` 和 `projects` 目前为空数组，页面显示对应标题和提示卡片。添加真实条目后，左侧显示日期和时间轴，右侧显示内容，最新条目排在最上面。
- 为条目填写 `date`，格式可用 `2026-11-05`、`2026-11` 或 `2026`。动态使用消息日期，论文使用发表日期，项目使用发布或完成日期。旧动态的 `datetime` 和点分日期（如 `2026.11`）也支持。日期相同的条目按填写顺序排列，缺少有效日期的条目排在最后。
- `life.football` 的介绍、图片和图注目前留空，页面显示“足球”标题和图标占位。填写任一内容后会自动显示相应部分。
- `examples.news`、`examples.publications`、`examples.projects` 和 `examples.football` 完整保留原先的示例，作为编辑模板。它们不参与页面或简历展示；需要时复制到对应正式字段，再改为真实内容。相关图片和交互功能均保留。
- `life.travel.visitedProvinces` 填写去过的省级地区名称或六位行政区划代码，例如 `['浙江省', '110000']`。
- `life.travel.visitedCountries` 填写去过的国家或地区名称、两位或三位代码，例如 `['日本', 'FRA']`。
- 两份到访名单目前都是空数组，地图中的所有地区均以浅冰蓝显示。填入名单后，对应地区会自动以蓝色突出。点选地图只查看地区状态。
- 国内和国外地图支持切换、地区选择、名称查看、缩放与放大后的拖动。地图数据保存在本地文件中，可随静态网站一起发布。
- 完成真实资料替换后，将 `exampleMode` 改为 `false`，移除示例标记并允许搜索引擎索引。

资源链接留空时，点击会提示待添加。使用真实的 HTTPS 链接，或站点内文件的相对路径。新增条目时为每项设置唯一的 `id`。

## 发布博客文章

博客入口是 [文章与笔记](https://ybx121.github.io/blog/)。主页底部的笔形图标会打开博客。

1. 在 `blog/posts/` 下新建 Markdown 文件，例如 `first-note.md`。直接写正文，正文内的小节可从 `##` 开始。
2. 在 `blog/posts.json` 的数组里添加一条记录。`slug` 和 Markdown 文件名对应，只使用小写英文字母、数字和连字符。`date` 使用 `YYYY-MM-DD`。`summary` 和 `tags` 可以省略。

   ```json
   {
     "slug": "first-note",
     "title": "第一篇学习笔记",
     "date": "2026-11-05",
     "summary": "记录一次学习中的问题和收获。",
     "tags": ["学习笔记"]
   }
   ```

3. 运行 `npm run dev` 预览，确认后提交 Markdown 文件和清单并推送到 `main`。发布流程会生成文章页、标签和按年份整理的归档。

文章配图可以放在 `dist/assets/`，在 Markdown 中引用 `/assets/图片文件名.png`。生成的 `dist/blog/index.html` 和 `dist/blog/posts/` 由构建脚本管理。

## 发布到 GitHub Pages

线上地址为 <https://ybx121.github.io/>，源码仓库为 <https://github.com/ybx121/ybx121.github.io>。

在本地仓库目录修改 `dist/content.js`、样式和图片。仓库保留整个源码目录结构，GitHub Pages 只发布 `dist/` 内的静态网站文件。

`.github/workflows/pages.yml` 会在 `main` 分支收到提交后检查 JavaScript 语法、生成博客并自动发布。仓库 Settings → Pages → Build and deployment → Source 应保持为 **GitHub Actions**，无需将 `dist/` 的文件再手动复制到仓库根目录。

发布包按工作流运行编号和重试次数命名，上传与部署步骤使用同一名称，避免重试时出现多个同名发布包。

部署完成后，工作流会执行 `npm run verify:live`，逐一比较线上公开文件与当前 `dist/` 的 SHA-256，包含主页、脚本、样式和图片。为等待 CDN 更新，未一致的文件最多重试六次，间隔 15 秒；最终仍不一致时工作流会失败，避免把上传完成误认为网站已更新。也可以在本地运行同一命令，使用 `npm run verify:live -- --once` 只检查一次。本地运行此命令需要 Node.js 18 或更新版本以及网络连接。

仓库另保留 `gh-pages` 分支，记录本次恢复发布时使用的静态文件快照；日常仍使用 `main` 和 GitHub Actions。该快照不会跟随 `main` 自动更新，不能据此判断当前线上版本。

修改 `styles.css`、`content.js` 或 `app.js` 后，同步更新 `dist/index.html` 中对应样式或脚本 URL 的 `v` 版本标记，使浏览器及时加载更新后的文件。

后续更新时，在本目录先运行：

```sh
npm run check
git status --short
git diff
```

确认改动后，只添加本次需要发布的文件。例如仅修改个人资料时：

```sh
git add dist/content.js
git diff --cached
git commit -m "feat: update personal information"
git push origin main
```

修改样式、图片或其他文件时，把相应路径添加到 `git add`。提交使用 Conventional Commits；推送成功后，到仓库 Actions 查看 **Publish homepage to GitHub Pages** 工作流，成功后刷新网站即可。也可以在该工作流页面选择 **Run workflow** 手动重发。

`origin` 远程使用 `git@github.com:ybx121/ybx121.github.io.git`。Git 上传使用本机已有的 SSH 配置。原有 `.openai/hosting.json` 保留之前的 Sites 项目信息，GitHub Pages 的发布流程不依赖它。

## 当前示例内容

姓名、学校、专业、邮箱、GitHub 和教育经历已填写为杨秉熹的资料。头像、简介和研究兴趣仍待补充，因此保留部分资料待完善的说明。原先的动态、论文、项目和足球示例完整保存在 `dist/content.js` 的 `examples` 模板区，默认不显示。头像、足球场和框架图是本地 SVG，电脑配图是 AI 生成的示意素材。

## 文件

- `dist/index.html` 为网站入口。
- `dist/styles.css` 控制配色、字体、间距和响应式排版。
- `dist/content.js` 集中存放可替换内容。
- `dist/app.js` 实现语言切换、弹窗、引用复制、教育经历与导航。
- `dist/travel.js` 实现旅行地图的到访状态与交互。
- `dist/assets/maps.js` 保存中国与世界地图的本地边界路径及地区名称。
- `dist/assets/` 存放全部本地图片。
- `preview.mjs` 是本地静态预览服务器。
- [配图生成提示词](ASSET_PROMPTS.md) 保存了示意图片的生成说明。
- [地图数据来源](MAP_SOURCES.md) 记录了边界数据来源与处理方式。
