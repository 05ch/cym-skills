# CYM-Page — 数据驱动的前端巨石页面重构

> 先追踪后端接口生成 API 数据契约，再基于契约安全地将庞大前端视图拆解为逻辑、UI 和配置模块

[![Skill Type](https://img.shields.io/badge/type-Claude%20Code%20Skill-blue)](#)
[![Scope](https://img.shields.io/badge/scope-Frontend%20Architecture-brightgreen)](#)

## 概述

CYM-Page 是数据驱动的前端页面级架构重构专家。它颠覆了传统的"先拆 UI 再对接口"模式，改为先追踪后端接口生成 API 数据契约，再以契约作为唯一可信数据源（Single Source of Truth），安全地将巨石页面拆解为 types、constants、hooks 和 components 四层。

### 解决的核心问题

1. **类型与后端脱节**：前端类型定义是凭空捏造的，与真实接口不一致
2. **拆分导致 Bug**：不知道后端返回什么字段就盲目拆分，造成数据断裂
3. **巨石页面**：一个文件包含 UI、逻辑、配置、类型，数千行难以维护
4. **`any` 泛滥**：缺乏准确的类型约束

## 核心工作流 (SOP)

### 阶段 1：全链路追踪与 API 契约萃取（先摸清数据底牌）

```
静态扫描前端 → 提取所有 API Endpoints
     ↓
跨端追踪后端 → 找到 Controller/Service
     ↓
提取真实类型 → Request/Response TypeScript 定义
     ↓
生成 api-context.md → 该页面的数据契约文档
```

### 阶段 2：基于契约的"三板斧"重构

**第一斧：静态配置与类型剥离 (Constants & Types)**
```
constants.ts  ← 表单 Rules、Table Columns 等静态数据
types.ts      ← 从 api-context.md 提取的接口定义
```

**第二斧：业务逻辑剥离 (Hooks / Composables)**
```
hooks/usePageData.ts  ← 网络请求 + 分页逻辑
强约束：所有类型标注必须使用 types.ts 中的定义
```

**第三斧：私有组件拆解 (Private Components)**
```
components/*.vue  ← UI 子组件
强约束：Props 必须与 API 接口数据结构完美咬合
```

**终极一击：主页面瘦身**
```
index.vue  ← 仅保留组件骨架和状态下发 (≤100行)
```

### 阶段 3：输出重构交付报告

包含全链路追踪结果、新目录结构、核心代码块、架构收益总结。

## 使用方法

在 Claude Code 中对臃肿页面执行：

```bash
/cym-page
```

提供目标页面文件路径和新组件目录。

## 重构前后对比

```
# 重构前
src/views/UserManagement.vue    (2000+ 行)

# 重构后
src/views/UserManagement/
├── api-context.md              # API 数据契约 (SSOT)
├── index.vue                   # 入口骨架 (~80行)
├── types.ts                    # 类型定义 (与后端一致)
├── constants.ts                # 静态配置
├── hooks/
│   └── useUserData.ts          # 数据逻辑
└── components/
    ├── UserTable.vue           # Props: UserInfo[]
    ├── UserFilter.vue          # Props: FilterParams
    └── UserFormDialog.vue      # Props: UserFormData (懒加载)
```

## 数据契约示例 (api-context.md)

```typescript
// GET /api/users
interface ListUsersRequest {
  page: number
  pageSize: number
  keyword?: string
  status?: UserStatus
}
interface ListUsersResponse {
  total: number
  items: UserInfo[]
}
interface UserInfo {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
}
```

## 设计哲学

- **数据优先**：先摸清后端接口真实数据结构，再拆分 UI
- **契约驱动**：`api-context.md` 是所有拆分的唯一可信数据源
- **类型强绑定**：消灭所有 `any`，组件 Props 100% 对齐后端类型
- **三板斧节奏**：类型→逻辑→组件，有序递进不跳跃

## 关联项目

- [cym-extract](../cym-extract/) — 公共组件提取 + 懒加载
- [cym-fulltask](../cym-fulltask/) — 全栈功能模块审计
- [cym-context](../cym-context/) — 模块归档知识沉淀
