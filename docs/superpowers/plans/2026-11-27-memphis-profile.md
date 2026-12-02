# Memphis GitHub Profile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 完成用户已定稿样式和文案的可提交 GitHub Profile。

**Architecture:** Markdown 组织语义内容，仓库内 SVG 负责视觉与动效；Node.js 内置模块获取、校验并渲染真实 GitHub 数据。定时工作流仅更新生成资源。

**Tech Stack:** Node.js 24、Markdown、SVG、GitHub Actions，无生产 npm 依赖。

**Spec:** `docs/design.md`，来自已确认的会话视觉方案及用户正式材料。

## Global Constraints

- 用户名 `VicissitudeYW`；打字机文字 `Agent Coding Developer 😉`。
- 两个展示项目仅限用户指定的公开仓库；不增加外部社交账号。
- 技术栈区分 Python/Java 与正在探索的 LLMs/AI Agents/Agent Coding。
- 动态数据不得伪造；远程失败时不得用 0 覆盖历史数据。
- 保持紧凑项目卡片、深浅色和手机可读性。
- 本地完成并验收，不创建或推送远程仓库。

## Review Focus

- 零贡献是真实有效数据，应仍可生成可见的蛇动效。
- API 限流、异常响应或贡献日历结构变化应报错并保留现有文件。
- 对含特殊字符及表情的文字正确转义，SVG 不引入脚本或 foreignObject。
- 统计聚合按约定处理 fork、分页和公开数据，不将部分列表当完整结果。
- 移动端选择对应配图，正文与长项目名不发生横向溢出。

## Task 1: 文案和静态配图

**Files:** `profile.json`、`README.md`、`scripts/artwork.mjs`、`scripts/build-profile.mjs`、`assets/`。

**Interfaces:** 配置为唯一文案源；渲染函数返回 SVG 字符串，生成脚本以 UTF-8 写入。

- [x] 固定用户正式文案、两个已核对项目简介及探索标签。
- [x] 生成宽屏/手机头图、深浅色横向卡片、便签和贴纸。
- [x] 生成使用原生链接与 picture 的 README。
- [x] 运行 `node scripts/build-profile.mjs`；所有静态引用均存在。

## Task 2: 真实数据与更新任务

**Files:** `scripts/github-data.mjs`、`scripts/update-profile.mjs`、`data/github.json`、`assets/generated/`、`.github/workflows/update-profile.yml`、`tests/profile.test.mjs`。

**Interfaces:** 数据模块返回 `{username, updatedAt, publicRepos, stars, contributionTotal, calendarRange, days, sources}`；范围含 `{from,to,kind}`，每个 day 含 `{date,count,level}`。渲染器消费已验证数据；工作流调用 `node scripts/update-profile.mjs`。

- [x] 先加入零贡献、失败响应、分页聚合、日期/数量校验与 XML 转义等数据完整性测试，运行并确认相关功能缺失时失败。
- [x] 实现公开 REST/日历及有 token 时的 GraphQL 路径。
- [x] 实现全部远程请求和校验完成后才写入的更新流程。
- [x] 生成统计和贡献蛇图，配置固定 SHA 的 checkout/setup-node 工作流。
- [x] 运行 `node --test`，22 项通过；尝试在线更新并记录匿名限流，使用同轮已核对快照完成可复现构建。

## Task 3: 验收与交付

**Files:** `preview/`、`docs/verification.md`、`docs/publishing.md`、`scripts/check-profile.mjs`。

**Interfaces:** 本地预览读取实际 README 和生成文件，不复制一套演示内容。

- [x] 检查 SVG XML、相对链接、个人文案、敏感内容和工作流边界。
- [x] 在浏览器验收深浅色、320/375 像素和 SVG 动画。
- [x] 根据发现修复生成器及数据校验后重新生成和检查。
- [x] 记录已验证内容与尚未远程执行的边界，清理本任务临时清单。

## 执行记录

当前会话直接实施；视觉方向和内容已由用户确认。计划工具不可调用，进度同时记入项目根 CSV；无需重复索要视觉审批。

本地成果已完成；最终复核关闭 3 项数据完整性问题，22 项测试、26 张 SVG 严格 XML、资源一致性和项目在线链接检查通过。未创建远程仓库或推送；远程 Actions 和 GitHub 最终渲染保留到发布后验收。
