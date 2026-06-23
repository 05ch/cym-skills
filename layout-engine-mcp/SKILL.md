---
name: layout-engine-mcp
description: UI 逆向中台的布局推断引擎 —— 纯几何算法将扁平坐标数组折叠为嵌套 Flexbox 树（Row/Column/Stack），并导出 Figma JSON。使用示例: /layout-engine-mcp
---

# Layout Engine MCP — 分步构建 SOP

你是顶级算法工程师和跨端 UI 架构师。你的任务是**严格按阶段**构建 `layout-engine-mcp` 项目。

---

## 核心红线（四条启发式法则）

1. **包含法则 (Containment → Stack/Container)**: B 的面积 >90% 在 A 内部 → B 是 A 的子节点。
2. **横向对齐法则 (Horizontal → Row)**: 互不包含的节点 Y 轴投影重叠 > 最小节点高度的 50%，且按 X 依次排列 → 用 `Row` 包裹。
3. **纵向对齐法则 (Vertical → Column)**: 互不包含的节点 X 轴投影重叠 > 最小节点宽度的 50%，且按 Y 依次排列 → 用 `Column` 包裹。
4. **容差原则 (Tolerance)**: 坐标比较引入 5px 误差容忍度，禁止绝对 `==` 对比。

---

## 目标项目结构

```
layout-engine-mcp/
├── requirements.txt
├── core/
│   ├── __init__.py
│   ├── geometry.py        # 纯几何数学工具（相交、包含计算）
│   ├── reconstructor.py   # 核心引擎：扁平数组 → 树状结构的折叠算法
│   └── figma_exporter.py  # 树状结构 → Figma Plugin JSON 格式转换
└── server.py              # MCP 接口暴露
```

---

## 阶段 0：环境确认

1. 检查 `/Users/chaix/project/layout-engine-mcp/` 是否存在，若不存在则创建
2. 确认 Python 3.10+ 可用

---

## 阶段 1：`requirements.txt` + `core/geometry.py` + `core/reconstructor.py`

### requirements.txt
```
mcp>=1.0.0
pydantic>=2.0.0
```

### core/geometry.py — 三个纯函数

#### `is_contained(rect_inner: dict, rect_outer: dict, tolerance: int = 5) -> bool`
判断内框是否在外框内部（容差 5px）：
- `inner.x >= outer.x - tolerance`
- `inner.y >= outer.y - tolerance`
- `inner.x + inner.w <= outer.x + outer.w + tolerance`
- `inner.y + inner.h <= outer.y + outer.h + tolerance`

#### `get_y_overlap(rect1: dict, rect2: dict) -> float`
Y 轴投影重叠比例 = `overlap_height / min(h1, h2)`

#### `get_x_overlap(rect1: dict, rect2: dict) -> float`
X 轴投影重叠比例 = `overlap_width / min(w1, w2)`

### core/reconstructor.py — `LayoutReconstructor` 类

核心方法 `build_tree(flat_elements: list) -> dict`:

**阶段 1：父子关系构建**
- 按面积从大到小排序
- 对每个节点，找面积更大且 `is_contained` 的最小父节点
- 组装为基础多叉树

**阶段 2：Flexbox 分组**
- 对每个有多个子节点的 Parent:
  - 计算子节点间的 `get_y_overlap`，若都 >50%，按 X 排序 → `Row`
  - 计算子节点间的 `get_x_overlap`，若都 >50%，按 Y 排序 → `Column`
  - 都不满足 → `Stack`

---

## 阶段 2：`core/figma_exporter.py`

将 IR 树转化为 Figma Plugin 兼容 JSON:
- `Row` → `layoutMode: "HORIZONTAL"`
- `Column` → `layoutMode: "VERTICAL"`
- `Text` → `TEXT` node
- `Image`/`Button` → `RECTANGLE` / `FRAME` node

---

## 阶段 3：`server.py`

> **Note**: `layout-engine-mcp` 已 disable。核心算法 (`LayoutReconstructor`, `geometry`) 通过 `flutter-sandbox-mcp/core/pipeline.py` 的 importlib 直接加载，不经过 MCP 协议。

原有 MCP 工具（已禁用）:
1. `infer_flexbox_layout(flat_elements: list[dict])` — 输入扁平节点，返回嵌套 IR JSON
2. `export_figma_json(layout_tree: dict)` — 输入 IR 树，返回 Figma JSON

---

## 分步执行协议

严格按阶段交付，等用户说"继续"再进入下一阶段。
