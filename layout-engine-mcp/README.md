# Layout Engine MCP — UI 布局推断引擎

> 纯几何算法将扁平坐标数组折叠为嵌套 Flexbox 树（Row/Column/Stack），并导出 Figma JSON

[![Skill Type](https://img.shields.io/badge/type-Claude%20Code%20Skill-blue)](#)
[![Language](https://img.shields.io/badge/language-Python%203.10%2B-blue)](#)
[![Algorithm](https://img.shields.io/badge/algorithm-Pure%20Geometry-purple)](#)

## 概述

Layout Engine MCP 是一个纯几何算法的布局推断引擎。它接收来自 App UI Crawler 的扁平 UI 元素坐标数组，通过四条启发式法则（包含、横向对齐、纵向对齐、容差原则）将这些扁平坐标折叠为嵌套的 Flexbox 树（Row/Column/Stack），并导出为 Figma Plugin 兼容的 JSON 格式。

### 核心能力

- **包含法则**：判断父子关系，建立基础多叉树
- **Flexbox 推断**：从坐标关系中推断 Row/Column/Stack 布局模式
- **Figma 导出**：将 IR 树转换为 Figma Plugin JSON
- **纯算法**：不依赖 ML 模型，100% 确定性输出

## 项目结构

```
layout-engine-mcp/
├── requirements.txt          # Python 依赖
├── core/
│   ├── __init__.py
│   ├── geometry.py           # 纯几何数学工具
│   ├── reconstructor.py      # 核心引擎：扁平→树折叠算法
│   └── figma_exporter.py     # IR 树→Figma JSON
└── server.py                 # MCP 接口（已集成到 pipeline）
```

## 核心算法详解

### 四条启发式法则

| 法则 | 判断条件 | 输出 |
|------|---------|------|
| **包含法则** | B 面积 >90% 在 A 内部 | B 是 A 的子节点 → Stack/Container |
| **横向对齐法则** | Y 轴投影重叠 >50%，按 X 排列 | `Row` |
| **纵向对齐法则** | X 轴投影重叠 >50%，按 Y 排列 | `Column` |
| **容差原则** | 坐标比较引入 5px 误差容忍度 | 禁止绝对 `==` 对比 |

### 算法流程

```
输入: 扁平坐标数组 [{x, y, w, h, class}, ...]
     ↓
阶段 1：父子关系构建
  - 按面积从大到小排序
  - 对每个节点找面积更大且 is_contained 的最小父节点
  - 组装为基础多叉树
     ↓
阶段 2：Flexbox 分组
  - 对多子节点的 Parent:
    - get_y_overlap 都 >50% → Row (横向排列)
    - get_x_overlap 都 >50% → Column (纵向排列)
    - 都不满足 → Stack (堆叠)
     ↓
输出: 嵌套 Flexbox IR 树
```

### 几何核心函数 (`core/geometry.py`)

| 函数 | 功能 |
|------|------|
| `is_contained(inner, outer, tolerance=5)` | 判断内框是否在外框内部 |
| `get_y_overlap(rect1, rect2)` | Y 轴投影重叠比例 |
| `get_x_overlap(rect1, rect2)` | X 轴投影重叠比例 |

### Figma 导出映射 (`core/figma_exporter.py`)

| IR 节点 | Figma JSON |
|---------|-----------|
| `Row` | `layoutMode: "HORIZONTAL"` |
| `Column` | `layoutMode: "VERTICAL"` |
| `Text` | `TEXT` node |
| `Image` / `Button` | `RECTANGLE` / `FRAME` node |

## 使用方法

### 作为 MCP 工具（已禁用独立模式）

原有 MCP 接口：
- `infer_flexbox_layout(flat_elements)` — 输入扁平节点，返回嵌套 IR JSON
- `export_figma_json(layout_tree)` — 输入 IR 树，返回 Figma JSON

### 当前集成方式

`layout-engine-mcp` 的核心算法通过 `flutter-sandbox-mcp/core/pipeline.py` 的 `importlib` 直接加载，作为 UI 逆向中台流水线的一部分运行。

## 环境要求

- Python 3.10+
- 依赖：`mcp>=1.0.0`, `pydantic>=2.0.0`

```bash
pip install mcp pydantic
```

## 输入输出示例

**输入**（来自 App UI Crawler 的扁平元素）：
```json
[
  {"x": 0, "y": 0, "w": 390, "h": 844, "class": "Container"},
  {"x": 16, "y": 60, "w": 358, "h": 44, "class": "TextField"},
  {"x": 16, "y": 120, "w": 170, "h": 44, "class": "Button"},
  {"x": 200, "y": 120, "w": 170, "h": 44, "class": "Button"}
]
```

**输出**（嵌套 Flexbox 树）：
```json
{
  "type": "Column",
  "children": [
    {"type": "TextField", "...": "..."},
    {
      "type": "Row",
      "children": [
        {"type": "Button", "...": "..."},
        {"type": "Button", "...": "..."}
      ]
    }
  ]
}
```

## 设计哲学

- **纯几何**：不依赖 ML/DL 模型，100% 确定性输出
- **容差设计**：5px 容差避免浮点精度问题
- **自底向上**：从坐标关系到布局关系，逐步抽象
- **可组合**：作为 UI 逆向中台流水线的一环

## 关联项目

- [app-ui-crawler](../app-ui-crawler/) — 真机 App UI 自动化遍历（数据源）
- [visual-diff-mcp](https://github.com/05ch/visual-diff-mcp) — 视觉差异对比
- [flutter-sandbox-mcp](https://github.com/05ch/flutter-sandbox-mcp) — Flutter UI 沙箱渲染
