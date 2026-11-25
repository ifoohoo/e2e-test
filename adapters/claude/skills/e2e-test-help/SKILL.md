---
name: e2e-test-help
description: 零副作用只读诊断入口，输出版本、Gate 状态、契约摘要、能力清单、三域资格状态与下一步操作建议。
---
<!-- @feature F01 -->

# `e2e-test-help` 只读诊断入口

## 触发时机

当用户调用 `e2e-test-help`，或希望查看 `e2e-test` 技能族当前版本、绑定状态、支持能力与资格认证进展时加载本技能。

## 标准执行步骤

1. 从当前 `SKILL.md` 路径向上回溯两级解析 `PLUGIN_ROOT`。
2. 在系统临时目录写入仅含 `{"service":"help"}` 的请求文件（用毕清理），执行：
   ```bash
   node "$PLUGIN_ROOT/scripts/service-runner.mjs" --request <request.json> --json
   ```
3. `help` 是无需绑定的只读入口，不经过业务服务的绑定门禁。
4. 读取返回的 `HELP_READY` JSON 数据，严格忠于机器字段渲染下方中文诊断报告，严禁手工捏造或外推资格结论。
5. 未启用时向用户说明如何通过 `artifact-chain-help` / `where-am-i` 评估并在项目中显式配置 `v2-binding`；同时说明 `author` 与 `repair` 采用“先零写入预览 → 用户确认 → 一次性句柄提交”的两阶段流程。

## 权限与安全边界

- **严格只读**：严禁在目标项目中创建、修改或删除任何文件，严禁自动生成绑定配置，也不进入业务编制工作流。
- **三域资格独立披露**：`operationalQualification`（双宿主操作资格）、`methodForwardQualification`（未知需求方法前向资格）与 `releaseArtifactCertification`（发布制品认证）必须分别原样展示；当方法前向资格为 `FORWARD_TRIALS_PENDING_CODEX` 或发布制品认证为 `null` 时如实呈现，严禁由操作资格推导为已通过。
- **审阅规则能力同源**：`findingCapabilities` 由 `assets/finding-capability-manifest.json` 唯一派生，与 `gate-status` 保持逐字段一致（`E2E-F-002`/`F-006`/`F-010` 已实现通用语义检测器与结构化审阅数据包，但在完成真实双宿主前向盲评前不得宣称为确定性稳定通过）。

## 面向用户的诊断报告模板

```markdown
## e2e-test 技能族状态诊断（v<version> · Gate <gate>）

- **诊断状态码**：`HELP_READY`（只读零写入）
- **当前启用状态**：`<familyEnablement>`（默认 `NOT_ENABLED`，需项目显式绑定启用）
- **安装与信任核验**：提供方安装 `<providerInstallation>` ｜ 确定性符合性 `<conformance>` ｜ 综合信任 `<trust>`
- **契约摘要绑定**：
  - 制品契约 `artifact.e2e-test@1`：`<artifact.revisionDigest>`
  - 技能族 API `artifact.e2e-test-family@1`：`<familyApi.revisionDigest>`
- **三域独立资格**：
  - 操作资格（`operational`）：`<qualifications.operational>`
  - 方法前向资格（`methodForward`）：`<qualifications.methodForward>`
  - 发布制品认证（`releaseArtifact`）：`<qualifications.releaseArtifact>`
- **可用技能与审阅规则**：已实现规则 `<findingCapabilities.implemented.length>` 条；`author`/`repair` 均遵循预览确认后一次性提交机制。
- **下一步建议**：<根据是否已绑定给出显式绑定指引或最小调用示例>
```
