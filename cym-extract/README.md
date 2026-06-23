# CYM-Extract — 前端组件提取与性能优化

> 分析臃肿的前端页面，提取可复用的公共 UI 组件，并通过 Props 设计和 Lazy Loading 优化性能

[![Skill Type](https://img.shields.io/badge/type-Claude%20Code%20Skill-blue)](#)
[![Frameworks](https://img.shields.io/badge/frameworks-Vue%20%7C%20React-lightgrey)](#)

## 概述

CYM-Extract 是前端组件提取与性能优化专家。它分析臃肿的单文件组件，识别可复用的 UI 区块，设计规范的 Props 接口，并通过代码分割 (Code Splitting) 和懒加载 (Lazy Loading) 优化首屏性能。

### 解决的核心问题

1. **巨石组件**：一个文件上千行，难以维护
2. **代码重复**：不同页面有相似 UI 结构但各自实现
3. **首屏性能**：重型第三方库阻塞首屏渲染
4. **类型缺失**：组件 Props 使用 `any` 或凭空捏造的类型

## 核心工作流 (SOP)

### 阶段 1：静态扫描 — 识别 4 类代码异味

| 异味类型 | 特征 | 示例 |
|---------|------|------|
| **重复 UI 结构** | 相同 DOM 不同数据 | 列表项、数据卡片 |
| **庞大纯展示区块** | >50行模板，无复杂业务 | 页脚、SVG 图标组 |
| **独立业务模块** | 只依赖少量状态 | 通知弹窗、评论区 |
| **沉重第三方组件** | 体积大、非首屏必需 | Echarts、富文本编辑器 |

### 阶段 2：接口设计与解耦

- 严格定义 TypeScript `Props` 和 `Emits`
- **严禁组件直接调用全局状态**，必须通过 Props 传入

### 阶段 3：物理提取与创建

- 在新组件文件中转移结构、样式和 Helper 函数
- 确保完美 TypeScript 类型推断

### 阶段 4：懒加载代码分割

```typescript
// Vue 3
import { defineAsyncComponent } from 'vue'
const HeavyChart = defineAsyncComponent(() => import('./HeavyChart.vue'))

// React
import { lazy, Suspense } from 'react'
const HeavyChart = lazy(() => import('./HeavyChart'))
```

### 阶段 5：输出重构交付报告

包含拆分总结、Props 设计、性能优化成果。

## 重构前后对比

```
# 重构前
src/views/Dashboard.vue         (1200 行)

# 重构后
src/views/Dashboard/
├── index.vue                   (80 行)
├── components/
│   ├── StatCard.vue
│   ├── UserTable.vue
│   └── NotificationPanel.vue  (懒加载)
├── hooks/useDashboardData.ts
├── constants.ts
└── types.ts
```

## 使用方法

在 Claude Code 中遇到臃肿组件时执行 `/cym-extract`，提供目标文件路径和新组件存放目录。

## 设计哲学

- **纯粹性优先**：公共组件不依赖全局状态
- **类型安全**：消灭所有 `any`
- **性能优先**：首屏非必需组件强制动态导入

## 关联项目

- [cym-page](../cym-page/) — 数据驱动的前端页面级重构
- [cym-fulltask](../cym-fulltask/) — 全栈功能模块优化
- [cym-pack](../cym-pack/) — 构建产物审计与优化
