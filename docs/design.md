# VicissitudeYW Profile 设计与实施约定

已确认依据：本会话选定的复古孟菲斯预览、紧凑横向项目卡片，以及用户于 2026-11-27 提供的正式文案和项目链接。

## 交付目标

- 制作可直接放入 `VicissitudeYW/VicissitudeYW` 的 Profile README。
- 保留奶油、蓝、粉、黄、薄荷绿、粗线条、纸张与胶带拼贴；项目卡片保持紧凑。
- 显示名为 `VicissitudeYW`，打字机文字为 `Agent Coding Developer 😉`。
- 中文简介、英文小标题；不增加博客、邮箱或其他社交账号。
- 完整简介作为静态正文并入头图，桌面与手机分别换行，并随行数增加高度；README 不再重复裸露简介段落。
- 技术栈明确写 Python、Java；LLMs、AI Agents、Agent Coding 作为探索方向，不增加未经确认的框架熟练度。
- 默认动态展示 4 个项目：排除 Profile 自身、归档及 disabled 仓库，原创优先，先取 Stars 前两名，再按最近代码推送补齐；原创不足时用活跃 Fork 补足并标注。More 打开全部仓库。
- 项目卡直接使用 GitHub 公开仓库的原名和 About 描述。未填写描述时只显示标题和已有元数据。过长内容在卡片内换行或省略，图片替代文字保留完整原文。
- 不再展示近况便签；项目后直接接 Languages / Exploring。
- 设计内所有文字优先使用「苹方 PingFang SC」，再按设备回退至系统中文无衬线字体。

## 实现选择

GitHub 会清理 README HTML 中的脚本、内联样式及 class/id，因此不直接发布预览页的 HTML/CSS/JS。正式版采用原生 Markdown、可点击的 SVG 配图、SVG 动效和 GitHub Actions。GitHub 自身的头像、侧栏和导航仍由 GitHub 展示。

沿用当前设计，采用仓库内自有 SVG 与生成脚本：完整控制孟菲斯配色和移动端字号，配图在同一仓库中即可显示。第三方托管统计服务和整页静态大图均不作为实现依赖。

源码分工：

- `profile.json`：个人简介、技术栈、项目插画映射和配色。
- `scripts/artwork.mjs`：头图、项目卡、图标贴纸、统计与真实贡献热力图的 SVG 渲染。
- `scripts/project-art.mjs`：仓库主题插画与集合内去重分配，保持同仓库在全部尺寸和主题中使用同一图案。
- `scripts/projects.mjs`：结合 Stars 与 `pushedAt` 的确定性选仓库规则，Fork 仅补足缺位。
- `scripts/build-profile.mjs`：从配置生成静态配图与 README。
- `scripts/github-data.mjs`：读取公开 GitHub 元数据和贡献日历，验证完整性。
- `scripts/repository-activity.mjs`：完整读取展示仓库的默认分支提交，汇总最近 12 个 UTC 自然周的活动。
- `scripts/update-profile.mjs`：成功取得数据后更新数据快照、统计和贡献图。
- `.github/workflows/update-profile.yml`：手动与定时执行生成任务，仅在生成物有变化时提交。
- `preview/`：供本地验收的 README 预览与维护说明，不作为 GitHub 首页发布入口。

## 数据与动效

- 统计为公开仓库数、本人公开非 fork 仓库的累计 Stars、GitHub 公开贡献日历的近一年贡献。
- 统计卡下方不再展示计数口径与更新日期说明；口径保留在本文，快照采集时间保存在 `data/github.json` 的 `updatedAt`。
- 首次本地生成使用 GitHub 的公开 REST 和贡献日历；Actions 使用内置 `GITHUB_TOKEN` 查询，用户无需在聊天提供任何凭证。
- 贡献热力图的方格日期、等级和数量均来自真实数据；贡献为 0 时显示空格，不填充演示记录。桌面近一年，手机最近 26 周，带月份、星期和图例。
- 只有头图包含打字机动画，并为“减少动态效果”提供静态显示；贡献区始终静态。
- 项目卡每行两张，每张占内容栏的 50%，链接间不插入空白，卡片素材自带边距形成间隔，避免 320px 屏幕因空白掉列；四张卡片各自保留链接，More 单独放在下方。
- 项目卡分为桌面 400×132、紧凑横版 260×154、手机竖版 156×224 三种素材。1150px 以下采用紧凑横版，覆盖 GitHub 侧栏挤占正文的中等屏幕；600px 以下使用竖版。窄屏会重新排布标题、介绍和真实语言/Stars/Fork 信息，避免直接缩小横卡。英文单词整体换行，超长词才按字符拆开。
- 仓库插画用墨色描边、错位色块和几何图形构成。九个候选仓库分别使用指南针、消息工具栏、拼图、地图、叠层、柱状图、定时书签、剪贴板和手册。图案在 80×80 画布上绘制，三种卡片均等比缩放。
- 生成时先保留有效且不冲突的 `projectArt` 映射，再按仓库名为其余项目分配本组未使用的图案。更换排序不会改变同一组仓库的图标。新增仓库未配置主题时，图案可能随同组项目变化。需要固定图案时，在 `profile.json` 中为仓库指定一个独立的主题名。
- 每张项目卡底部显示近 12 周真实提交折线，卡片尺寸不变。数据来自公开 REST `repos/{owner}/{repo}/commits`：固定默认分支 HEAD 后，读取指定窗口的全部分页；按提交的 committer 日期归入 UTC 周日开始的自然周，最后一周截至采集时刻。包含所有贡献者的普通提交，排除 merge commits，与个人贡献热力图的口径不同。仅触发一次 push 或推送其他分支，不一定产生新的计数。
- 折线在每张卡片内按该仓库最高周计数缩放，用于看最近变化，不能跨卡比较绝对量。12 个点表示 12 周，卡片不显示周数标签；图片 alt 与 SVG 描述保留总数和每周计数，真实零显示平线。源码与快照保留来源、窗口和计数，不保存提交作者、邮箱或消息。
- GitHub 没有提供受支持的 README 原生活跃度小折线嵌入组件。保留公开数据生成仓库内 SVG 的方式；不把内部页面组件或未公开接口作为图片来源。README 使用受支持的图片与 `picture` 标记展示。
- 仓库语言与 Stars 采用带完整描边的轻量标签：语言淡蓝底、Stars 暖黄底，深色主题分别对应深蓝与棕金底。语言使用内嵌 JavaScript / TypeScript / Python / Java / C++ 图标，其他语言回退代码图标，未标注语言显示 Repository；星标采用自绘矢量五角星。长语言可缩写并保留完整描述，Stars 与 Fork 不截断。标签和折线保持各自间距，不增加卡片画布尺寸。
- 活动沿用每天 UTC 22:17（北京时间次日 06:17）的自动更新，也可手动运行原有工作流；不会在每次其他仓库 push 后立即刷新。GitHub 调度、统计与图片缓存可能延迟。任一活动请求失败、结构异常、重复提交，或读满 20 页（每页 100 条）仍未确认结束时，中止整轮更新并保留旧发布文件，避免把未知数据当成零；这一保守上限可完整计数至 1999 条。未采用可能返回 202 的仓库周统计接口。
- 头图、技术栈、统计、热力图均填充正文宽度，与项目区外沿对齐；不使用依赖自定义 CSS 的网页布局。
- Languages 与 Exploring 为带描边的贴纸分组，Python、Java、LLMs、AI Agents、Agent Coding 各有自包含矢量图标，深浅色与手机均保留。
- SVG 根节点统一声明苹方优先字体，标签与正文使用同一字体家族，通过字号、字重和留白区分层级。无苹方的设备使用回退字体；不附带字体文件。GitHub 原生导航、章节标题与 Markdown 正文由 GitHub 控制字体。
- README 不保留预览中的暂停按钮：外链 SVG 以图片形式展示，交互按 GitHub 支持范围适配。

## 验收范围

检查 XML、相对链接、配置与文案一致性、数据来源和失败不覆盖机制；检查深浅色及 320/375 像素屏幕下的可读性；验证动画实际变化。

已按用户授权发布到同名 Profile 仓库；后续局部优化同步到该仓库，不修改其他项目。

## 依据

- GitHub Markup sanitization：https://github.com/github/markup
- Profile README：https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme
- 主题配图：https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#specifying-the-theme-an-image-is-shown-to
- 贡献日历：https://github.com/users/VicissitudeYW/contributions
- 项目资料：https://github.com/VicissitudeYW/dsh-btw-explore / https://github.com/VicissitudeYW/dsh-message-toolbar
- 2026-12-02 仓库列表字段与分页通过 Context7 `/websites/github_en_rest`、GitHub 官方参考和实际 REST 响应交叉核对。
- 2026-12-12 提交列表与仓库周统计通过 Context7 `/websites/github_en_rest` 和 GitHub 官方 REST 文档交叉核对：https://docs.github.com/en/rest/commits/commits 与 https://docs.github.com/en/rest/metrics/statistics 。
