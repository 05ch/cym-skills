#!/usr/bin/env npx tsx
/**
 * cym-pack: Build Guardian 法医脚本
 *
 * L1 - 规则引擎: 扫描 dist 目录，断言超大 Chunk、SourceMap 泄露、压缩缺失
 * L2 - 历史对比: 记录每次构建总包大小，生成增量趋势
 * L3 - 日志萃取: 从构建终端日志中提取模块分布信息（替代解析 50MB stats.json）
 *
 * 输出: .claude/temp_audit_facts.txt（< 500 行的高密度体检报告）
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

// ─── 配置 ──────────────────────────────────────────
const root = process.cwd();
const AUDIT_DIR = path.resolve(root, '.claude/docs/build-audit');
const FACTS_PATH = path.resolve(root, '.claude/temp_audit_facts.txt');
const BUILD_LOG = path.resolve(root, '.claude/temp_build.log');
const HISTORY_FILE = path.resolve(AUDIT_DIR, 'history.json');
const BUILD_CMD = process.env.BUILD_CMD || 'npm run build';

// 规则阈值
const CHUNK_WARN_KB = 500;
const TOTAL_WARN_KB = 1500;

// ─── 初始化 ─────────────────────────────────────────
if (!fs.existsSync(AUDIT_DIR)) fs.mkdirSync(AUDIT_DIR, { recursive: true });

console.log('🏗️  [Build Guardian] 正在触发生产构建...');

// ─── 阶段 0: 构建 ──────────────────────────────────
const buildStart = Date.now();
try {
  execSync(`${BUILD_CMD} > ${BUILD_LOG} 2>&1`, { cwd: root, stdio: 'pipe' });
  console.log('✅  构建成功');
} catch {
  console.log('⚠️   构建存在错误（日志仍将被分析）');
}
const buildTime = ((Date.now() - buildStart) / 1000).toFixed(1);

// ─── 阶段 1: 规则引擎 ──────────────────────────────
const distDir = path.resolve(root, 'dist');
let totalSizeKB = 0;
const oversizedChunks: { name: string; sizeKB: number }[] = [];
const sourceMaps: string[] = [];
let hasPrecompress = false;
let totalFiles = 0;

function scanDist(dir: string) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    const fullPath = path.join(dir, entry);
    if (entry.startsWith('.')) continue;
    if (fs.statSync(fullPath).isDirectory()) {
      scanDist(fullPath);
    } else {
      const sizeKB = fs.statSync(fullPath).size / 1024;
      totalSizeKB += sizeKB;
      totalFiles++;

      if (entry.endsWith('.js')) {
        if (sizeKB > CHUNK_WARN_KB) {
          oversizedChunks.push({ name: entry, sizeKB });
        }
      }
      if (entry.endsWith('.map')) sourceMaps.push(entry);
      if (entry.endsWith('.gz') || entry.endsWith('.br')) hasPrecompress = true;
    }
  }
}
scanDist(distDir);

// ─── 阶段 2: 历史对比 ─────────────────────────────
let historyData: Record<string, number> = {};
if (fs.existsSync(HISTORY_FILE)) {
  try { historyData = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8')); } catch { /* ignore */ }
}

const lastSize = historyData.last_build ?? totalSizeKB;
const sizeDiff = totalSizeKB - lastSize;
const trendIcon = sizeDiff > 0 ? '📈' : sizeDiff < 0 ? '📉' : '➡️';
const trendMsg = sizeDiff > 0
  ? `膨胀了 ${sizeDiff.toFixed(2)} KB (+${((sizeDiff / lastSize) * 100).toFixed(1)}%)`
  : sizeDiff < 0
    ? `减少了 ${Math.abs(sizeDiff).toFixed(2)} KB (${((sizeDiff / lastSize) * 100).toFixed(1)}%)`
    : '无变化';

historyData.last_build = totalSizeKB;
historyData[new Date().toISOString().split('T')[0]] = totalSizeKB;
fs.writeFileSync(HISTORY_FILE, JSON.stringify(historyData, null, 2));

// ─── 阶段 3: 日志萃取 ─────────────────────────────
let logSummary = '';
if (fs.existsSync(BUILD_LOG)) {
  const raw = fs.readFileSync(BUILD_LOG, 'utf-8');
  // 取尾部关键输出（Vite / Webpack 的模块体积信息通常在最后）
  logSummary = raw.length > 15000 ? raw.slice(-15000) : raw;
  logSummary = logSummary.split('\n').slice(-200).join('\n');
}

// ─── 组装《高密度体检报告》────────────────────────
const facts = `# 🔬 Build Guardian 打包审计报告
生成时间: ${new Date().toLocaleString()}
构建耗时: ${buildTime}s

## 1️⃣ 历史趋势
- 当前总包: ${totalSizeKB.toFixed(2)} KB (${totalFiles} 个文件)
- 上次构建: ${lastSize.toFixed(2)} KB
- 变化趋势: ${trendIcon} ${trendMsg}

## 2️⃣ 规则引擎断言结果
${oversizedChunks.length > 0
  ? `- 🚨 超大 Chunk (>${CHUNK_WARN_KB}KB): ${oversizedChunks.map(c => `${c.name} (${c.sizeKB.toFixed(2)} KB)`).join('; ')}`
  : '- ✅ 无超大 Chunk'}
- 总包告警: ${totalSizeKB > TOTAL_WARN_KB ? `🚨 超过警戒线 ${TOTAL_WARN_KB} KB` : '✅ 正常'}
- SourceMap 泄露: ${sourceMaps.length > 0 ? `🚨 发现 ${sourceMaps.length} 个: ${sourceMaps.join(', ')}` : '✅ 已屏蔽'}
- Gzip/Brotli 预压缩: ${hasPrecompress ? '✅ 已开启' : '⚠️  未发现'}

## 3️⃣ 构建日志关键片段（含模块分布）
\`\`\`
${logSummary}
\`\`\`
`;

fs.writeFileSync(FACTS_PATH, facts, 'utf-8');

// ─── 清理 ─────────────────────────────────────────
if (fs.existsSync(BUILD_LOG)) fs.unlinkSync(BUILD_LOG);

console.log(`📊 扫描完毕: ${totalSizeKB.toFixed(2)} KB | ${oversizedChunks.length} 个超大 Chunk | ${sourceMaps.length} 个 SourceMap`);
console.log(`📄 事实报告已生成: ${FACTS_PATH}`);
