# VicissitudeYW Profile 设计与实施约定

已确认依据：本会话选定的复古孟菲斯预览、紧凑横向项目卡片，以及用户于 2026-11-27 提供的正式文案和项目链接。

## 交付目标

- 制作可直接放入 `VicissitudeYW/VicissitudeYW` 的 Profile README。
- 保留奶油、蓝、粉、黄、薄荷绿、粗线条、纸张与胶带拼贴；项目卡片保持紧凑。
- 显示名为 `VicissitudeYW`，打字机文字为 `Agent Coding Developer 😉`。
- 中文简介、英文小标题；不增加博客、邮箱或其他社交账号。
- 技术栈明确写 Python、Java；LLMs、AI Agents、Agent Coding 作为探索方向，不增加未经确认的框架熟练度。
- 展示 `dsh-btw-explore` 和 `dsh-message-toolbar`，介绍以各仓库当前公开 README 为依据。
- 近况：正在学习 Agent 相关知识。

## 实现选择

GitHub 会清理 README HTML 中的脚本、内联样式及 class/id，因此不直接发布预览页的 HTML/CSS/JS。正式版采用原生 Markdown、可点击的 SVG 配图、SVG 动效和 GitHub Actions。GitHub 自身的头像、侧栏和导航仍由 GitHub 展示。

沿用当前设计，采用仓库内自有 SVG 与生成脚本：完整控制孟菲斯配色和移动端字号，配图在同一仓库中即可显示。第三方托管统计服务和整页静态大图均不作为实现依赖。

源码分工：

- `profile.json`：正式文案、技术栈、项目链接和配色。
- `scripts/artwork.mjs`：头图、项目卡、技术贴纸、便签、统计与真实贡献蛇图的 SVG 渲染。
- `scripts/build-profile.mjs`：从配置生成静态配图与 README。
- `scripts/github-data.mjs`：读取公开 GitHub 元数据和贡献日历，验证完整性。
- `scripts/update-profile.mjs`：成功取得数据后更新数据快照、统计和贡献图。
- `.github/workflows/update-profile.yml`：手动与定时执行生成任务，仅在生成物有变化时提交。
- `preview/`：供本地验收的 README 预览与维护说明，不作为 GitHub 首页发布入口。

## 数据与动效

- 统计为公开仓库数、本人公开非 fork 仓库的累计 Stars、GitHub 公开贡献日历的近一年贡献。
- 首次本地生成使用 GitHub 的公开 REST 和贡献日历；Actions 使用内置 `GITHUB_TOKEN` 查询，用户无需在聊天提供任何凭证。
- 贡献蛇图的方格日期、等级和数量均来自真实数据；若贡献为 0，显示空格与游走的蛇，不填充演示记录。
- SVG 内置打字机与蛇的动画，并为“减少动态效果”提供静态显示。
- README 不保留预览中的暂停按钮：外链 SVG 以图片形式展示，交互按 GitHub 支持范围适配。

## 验收范围

检查 XML、相对链接、配置与文案一致性、数据来源和失败不覆盖机制；检查深浅色及 320/375 像素屏幕下的可读性；验证动画实际变化。

本轮只制作本地可提交成果，不创建远程仓库、不推送、不修改另外两个项目。

## 依据

- GitHub Markup sanitization：https://github.com/github/markup
- Profile README：https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme
- 主题配图：https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#specifying-the-theme-an-image-is-shown-to
- 贡献日历：https://github.com/users/VicissitudeYW/contributions
- 项目资料：https://github.com/VicissitudeYW/dsh-btw-explore / https://github.com/VicissitudeYW/dsh-message-toolbar
- Context7 当前未提供可调用工具；以上约束以 GitHub 自身文档和源码交叉核对。
