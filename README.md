# CYM Skills — Claude Code 技能集

> 一套面向全栈开发、UI 逆向工程和 AI 辅助重构的 Claude Code 技能集合

[![Skills](https://img.shields.io/badge/skills-7-blue)](#技能列表)
[![Platform](https://img.shields.io/badge/platform-Claude%20Code-purple)](#)

## 概述

CYM Skills 是专为 Claude Code 设计的一套专业技能集，涵盖前端重构、全栈审计、知识管理、构建优化和 UI 逆向工程等领域。每个技能都有严格的结构化 SOP（标准作业程序），确保 AI 执行结果的一致性和可靠性。

## 技能列表

### 🔧 前端工程

| 技能 | 描述 | 触发场景 |
|------|------|---------|
| [cym-extract](./cym-extract/) | 组件提取 + 懒加载优化 | 拆分臃肿组件、提取公共 UI 模块 |
| [cym-page](./cym-page/) | 数据驱动的页面级重构 | 巨石页面降维解耦 |
| [cym-pack](./cym-pack/) | 构建产物审计与优化 | 分析打包体积、超大 Chunk 检测 |

### 🔗 全栈工程

| 技能 | 描述 | 触发场景 |
|------|------|---------|
| [cym-fulltask](./cym-fulltask/) | 全栈链路追踪与审计 | 功能模块全栈审查、AC 防回归验证 |
| [cym-context](./cym-context/) | AI 项目知识沉淀 (APKS) | 模块开发完成后的归档沉淀 |

### 📱 UI 逆向工程

| 技能 | 描述 | 触发场景 |
|------|------|---------|
| [app-ui-crawler](./app-ui-crawler/) | Appium 真机 UI 自动化遍历 | 移动端 App UI 结构提取 |
| [layout-engine-mcp](./layout-engine-mcp/) | 纯几何布局推断引擎 | 扁平坐标 → Flexbox 树 + Figma JSON |

## 安装与使用

### 前置要求

- Claude Code CLI（`@anthropic-ai/claude-code`）
- Node.js 18+（部分技能需要 `tsx` 运行时）
- Python 3.10+（UI 逆向技能）

### 安装技能

将技能目录复制到 Claude Code 的技能目录：

```bash
# 克隆仓库
git clone https://github.com/05ch/cym-skills.git

# 复制技能到 Claude Code 技能目录
cp -r cym-skills/* ~/.claude/skills/
```

### 使用技能

在 Claude Code 中直接通过斜杠命令调用：

```bash
/cym-extract          # 提取公共组件
/cym-page             # 重构臃肿页面
/cym-fulltask         # 全栈模块审计
/cym-context          # 知识归档
/cym-pack             # 构建审计
/app-ui-crawler       # UI 自动化遍历
/layout-engine-mcp    # 布局推断
```

## 技能架构设计

每个 CYM 技能遵循统一的设计模式：

```
SKILL.md          # 技能定义 + SOP 标准作业程序
README.md         # 详细文档
[辅助脚本]         # 可选的构建/扫描脚本
```

### SOP 设计哲学

- **阶段化执行**：每个技能分为 4-5 个阶段，逐步推进
- **红线纪律**：不可违背的核心约束（如零幻觉、零隐私泄漏）
- **记忆隔离**：每个技能开始时重置上下文假设
- **可验证输出**：结构化报告格式，方便人工审核

## 关联项目

这些技能通常与以下 MCP 服务配合使用：

- [app-ui-crawler-mcp](https://github.com/05ch/app-ui-crawler-mcp) — App UI 爬虫 MCP 服务
- [layout-engine-mcp](https://github.com/05ch/layout-engine-mcp) — 布局推断引擎 MCP
- [visual-diff-mcp](https://github.com/05ch/visual-diff-mcp) — 视觉差异对比 MCP
- [flutter-sandbox-mcp](https://github.com/05ch/flutter-sandbox-mcp) — Flutter UI 沙箱渲染 MCP

## 许可证

MIT License
