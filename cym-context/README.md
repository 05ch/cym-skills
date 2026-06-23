# CYM-Context — AI 项目知识沉淀系统 (APKS)

> 全自动、零幻觉地沉淀模块调用链、带状态机的 ADR、高密度高速缓存以及风险接力棒

[![Skill Type](https://img.shields.io/badge/type-Claude%20Code%20Skill-blue)](#)

## 概述

CYM-Context 是 **AI 项目知识沉淀系统 (APKS)** 的核心审计大脑。当开发者完成一个功能模块的开发或重构后，它自动扫描 git diff，生成结构化的知识文档——包括数据流转报告、带状态机的架构决策记录 (ADR)、微型架构图和双层内存缓存。

### 解决的核心问题

1. **AI 上下文丢失**：每次新会话 AI 都要重新理解项目
2. **文档腐烂**：手写文档跟不上代码变更
3. **决策追溯**：技术决策散落在聊天记录里
4. **风险遗忘**：开发者主观觉得"这里写得不够好"的直觉无法传递

## 知识库结构

```
.claude/
├── docs/{module-name}/
│   └── flow.md                 # 模块数据流转报告
├── adr/
│   └── ADR-XXX-xxx.md          # 带状态机的架构决策记录
├── architecture/
│   ├── tech-stack.md           # 激活态技术栈词典 (≤100行)
│   └── api-map.md              # 核心 HTTP 端点注册表 (≤100行)
├── context/
│   ├── current.md              # 高密度当前缓存 (≤10个模块)
│   ├── next-task.md            # 任务状态机 + Handoff 风险交接
│   └── history/{module}.md     # 轮转退出的历史模块
└── knowledge/
    └── index.json              # 扁平知识路由表
```

## 核心工作流 (SOP)

### 阶段 0：初始化与规约对齐
- 获取模块名称，记忆隔离，读取项目规约

### 阶段 1：物理 Diff 捕获
```bash
git diff HEAD > .claude/temp_build.diff
# 为空则降级为:
git diff HEAD~1 HEAD > .claude/temp_build.diff
```
**严格基于真实 git diff 分析，绝不语义猜测。**

### 阶段 2：防补间幻觉 — 四条红线

1. **仅基于事实**：只根据 diff 中真实变更推断数据流
2. **如实记录中间件**：Kafka/Redis 必须如实记录，不脑补 MVC
3. **诚实标注未知**：无法推断的部分明确标注
4. **工具验证怀疑**：用 grep/find 验证不确定的调用关系

### 阶段 3：知识落地

| 产出物 | 路径 | 说明 |
|--------|------|------|
| Flow Report | `.claude/docs/{module}/flow.md` | 功能目标 + 文件清单 + Data Flow |
| ADR | `.claude/adr/ADR-XXX-xxx.md` | 带状态机 (Accepted/Superseded/Deprecated) |
| Tech Stack | `.claude/architecture/tech-stack.md` | 轻量激活态技术栈 |
| API Map | `.claude/architecture/api-map.md` | 核心端点注册表 |
| Current Cache | `.claude/context/current.md` | 超轻量缓存 |
| Risk Handoff | `.claude/context/next-task.md` | 主观风险 + 未验证场景 |
| Knowledge Index | `.claude/knowledge/index.json` | 扁平实体路由表 |

### ADR 状态机

```
Accepted ──(被推翻)──→ Superseded
    └──(废弃)────────→ Deprecated
```

新 ADR 推翻旧决策时自动更新旧 ADR 状态并添加交叉引用。

## 使用方法

```bash
# Claude Code 中执行
/cym-context payment-module

# 或通过自动化脚本
npx tsx scripts/archive-module.ts payment-module
```

## 设计哲学

- **零幻觉**：所有知识锚定在真实 git diff 上
- **高密度**：每个文件严格控制大小，确保 AI 高速读取
- **可轮转**：双层内存分页，热数据 current.md，冷数据自动归档
- **风险传递**：Handoff 交接机制让 AI 继承"危机感"

## 关联项目

- [cym-fulltask](../cym-fulltask/) — 全栈功能模块优化
- [cym-page](../cym-page/) — 前端页面重构
