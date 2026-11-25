---
name: e2e-test-repair
description: E2E 规格修复技能。通过 service-runner.mjs 完成注册表预检、safe-fix 零写入预览与一次性句柄提交。
---
<!-- @feature F01 -->

# `e2e-test-repair` 规格修复技能

## 触发时机

当用户要求修复审阅报告（Review Result）中的待处理问题，或显式调用 `e2e-test-repair` 时加载本技能。

## 必读参考资料

- `references/findings-catalog.md` — `E2E-F-001` 至 `E2E-F-012` 规则定义与可修复性分类
- `references/methodology.md` — E2E 规格方法论八项核心原则
- `schemas/review-result.json` — 结构化审阅报告 Schema
- `schemas/stage-result.json` — 工序结果信封 Schema

## 标准执行步骤

1. 从当前 `SKILL.md` 路径向上回溯两级解析 `PLUGIN_ROOT`。
2. 构造含宿主标识、整族绑定、项目事实、写权限与 `writeSet` 的请求 JSON，运行：
   ```bash
   node "$PLUGIN_ROOT/scripts/service-runner.mjs" --request <request.json> --json
   ```
3. 请求最小必填字段：
   - `service`：`"repair"`；`host`：`"codex"` 或 `"claude-code"`；`projectRoot`：目标项目绝对路径
   - `binding` / `installation` / `projectFacts`：由注册表与助手生成的完整有效证据
   - `authorization`：`{ sideEffectBudget: "write-authorized-artifacts", granted: true }`
   - `inputArtifact`：待修复制品相对路径；`output`：修复后制品输出路径（须位于 `writeSet` 内）
   - `reviewResult`（可选）：审阅报告相对路径；`repairPlan`：`{ "<rule>": { ...fixFields } }` 结构化修复计划
4. 首次调用按 `safe-fix → contract-validate → re-review` 生成修复预览，仅返回 `REPAIR_PREVIEW_READY`、一次性 `commitHandle` 与计划写入摘要（目标项目保持零写入）。
5. 向用户展示修改差异与重审结果并获得明确确认后，再以 `mode: "commit"`、`commit: { runId, handleId }` 及同一 `writeSet` 发起提交，终态核验 `REPAIR_COMPLETE` 且 `runLock.filesystemReverified: true`。
6. 遇到属于 `business-decision`（需人工业务决策）或无自动修复器的规则时，如实返回 `REPAIR_NEEDS_INPUT` 并保持零写入。

## 权限与安全红线

- 仅消费有效审阅报告中的待处理问题，仅自动修改 `safe-fix` 且落在 `writeSet` 内的字段。
- **严禁靠削弱质量蒙混转绿**：严禁删除契约关系、删除测试用例、伪造空白豁免（Waiver）或放宽门禁来消除问题。
- 严禁绕过 `service-runner.mjs` 直接调用内部工序脚本。

## 输出约定

- 预览就绪：`REPAIR_PREVIEW_READY` + 修复后制品预览与重审报告（零项目写入）。
- 正式落盘：`REPAIR_COMPLETE` + 与预览完全一致的修复制品。
- 待补决策 / 阻断：`REPAIR_NEEDS_INPUT`（零写入）或 `BLOCKED`（未启用或越权）。
