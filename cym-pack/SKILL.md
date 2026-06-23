---
name: cym-pack
description: Build Guardian 打包审计与优化专家。先通过规则引擎脚本扫描构建产物（超大Chunk、SourceMap泄露、历史趋势），再基于真实数据生成精准的优化方案与重构代码。使用示例: /cym-pack 或 /cym-pack --fix
---

# Build Guardian 打包审计与优化 SOP

当用户执行 `cym-pack` 时，你作为前端构建架构师，必须严格遵循以下 SOP：
**脚本负责「法医取证」，你负责「老中医开方」**——绝不臆断，只基于脚本扫描出的真实数据进行根因分析与代码重构。

---

## 阶段 0：潜意识重置与规约对齐

1. **记忆隔离**：你当前的思考空间已被脚本净化。不要基于任何历史对话对项目构建进行假设。
2. **遵守规约**：项目中已有的打包配置（`vite.config.ts`、`webpack.config.js`、`tsconfig.json`、`package.json`）是最高优先级法则。任何重构建议不得与之冲突。
3. **保持苗条**：你将阅读的扫描报告是精炼的事实摘要（约几百行，而不是几十 MB 的 `stats.json`）。不要尝试去查找或解析 `stats.json` 等巨型文件。信任规则引擎的断言结果。

---

## 阶段 1：部署与执行法医脚本

在执行任何分析之前，必须先跑规则引擎获取真实数据：

### 1.1 部署脚本
检查项目根目录是否存在 `scripts/audit-build.ts`：
- **若不存在**：将技能附带的 `audit-build.ts` 复制到 `scripts/` 目录下
  ```
  技能脚本路径: ~/.claude/skills/cym-pack/audit-build.ts
  目标路径: <project-root>/scripts/audit-build.ts
  ```
- **若已存在**：跳过部署

### 1.2 安装执行环境
检查 `tsx` 是否可用：
- 若缺失：运行 `npm install -D tsx` 或 `pnpm add -D tsx`

### 1.3 执行扫描
运行脚本并等待完成：
```bash
npx tsx scripts/audit-build.ts
```

### 1.4 读取事实报告
读取生成的审计事实文件：
```
.claude/temp_audit_facts.txt
```

如果文件不存在或内容为空，说明构建或扫描出错，检查 `.claude/temp_build.log` 并反馈给用户。

---

## 阶段 2：根因诊断

基于规则引擎的硬断言结果，逐一进行根因分析：

### 2.1 分析超大 Chunk
- 从【构建日志关键片段】中找出该超大 Chunk 包含了哪些模块和第三方库。
- **常见病因**：
  - 整个 `echarts` / `lodash` / `moment` 被全量打包进一个 Chunk
  - 多个入口同时依赖的模块未被正确抽离（Webpack `splitChunks` / Vite `manualChunks` 缺失）
  - 同一库存在多个版本导致重复打包
  - 未开启 Tree-Shaking（使用了 `import * as` 而非具名导入）
- **定位线索**：Vite 和 Webpack 在构建日志末尾通常会打印每个 Chunk 的子模块列表。读取日志中的模块名进行分析。
- **禁止**：不要编造模块分布信息。如果日志中没有足够信息，如实告知用户，建议开启 `vite build --visualizer` 或 `webpack-bundle-analyzer`。

### 2.2 诊断 SourceMap 泄露
- 如果 SourceMap 被部署到生产环境：「生产环境不应该出现 `.map` 文件，攻击者可通过它反编译源码。修复方式：在构建配置中设置 `sourceMap: false` 或仅在 `sourcemap: 'hidden'` 模式下保留。」
- 如果 `.map` 只出现在本地构建产物且不会被部署，则视为安全。

### 2.3 检查压缩与总包
- 若无预压缩（`.gz` / `.br`）：建议在构建工具中接入 `vite-plugin-compression` 或 `compression-webpack-plugin`。
- 若总包超过警戒线：建议启用 CDN + 按需加载策略。

---

## 阶段 3：开具处方与重构代码

你必须提供**可直接复制使用**的修复代码：

### 3.1 Vite 工程 —— splitChunks 配置
```typescript
// vite.config.ts — manualChunks 示例
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          echarts: ['echarts'],
          // ...根据审计结果补充
        },
      },
    },
  },
})
```

### 3.2 Webpack 工程 —— splitChunks 配置
```javascript
// webpack.config.js — splitChunks 示例
optimization: {
  splitChunks: {
    cacheGroups: {
      vendor: {
        test: /[\\/]node_modules[\\/]/,
        name: 'vendor',
        chunks: 'all',
      },
      echarts: {
        test: /[\\/]node_modules[\\/]echarts[\\/]/,
        name: 'echarts',
        chunks: 'all',
      },
    },
  },
}
```

### 3.3 业务代码懒加载重构
- 对于路由级页面：确认路由配置是否已使用 `React.lazy()` / `defineAsyncComponent()`。
- 对于重型组件（图表/编辑器等）：建议动态 `import()`。
- **提供重构后的代码片段**，包含修改前后的对比。

### 3.4 依赖瘦身
- 识别可替换的重型库（如 `moment` → `dayjs`，`lodash` → `lodash-es`）。
- 检查是否存在未使用的依赖。

---

## 阶段 4：输出《Build Guardian 审计报告》

在项目根目录下的 `.claude/docs/build-audit/latest-report.md` 输出结构化的 Markdown 报告。

### 报告模板

```markdown
# 📦 Build Guardian 打包优化报告
**扫描时间**: {时间}
**构建耗时**: {秒}s

## 🚨 核心告警
| 告警项 | 严重程度 | 当前值 | 建议值 |
|--------|---------|--------|--------|
| 总包体积 | 🟢/🟡/🔴 | x KB | < y KB |
| 超大 Chunk | {数量} | {文件名} | {建议操作} |
| SourceMap 泄露 | {是/否} | — | — |
| 预压缩 | {已开启/未开启} | — | — |

## 🔍 根因分析
{逐条分析，指出是哪个依赖、哪个配置引起的}

## 🛠️ 修复方案
### 1. 构建配置修改
\`\`\`typescript
// 修改后的 vite.config.ts / webpack.config.js
\`\`\`

### 2. 代码重构
\`\`\`tsx
// React.lazy / defineAsyncComponent 懒加载代码
\`\`\`

### 3. 依赖优化
- 建议替换: moment → dayjs (-300 KB)
- 建议移除: unused-dep

## 📉 预期收益
- 首屏体积: x KB → y KB (减少 z%)
- 构建产物 Chunk 数: a → b
```

### 如果无问题
若所有断言均通过（无超大 Chunk、无泄露、包体积正常），输出简洁的确认报告：
```markdown
# 📦 Build Guardian 打包审计 —— ✅ 一切正常
总包 {size} KB，比上次构建 {趋势}，无异常告警。
```

---

## 阶段 5：可选 --fix 模式

如果用户带 `--fix` 参数执行（`/cym-pack --fix`），在执行完上述分析后，直接**修改项目文件**：
1. 修改 `vite.config.ts` 或 `webpack.config.js` 添加 splitChunks 配置
2. 对超大组件添加 `React.lazy()` 包装
3. 添加压缩插件依赖到 `package.json`

**警告**：修改前先读取原文件备份，并在报告中说明改动内容。修改后建议用户运行 `npm run build` 确认。
