# CYM-Fulltask — 全栈功能模块优化

> 自动追踪前后端链路，带上下文净化机制，支持基于验收标准 (AC) 的防回归校验

[![Skill Type](https://img.shields.io/badge/type-Claude%20Code%20Skill-blue)](#)

## 概述

CYM-Fulltask 是垂直切片 (Vertical Slice) 全栈审计专家。从用户指定的前端 UI 组件出发，顺藤摸瓜追踪到后端 Controller → Service → Model，对整条数据链路进行架构审查、性能诊断和基于验收标准 (AC) 的防回归校验。

### 解决的核心问题

1. **链路盲区**：前后端开发者互相不了解实现细节
2. **Over-fetching**：接口返回 20 个字段但前端只用 3 个
3. **N+1 查询**：ORM 懒加载在循环中触发大量 SQL
4. **验收缺失**：代码改动后无法确认是否满足 AC

## 核心工作流 (SOP)

### 阶段 1：信息搜集与链路追踪

从前端到后端顺藤摸瓜：

```
前端 UI 组件 → API Service → 后端 Controller → Service → Model
```

使用 `grep`、`find`、`Read` 工具逐层追踪。

### 阶段 2：全链路架构审查

| 审查维度 | 检查项 |
|---------|--------|
| **通信效率** | Over-fetching？N+1 查询？ |
| **性能隐患** | 缺少索引？大 Payload 阻塞渲染？ |
| **边界与职责** | 业务逻辑在前端？Controller 臃肿？ |

### 阶段 3：基于 AC 的防回归校验

- **无 AC**：仅基础代码健壮性检查
- **有 AC**：逐条比对实现、探测异常分支（并发竞争、超时）
- **强制**：重构代码必须 100% 满足 AC

### 阶段 4：输出优化报告

包含业务链路还原、AC 覆盖分析、核心诊断与优化方案、实施策略建议。

## 使用方法

```bash
# 基本用法
/cym-fulltask

# 带验收标准
/cym-fulltask
AC:
- 用户登录成功后跳转到 /dashboard
- 密码错误 3 次后锁定账号 15 分钟
```

## 输出示例

```
📋 全栈模块体检与优化报告
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔗 业务链路
UserProfile.vue → GET /api/user/profile → UserController.getProfile()
→ UserService.findById() → users 表

⚠️ 发现问题
1. Over-fetching: 返回 28 字段，前端只用 5 个
2. N+1 查询: 循环中查询订单详情
3. 缺少索引: orders.user_id

🛠️ 优化方案
1. 接口增加 ?fields= 参数
2. 批量查询优化为 JOIN
3. 前端添加 Skeleton Loading
```

## 设计哲学

- **从 UI 出发**：以前端视角为入口
- **全链路追踪**：不只看一层
- **AC 驱动**：有验收标准时严格防回归
- **不捏造**：不确定的部分如实告知

## 关联项目

- [cym-context](../cym-context/) — 模块归档知识沉淀
- [cym-page](../cym-page/) — 前端页面重构
- [cym-extract](../cym-extract/) — 公共组件提取
