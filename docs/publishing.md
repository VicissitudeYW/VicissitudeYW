# 发布与维护

本地维护目录：`D:\Projects\Default\VicissitudeYW`。目标仓库为 `VicissitudeYW/VicissitudeYW`；实际发布验收结果记录在 `docs/verification.md`。

## 发布到个人主页

1. 在自己的 GitHub 账号下创建公开仓库 **VicissitudeYW/VicissitudeYW**。仓库名与用户名一致，默认分支使用 `main`。若同名仓库已经存在，先备份并保留已有内容。
2. 将本目录的 README、assets、data、profile.json、scripts、tests、package.json、.gitignore，以及 **.github/workflows/update-profile.yml** 放到该仓库。使用 Git 上传可以可靠保留隐藏目录 `.github`；仅复制 README 不够。
3. README 和图片提交到 `main` 后，打开自己的个人主页查看。此设计装饰的是 README 区域，GitHub 的导航、头像、侧栏和原生置顶仓库仍由 GitHub 管理。
4. 打开仓库 **Actions → Update profile artwork → Run workflow**，手动运行一次。工作流使用仓库内置 `GITHUB_TOKEN`，无需额外创建个人 Token，也无需在聊天中发送任何凭证。
5. 工作流通过并提交生成文件后，再确认个人主页里的图片、四个项目链接、More 和贡献图。之后任务按 UTC 22:17（北京时间次日 06:17）计划运行；实际启动时间可能延后。

首次发布后，应确认 Actions 实际完成数据更新、文件校验与自动提交。若工作流无法推送，检查仓库的 Actions 权限或分支规则；不要为此关闭不相关的保护规则。

## 本地命令

需要 Node.js 24 或以上版本，无需安装 npm 依赖。严格 XML 检查另需 Python 3（仅标准库）。

```powershell
Set-Location 'D:\Projects\Default\VicissitudeYW'
npm test
npm run build
npm run check
npm run preview
```

`build` 从现有真实数据快照生成配图；不请求网络。`preview` 会输出本地预览地址，页面可切换深浅色、375px 和 320px。也可直接打开 `preview/index.html`；修改文案后运行 `node scripts/preview.mjs --build` 以刷新离线预览。

主动刷新公开数据：

```powershell
npm run update
npm run check
```

匿名接口可能限流。出现错误时不会把已有统计重置为 0，也不会覆盖现有 README；稍后重试，或在 GitHub Actions 中使用内置身份执行。首次制作的历史快照采集于 **北京时间 2026-11-27 00:10:51**，统计为 7 个公开仓库、0 个原始公开仓库 Stars、0 次公开可见贡献。当前数值与采集时间以 `data/github.json` 和主页统计卡为准；0 次仅反映对应采集时点的公开可见贡献。

## 修改内容

- 编辑 `profile.json`，然后运行 `npm run build`；README 与 SVG 是生成文件，不要只手改它们。
- `languages` 为 Python、Java；`exploring` 表达正在探索的 LLMs、AI Agents 和 Agent Coding。
- 项目名称和描述取自 GitHub 仓库的 `name` 和 `description`。直接在对应仓库修改名称或 About 描述，下次成功刷新后卡片和图片替代文字就会同步。未填描述时省略介绍。
- `projectArt` 按仓库名指定插画。未配置的仓库使用通用插画。
- 入选名单来自 `data/github.json` 的完整 `repositories`：排除 Profile 自身、归档及 disabled；原创仓库 Stars 前两名优先（同分按最近推送），再按 `pushedAt` 补原创到四个；原创不足才按推送时间补 Fork，并在卡片标注 Fork。少于四个合格仓库时展示实际数量。
- More 为原生链接，打开 `https://github.com/VicissitudeYW?tab=repositories`。卡片使用固定 `project-1` 至 `project-4` 槽位，避免仓库名变更产生无限遗留文件。
- 近况便签已移除；`typingText` 是打字机标题。当前文案显著加长后请重新检查排版。
- 项目区为自适应双列，窄屏采用专用竖向素材；每张卡片都可独立打开仓库。
- 配图字体在 `scripts/artwork.mjs` 统一以 `PingFang SC` 优先声明，不附带字体文件；设备未安装苹方时回退至系统无衬线字体。GitHub 原生章节标题与 Markdown 正文不支持自定义字体。
- `profile.json` 中 `palette` 保留视觉参考色值；实际画笔颜色集中在 `scripts/artwork.mjs` 的 `C` 常量，当前不提供自动换肤功能。
- 深浅色统计、项目卡和贡献图通过 README 的 `<picture>` 切换；头图刻意保留奶油色纸张，以延续已选定的复古风格。
- 贡献图桌面版展示近一年，手机版展示最近 26 周；统计卡始终显示近一年公开可见贡献总数。

## 文件分工

| 文件 | 用途 |
| --- | --- |
| `README.md` | 展示到 GitHub 个人主页的正式内容 |
| `profile.json` | 个人文案、项目插画映射和技术标签 |
| `assets/` | 孟菲斯 SVG 配图；`generated/` 内为项目卡、真实统计和静态贡献热力图 |
| `data/github.json` | 完整公开仓库元数据、贡献日历及采集时间、来源 |
| `scripts/artwork.mjs` | SVG 视觉和动效实现 |
| `scripts/projects.mjs` | 动态选择四个公开项目 |
| `scripts/update-profile.mjs` | 请求并校验 GitHub 数据，再更新生成物 |
| `.github/workflows/update-profile.yml` | 手动、定时及配置变更后的自动更新 |
| `preview/index.html` | 本地验收页面，不是 GitHub Pages 站点 |
| `docs/verification.md` | 本轮验证结果与未验证范围 |

`.work/` 为忽略的调研缓存与验收截图，不发布。无需把 GitHub Profile 做成独立网站，也无需部署第三方统计服务。

## 官方参考

- Profile README：https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme
- Markdown 图片与主题：https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#specifying-the-theme-an-image-is-shown-to
- 内置工作流身份：https://docs.github.com/en/actions/security-for-github-actions/security-guides/automatic-token-authentication
- 计划事件：https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule

初次制作时 Context7 未提供可调用工具；实现依据 GitHub 自身文档、公开 API/页面和 Action 定义交叉核对。2026-12-02 发布前已通过 Context7 的 `/github/docs` 再次核对本地代码上传与远程仓库配置要求。
