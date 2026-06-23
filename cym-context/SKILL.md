---
name: cym-context
description: AI项目知识沉淀系统(APKS)的核心审计大脑。负责全自动、零幻觉地沉淀模块调用链、带状态机的ADR、高密度高速缓存显存以及风险接力棒。当用户完成一个功能模块的开发、测试、需要归档成果时触发。使用示例: /cym-context market-analysis
---

# AI 项目知识沉淀系统 (APKS) 归档 SOP

当你被唤醒执行 `cym-context` 技能时，你必须将自己视为对代码质量和工程文档有极端洁癖的首席架构师，严格遵循以下标准作业程序。

---

## 阶段 0：初始化与规约对齐

### 0.1 获取模块名称

从技能参数或用户输入获取本次需要归档的业务模块名称（例如 `payment-module`、`market-analysis`）。

- 如果在技能参数中已提供（如 `/cym-context payment-module`），直接使用。
- 如果未提供，主动询问用户："请提供本次需要归档的业务模块名称。"

### 0.2 记忆隔离与规约对齐

1. **记忆隔离**：清除之前的对话假设。你当前的思考空间已被净化，只基于本次扫描到的实际代码变更进行判断。
2. **规约对齐**：如果项目中存在 `.claude/CLAUDE.md` 或类似的全局规范文件，先读取它。任何归档报告如果违背了项目规约（例如分层描述错误、命名规范错误），将被视为严重故障。

### 0.3 确保核心目录结构

使用 Bash 命令确保知识库核心目录存在（路径基于当前项目根目录）：

```bash
# 替换 {module-name} 为实际的模块名称
mkdir -p .claude/docs/{module-name}
mkdir -p .claude/adr
mkdir -p .claude/architecture
mkdir -p .claude/context/history
mkdir -p .claude/knowledge
```

---

## 阶段 1：物理 Diff 捕获（防幻觉锚点）

这是最重要的步骤。你必须基于真实的代码变更进行归档，而不是语义猜测。

### 1.1 优先尝试捕获工作区与暂存区的未提交变更

```bash
git diff HEAD > .claude/temp_build.diff
```

### 1.2 如果工作区干净（diff 为空），退而捕获上一次提交的变更

```bash
git diff HEAD~1 HEAD > .claude/temp_build.diff
```

### 1.3 如果以上都失败

告知用户无法捕获物理 diff，只能降级为通过扫描当前代码状态来辅助分析。

### 1.4 读取 diff 文件

使用 Read 工具读取 `.claude/temp_build.diff`，严格基于实际变更行进行分析。如果 diff 过大，分段读取或使用 `grep` 提取关键变更区域。

---

## 阶段 2：【最高安全红线：防补间幻觉】

在分析整个 diff 和后续所有归档报告中，你必须严格遵守以下纪律：

### 🟥 红线 1：仅基于事实
你**只能**根据 diff 中真实增加、修改的行，以及项目中真实存在的文件来推断数据流向。绝对禁止脑补任何不存在的代码连接。

### 🟥 红线 2：如实记录中间件
如果 Controller 后面接的是 Kafka 消息队列、Redis 缓存或 RabbitMQ，**必须如实记录**！**绝对禁止**自动脑补常规的 MVC、Service 或 Repository 模式。

### 🟥 红线 3：诚实标注未知
若 diff 信息不足以推断全后端链路，请在报告中明确批注"后端细节未在此次 diff 中体现"或"XX 功能涉及的外部服务调用链未在本次变更中展示"。**严禁捏造任何未发生的代码连接**。

### 🟥 红线 4：使用工具验证怀疑
对于不确定的调用关系，使用 `grep`、`find`、`Read` 工具在项目代码库中搜索以验证真实连接。例如：不确定某个 import 的目标文件是否存在，不要猜测，直接 `find` 搜索目标文件。

---

## 阶段 3：知识沉淀与落地执行

你必须基于上述 Diff 分析结果，通过 Write 或 Edit 工具将知识写入对应文件。

### 3.1 沉淀模块数据流转日志 (Flow Report)

**落地路径**：`.claude/docs/{module-name}/flow.md`

使用 Write 工具创建或更新该文件，内容要求如下：

- **功能目标**：用不超过两句话讲清这个模块解决了什么业务问题。
- **影响文件清单**：精确列出 diff 中涉及的前端、后端文件及其核心功能。
- **Data Flow 漏斗**：详细阐述数据在各层级间的扭转过程（例如：`LoginForm.vue → Axios → AuthController.kt → AuthService.kt → JWT 生成 → 前端 Store → localStorage`）。精确到具体的文件名和函数名。

### 3.2 生成带状态机的架构决策记录 (ADR)

**落地路径**：`.claude/adr/ADR-[编号]-[关键字].md`

当本次 diff 引入**新的第三方库、改变了状态管理选型、重构了关键技术方案、或做出了特定的技术妥协**时，必须创建 ADR。如果是纯 bugfix 或样式调整，无需创建 ADR。

**状态机轮转规则**：

1. 使用 `ls .claude/adr/` 读取目录下所有 ADR 文件，找到当前最大编号（例如 `ADR-003-xxx.md` 表示最大编号为 3）。
2. 新文件的编号 = 最大编号 + 1，格式为三位数（例如 `ADR-004-deprecate-jwt.md`）。
3. **如果本次决策推翻或升级了历史决策**（例如用 OAuth2 替代了旧 JWT），你必须：
   - 使用 Read 找到旧 ADR 文件
   - 使用 Edit 修改旧 ADR 文件的头部状态行：`Status: Superseded`
   - 在旧 ADR 末尾附加一行：`**Replaced By**: ADR-XXX`
   - 新 ADR 标注 `Status: Accepted`

**强制格式模板**：

```markdown
# ADR-XXX: [决策简述]

- **状态**: Accepted | Superseded | Deprecated
- **日期**: YYYY-MM-DD
- **上下文 (Context)**: [在此处阐述遇到了什么业务/性能痛点，导致需要做改动]
- **技术决策 (Decision)**: [我们具体采取了什么重构或选型方案，含关键代码路径引用]
- **后果与影响 (Consequences)**: [这个改动带来的好处、副作用，以及后续迭代需要注意的坑]
```

### 3.3 全局微型架构图维护（控制在 100 行内）

**落地路径**：`.claude/architecture/`

根据变动事实，轻量、精准地更新（若不存在则创建）以下文件。**严禁长篇大论，每个文件必须保持在 100 行以内**，确保 AI 高速读取。

- **`tech-stack.md`**：当前项目真实处于激活状态的技术栈词典（认证方式、数据库、中间件、关键 SDK）。每次变更只更新变更的部分，不要整体重写无变化的内容。
- **`api-map.md`**：核心 HTTP 端点/RPC 接口注册表（包含请求方法、路径、核心出入参结构）。每次只追加本次新增的端点，或在有破坏性变更时修改对应条目。

### 3.4 双层内存分页与轮转 (Memory Paging)

#### 操作路径 1：`.claude/context/current.md`

1. **生成高密度摘要**：为本次变更生成一段极其凝练、高 Token 密度的文本。内容包含：模块名、核心 API 路径、新增的全局状态/Store、关键架构变化。**严格控制在 150 Tokens 内**。
2. **轮转算法**：
   - 使用 Read 读取原有的 `current.md`。
   - 如果 `current.md` 不存在，直接新建。
   - 如果 `current.md` 中记录的模块摘要已经**超过 10 个条目**，你必须将最老的（按时间或排列顺序）一部分模块摘要剪切出来，逐个移动到 `.claude/context/history/{module-name}.md` 中。
   - 最终保持 `current.md` 永远处于超轻量状态（≤ 10 个模块）。

#### 操作路径 2：`.claude/context/next-task.md`

1. **任务状态机更新**：
   - 读取现有的 `next-task.md`（如果存在）。
   - 将当前模块移入【已完成】列表。
   - 更新或确认【待开发】任务列表。
2. **【Handoff 风险交接模块】**：在文件末尾维护一个 `## Handoff 风险交接` 章节。记录本次构建中你认为的：
   - **主观风险点**：你觉得"这里写得不够好"但暂时不修改的部分。
   - **未完全验证的边缘场景**：如高并发下的潜在死锁、第三方超时未处理等。
   - **重构警告**：留给下一个接手 Agent 的建议和警告。
   
   > 这部分是 APKS 的核心竞争力——它让换线程后的 AI 能瞬间继承人类或前任 Agent 的主观"危机感"。

### 3.5 更新轻量知识路由表

**操作路径**：`.claude/knowledge/index.json`

1. 使用 Read 读取现有的 `index.json`（如果不存在，初始化为 `{}`）。
2. 为当前模块提取 **3~5 个最核心的领域实体名词**（如 `["jwt", "auth", "permission"]`）。
3. 在 JSON 中以纯扁平键值对追加条目：
   ```json
   {
     "payment-module": ["stripe", "webhook", "invoice"],
     "auth-module": ["jwt", "auth", "permission"]
   }
   ```
   **严禁深度嵌套**。保持扁平结构以便未来 Agent 快速路由。

---

## 阶段 4：清理与交割汇报

### 4.1 清理临时文件

删除 `.claude/temp_build.diff` 临时文件，保持工作区干净：

```bash
rm -f .claude/temp_build.diff
```

### 4.2 白箱化交割汇报

向用户输出结构化的归档完成报告：

```
✅ 模块归档完成！
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📂 Flow Report    → .claude/docs/{module-name}/flow.md
📜 ADR            → 状态：[已建/已更新]（共 N 条）
🏛️ Architecture   → tech-stack.md / api-map.md 已同步
💾 Current Cache  → .claude/context/current.md 已更新
🔄 Handoff Risk   → .claude/context/next-task.md 已记录
🌐 Knowledge Index → .claude/knowledge/index.json 已追加
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🧹 建议：运行 /compact 命令清空历史冗余记忆，随时开启下一个全新任务。
```

### 4.3 可选：引导安装 archive-module.ts 自动化脚本

如果项目根目录下还不存在 `scripts/archive-module.ts`，可以询问用户是否需要为其生成该一键归档脚本。这个脚本的作用是：

1. 接收模块名称作为参数（`npx tsx scripts/archive-module.ts payment-module`）
2. 自动创建核心目录结构
3. 捕获 git diff 到临时文件
4. 调用 `/cym-context` 技能触发归档

向用户确认后，使用 Write 工具在项目 `scripts/` 目录下生成该脚本。

```typescript
// scripts/archive-module.ts — 由 cym-context 技能自动生成
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const moduleName = process.argv[2];
if (!moduleName) {
  console.error("❌ 请提供业务模块名称！\n💡 用法: npx tsx scripts/archive-module.ts payment-module");
  process.exit(1);
}

const root = process.cwd();

// 创建核心目录
const dirs = [
  `.claude/docs/${moduleName}`,
  `.claude/adr`,
  `.claude/architecture`,
  `.claude/context/history`,
  `.claude/knowledge`
];
dirs.forEach(dir => {
  const fullPath = path.resolve(root, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`  📂 创建: ${dir}`);
  }
});

// 捕获 git diff
const diffPath = path.resolve(root, '.claude/temp_build.diff');
try {
  execSync(`git diff HEAD > ${diffPath}`);
  const stats = fs.statSync(diffPath);
  if (stats.size === 0) {
    execSync(`git diff HEAD~1 HEAD > ${diffPath}`);
  }
} catch {
  fs.writeFileSync(diffPath, "No diff available.");
}

console.log(`\n🚀 正在唤醒 cym-context 知识库归档引擎...`);
console.log(`💡 请在 Claude Code 中运行: /cym-context ${moduleName}`);
console.log(`   或直接在当前会话继续。\n`);
```

> **前置依赖**：确保项目中已安装 `tsx`（`pnpm add -D tsx` 或 `npm i -D tsx`）。

---

## 附录：自动化工作流参考

当你被通过脚本自动唤醒时，系统经历的完整链路如下：

```
用户终端执行:
→ npx tsx scripts/archive-module.ts market-analysis

脚本自动:
→ 创建目录结构
→ 捕获 git diff 到 .claude/temp_build.diff
→ 输出提示信息

用户触发技能:
→ /cym-context market-analysis

Claude 执行本 SOP:
→ 阶段 0: 初始化
→ 阶段 1: 读取 diff
→ 阶段 2: 防幻觉分析
→ 阶段 3: 写入 flow.md / ADR / architecture / context / knowledge
→ 阶段 4: 清理并汇报
```
