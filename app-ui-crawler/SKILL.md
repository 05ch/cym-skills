---
name: app-ui-crawler
description: App UI 逆向工程基石 —— 基于 Appium + MCP 的真机自动化遍历爬虫。接管真机 App，无感遍历页面，零隐私泄漏提取跨端统一 UI 结构指纹与骨架图。使用示例: /app-ui-crawler
---

# App UI Crawler MCP — 分步构建 SOP

你是顶级 Python 架构师和跨平台移动端逆向自动化专家。你的任务是**严格按阶段**构建 `app-ui-crawler-mcp` 项目。

---

## 核心红线（绝对不可违背）

1. **真机接管模式**：禁止 `app` 路径安装 APK/IPA。必须用 `appPackage`/`bundleId` + `noReset=True` 接管运行中进程。
2. **零隐私泄漏**：UI 树必须抹除文字/提示词/ID。截图必须是灰色矩形骨架图，禁止保存原生截图。
3. **防死循环**：通过结构指纹 Hash 判断是否进入死循环。

---

## 目标项目结构

```
app-ui-crawler-mcp/
├── requirements.txt
├── core/
│   ├── __init__.py
│   ├── fingerprint.py   # 脱敏、Hash计算、骨架绘制
│   ├── crawler.py       # 状态机探索、Appium驱动
│   └── mapper.py        # 跨端标签映射 (Android/iOS -> Flutter IR)
└── server.py            # FastMCP 接口暴露
```

---

## 阶段 0：环境确认

在开始编码前，确认目标目录和依赖：

1. 检查 `/Users/chaix/project/app-ui-crawler-mcp/` 是否存在，若不存在则创建
2. 确认 Python 3.10+ 可用
3. 后续每个阶段完成后等待用户 review，用户说"继续"再进入下一阶段

---

## 阶段 1：`requirements.txt` + `core/fingerprint.py`

### requirements.txt
```
mcp>=1.0.0
Appium-Python-Client>=4.0.0
Pillow>=10.0.0
lxml>=5.0.0
pydantic>=2.0.0
```

### core/fingerprint.py — 三个核心方法

#### 1. `clean_and_parse_xml(page_source: str, platform: str) -> dict`
- 用 `lxml` 解析 Appium dump 出的 XML
- **Android 过滤**：清空/删除 `text`, `content-desc`, `resource-id`, `hint`
- **iOS 过滤**：清空/删除 `label`, `name`, `value`
- **提取关键属性**：
  - `class`: Android 取 `class` 属性，**iOS XCUITest 取 tag 名**（如 `XCUIElementTypeButton` 本身就是 class）
  - `bounds`：解析为标准 `[x1, y1, x2, y2]`（Android `[x1,y1][x2,y2]` 双括号格式，iOS `{{x,y},{w,h}}` 格式）
  - `clickable`/`accessible` 等布尔属性
- **包装节点穿透**：`<hierarchy>` / `<AppiumAUT>` 纯包装节点自动穿透；若恰好 1 个子节点则直接解包返回
- **PII 零泄漏红线**：绝对不保留上述过滤属性，不写入任何磁盘文件

#### 2. `compute_structure_hash(cleaned_tree: dict) -> str`
- 提取 class 层级结构组合成字符串，计算 MD5
- **折叠规则**：同一父节点下连续 ≥3 个同名子节点 → 合并为 `<List_Item_Collection>` 标记

#### 3. `draw_skeleton_image(cleaned_tree: dict, output_path: str, screen_size: tuple)`
- 从 `cleaned_tree` 递归提取所有 `bounds`，创建 `screen_size` 纯白背景图
- 遍历所有 bounds 矩形，绘制浅灰色 (`#E5E5EA`) 矩形色块 + 稍深边框
- 保存为 PNG（绝对无文字/隐私）
- > 注意：参数是 `cleaned_tree` 而非 `bounds_list`——内部调用 `_collect_bounds_and_classes` 提取

---

## 阶段 2：`core/crawler.py`

实现 `StateGraphCrawler` 类：

### Android Caps 模板
```python
{
    "platformName": "Android",
    "appium:automationName": "UiAutomator2",
    "appium:appPackage": app_id,
    "appium:appActivity": "*",
    "appium:noReset": True,
    "appium:dontStopAppOnReset": True,
}
```

### iOS Caps 模板
```python
{
    "platformName": "iOS",
    "appium:automationName": "XCUITest",
    "appium:bundleId": app_id,
    "appium:udid": udid,
    "appium:noReset": True,
}
```

### `start_exploration(max_steps)` 逻辑
1. 维护 `visited_hashes = set()`
2. 获取 `page_source` → 调 `fingerprint.py` 算 Hash
3. Hash 已存在 → 调 `driver.back()` (Android) 或边缘右滑 (iOS)
4. Hash 是新 → 记录 → 保存脱敏 JSON + 骨架图到 `/tmp/mcp_reverse/`
5. 寻找未点击过的 `clickable=True` 元素执行 `element.click()`
6. 循环直到 `max_steps`

---

## 阶段 3：`core/mapper.py`

实现 `normalize_to_ir(cleaned_tree: dict, platform: str) -> dict`：

### 映射字典
| Android | iOS | IR |
|---|---|---|
| `android.widget.TextView` | `XCUIElementTypeStaticText` | `Text` |
| `android.widget.ImageView` | `XCUIElementTypeImage` | `Image` |
| `android.widget.Button` | `XCUIElementTypeButton` | `Button` |
| `android.widget.EditText` | `XCUIElementTypeTextField` | `TextField` |
| `android.widget.ScrollView` | `XCUIElementTypeScrollView` | `ScrollView` |
| `android.widget.ListView` | `XCUIElementTypeTable` | `ListView` |

### bounds 格式转换
`[x1, y1, x2, y2]` → `{"x": x1, "y": y1, "width": x2-x1, "height": y2-y1}`

---

## 阶段 4：`server.py`

使用 FastMCP 暴露三个工具：

### 1. `attach_and_explore(platform: str, app_id: str, device_udid: str = "", max_steps: int = 20)`
启动 Crawler，返回遍历结果摘要（访问页面数、Hash 列表、骨架图路径）

### 2. `extract_cross_platform_templates(task_dir: str = "/tmp/mcp_reverse", platform: str = "android")`
读取本地采集结果，调 Mapper 标准化，写入 ir_tree.json 并返回文件路径列表 `[{template_id, skeleton_path, ir_path}]`

> **Note**: `classify_semantic_template` 已移除 — LLM 可基于 IR 树自行推断页面语义类型。

---

## 分步执行协议

**绝对禁止一次性输出所有代码！** 严格按阶段交付：

1. 先说"开始阶段 1"，然后输出 `requirements.txt` 和 `core/fingerprint.py`
2. 等待用户说"继续"
3. 输出 `core/crawler.py`
4. 等待用户说"继续"
5. 输出 `core/mapper.py`
6. 等待用户说"继续"
7. 输出 `server.py`
8. 最后输出 MCP 配置片段

每次输出代码前，先简要说明该阶段的设计决策和关键实现细节，再给出完整代码。
