# App UI Crawler MCP

> App UI 逆向工程基石 —— 基于 Appium + MCP 的真机自动化遍历爬虫

[![Skill Type](https://img.shields.io/badge/type-Claude%20Code%20Skill-blue)](#)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-lightgrey)](#)

## 概述

App UI Crawler 是一个 **零隐私泄漏** 的移动端 UI 自动化遍历工具。它通过 Appium 驱动真机 App，自动遍历所有页面，提取脱敏后的 UI 结构指纹与骨架图，并以跨端统一的 IR（中间表示）格式输出，为 UI 逆向工程、自动化测试和设计还原提供结构化数据。

### 核心能力

- **真机接管模式**：通过 `appPackage`/`bundleId` + `noReset=True` 接管运行中进程，无需重装 App
- **零隐私泄漏**：UI 树自动抹除文字/提示词/ID；截图仅保存灰色矩形骨架图
- **防死循环**：基于结构指纹 MD5 Hash 判断页面是否已遍历
- **跨端统一 IR**：Android `android.widget.TextView` → iOS `XCUIElementTypeStaticText` → 统一 `Text` 节点

## 项目结构

```
app-ui-crawler-mcp/
├── requirements.txt          # Python 依赖
├── core/
│   ├── __init__.py
│   ├── fingerprint.py        # 脱敏、Hash 计算、骨架图绘制
│   ├── crawler.py            # 状态机探索、Appium 驱动
│   └── mapper.py             # 跨端标签映射 (Android/iOS → Flutter IR)
└── server.py                 # FastMCP 接口暴露
```

## 核心模块详解

### 1. `core/fingerprint.py` — 脱敏与指纹

| 方法 | 功能 |
|------|------|
| `clean_and_parse_xml(page_source, platform)` | 解析 Appium XML，按平台过滤敏感属性 |
| `compute_structure_hash(cleaned_tree)` | 基于 class 层级计算 MD5 指纹，折叠连续同名子节点 |
| `draw_skeleton_image(cleaned_tree, output_path, screen_size)` | 生成纯灰色矩形骨架 PNG |

### 2. `core/crawler.py` — 状态机探索

`StateGraphCrawler` 类实现完整遍历状态机：
- 维护 `visited_hashes` 防重复集合
- 自动寻找未点击的 `clickable=True` 元素
- Android 回退：`driver.back()`；iOS 回退：边缘右滑手势
- 支持 `max_steps` 控制遍历深度

### 3. `core/mapper.py` — 跨端标签映射

| Android | iOS | IR |
|---------|-----|-----|
| `android.widget.TextView` | `XCUIElementTypeStaticText` | `Text` |
| `android.widget.ImageView` | `XCUIElementTypeImage` | `Image` |
| `android.widget.Button` | `XCUIElementTypeButton` | `Button` |
| `android.widget.EditText` | `XCUIElementTypeTextField` | `TextField` |
| `android.widget.ScrollView` | `XCUIElementTypeScrollView` | `ScrollView` |
| `android.widget.ListView` | `XCUIElementTypeTable` | `ListView` |

### 4. `server.py` — MCP 接口

- `attach_and_explore(platform, app_id, device_udid, max_steps)` — 启动遍历
- `extract_cross_platform_templates(task_dir, platform)` — 提取跨端模板

## 使用方法

在 Claude Code 中调用：`/app-ui-crawler`

### 环境要求
- Python 3.10+
- Appium Server 运行中
- Android 真机/模拟器 或 iOS 真机（已配置 WebDriverAgent）

### 依赖安装
```bash
pip install mcp Appium-Python-Client Pillow lxml pydantic
```

## 隐私保护红线

1. **UI 树脱敏**：敏感属性在内存中即被清除
2. **骨架图**：截图仅包含灰色色块矩形
3. **无磁盘泄漏**：脱敏后的数据才写入 `/tmp/mcp_reverse/`

## 输出产物

遍历完成后 `/tmp/mcp_reverse/` 目录包含：
- `page_NNN_timestamp/cleaned_tree.json` — 脱敏后的 UI 树
- `page_NNN_timestamp/skeleton.png` — 灰色骨架图
- `ir_tree.json` — 跨端统一的 IR 树

## 关联项目

- [layout-engine-mcp](../layout-engine-mcp/) — 将扁平 UI 坐标折叠为 Flexbox 树
