# CYM-Pack — Build Guardian 打包审计与优化

> 先通过规则引擎扫描构建产物，再基于真实数据生成精准优化方案与重构代码

[![Skill Type](https://img.shields.io/badge/type-Claude%20Code%20Skill-blue)](#)
[![Scope](https://img.shields.io/badge/scope-Build%20Optimization-orange)](#)
[![Tools](https://img.shields.io/badge/tools-Vite%20%7C%20Webpack-lightgrey)](#)

## 概述

CYM-Pack 是前端构建产物的"体检医生"。它先通过规则引擎脚本 `audit-build.ts` 对 `dist` 目录进行法医式取证扫描，检测超大 Chunk、SourceMap 泄露、压缩缺失和历史趋势；再基于扫描事实进行根因分析，输出可直接落地的构建配置优化和代码重构方案。

### 解决的核心问题

1. **超大 Chunk**：`echarts`/`lodash`/`moment` 等重型库全量打包
2. **SourceMap 泄露**：`.map` 文件被部署到生产环境，可反编译源码
3. **压缩缺失**：未开启 Gzip/Brotli 预压缩
4. **包体积膨胀**：无法追踪每次构建的包体积变化趋势

## 项目结构

```
cym-pack/
├── SKILL.md              # Claude Code Skill 定义
├── audit-build.ts        # 构建法医扫描脚本
└── README.md
```

## 核心工作流 (SOP)

### 阶段 1：部署与执行法医脚本

1. 将 `audit-build.ts` 部署到项目 `scripts/` 目录
2. 安装 `tsx` 运行时
3. 运行 `npx tsx scripts/audit-build.ts`
4. 读取 `.claude/temp_audit_facts.txt` 审计事实报告

### 阶段 2：根因诊断

基于规则引擎的硬断言进行逐项分析：

| 检测项 | 阈值 | 常见病因 |
|--------|------|---------|
| 超大 Chunk | >500KB | 全量打包重型库、splitChunks 配置缺失、多版本重复打包 |
| SourceMap 泄露 | .map 文件存在 | 生产构建未关闭 sourceMap |
| 总包告警 | >1500KB | 未启用 CDN、未按需加载 |
| 预压缩缺失 | 无 .gz/.br | 未接入 compression 插件 |

### 阶段 3：开具处方与重构代码

提供可直接复制的配置修复代码：

**Vite splitChunks：**
```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          echarts: ['echarts'],
        },
      },
    },
  },
})
```

**Webpack splitChunks：**
```javascript
optimization: {
  splitChunks: {
    cacheGroups: {
      vendor: {
        test: /[\\/]node_modules[\\/]/,
        name: 'vendor',
        chunks: 'all',
      },
    },
  },
}
```

**懒加载重构：**
```tsx
// 路由级
const Dashboard = React.lazy(() => import('./pages/Dashboard'))
// 组件级
const HeavyEditor = React.lazy(() => import('./components/Editor'))
```

### 阶段 5：--fix 模式

携带 `--fix` 参数时，直接修改项目构建配置和代码文件。

## 使用方法

```bash
# 仅分析
/cym-pack

# 分析并自动修复
/cym-pack --fix
```

### 审计脚本 `audit-build.ts` 功能

| 层 | 功能 |
|----|------|
| L1 规则引擎 | 扫描 dist 目录，断言超大 Chunk、SourceMap、压缩 |
| L2 历史对比 | 记录每次构建总包大小，生成增量趋势 |
| L3 日志萃取 | 从构建终端日志提取模块分布信息 |

## 输出报告示例

```markdown
# 📦 Build Guardian 打包优化报告
**扫描时间**: 2026-06-23
**构建耗时**: 12.3s

## 🚨 核心告警
| 告警项 | 严重程度 | 当前值 | 建议值 |
|--------|---------|--------|--------|
| 总包体积 | 🔴 | 2340 KB | < 1500 KB |
| 超大 Chunk | 2 个 | vendor.js (890 KB) | splitChunks |
| SourceMap 泄露 | 是 | 3 个 .map 文件 | sourceMap: false |
| 预压缩 | 未开启 | — | compression-plugin |

## 🛠️ 修复方案
1. splitChunks 拆分 echarts/lodash
2. 关闭生产 sourceMap
3. 添加 vite-plugin-compression
4. moment → dayjs (-300 KB)

## 📉 预期收益
- 首屏体积: 2340 KB → 980 KB (-58%)
- Chunk 数: 5 → 12
```

## 设计哲学

- **脚本负责法医取证，AI 负责老中医开方**：不臆断，只基于真实扫描数据
- **信任规则引擎**：读取精炼的事实摘要，不解析巨型 `stats.json`
- **可操作**：所有建议附带可直接复制的代码

## 关联项目

- [cym-extract](../cym-extract/) — 组件提取 + 懒加载代码分割
- [cym-page](../cym-page/) — 页面级架构重构
