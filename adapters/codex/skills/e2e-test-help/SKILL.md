---
name: e2e-test-help
description: 零副作用只读诊断入口，输出版本、Gate 状态、契约摘要、能力清单、三域资格状态与下一步操作建议。
---
<!-- @feature F01 -->

# `e2e-test-help` 只读诊断入口

## 一、适用场景与不做边界

- **什么时候用**：当用户调用 `e2e-test-help`，或希望在不改动目标项目的前提下查看 `e2e-test` 技能族当前版本、契约摘要、绑定启用状态、审阅规则能力清单与三域资格进度时加载本技能。
- **职责边界**：`e2e-test` 面向软件工程（尤其是 Web 与浏览器应用）的端到端测试规格编制、审阅、修复与执行；技能族自身的端到端验证归属 `skill-family-test`，两者职责互不替代。
- **严禁事项与不做边界**：
  - 全程严格只读，严禁在目标项目中创建、修改或删除任何文件，严禁自动生成 `v2-binding` 或 `ExtensionBinding` 配置。
  - 不进入 `author`、`review`、`repair`、`implement` 或 `execute` 业务流水线，也不从操作资格外推方法前向资格或发布制品认证。

## 二、核心对象与输入输出契约

- **输入请求对象**：写入系统临时目录的最小 JSON 请求文件，仅包含 `{"service":"help"}`（无需业务项目的 `binding`、`projectFacts` 或 `writeSet` 参数）。
- **核心核验对象**：
  - 实施描述文件与契约摘要：`artifact.e2e-test@1`（制品契约）与 `artifact.e2e-test-family@1`（技能族 API）。
  - 唯一审阅能力事实源：`assets/finding-capability-manifest.json`（与 `$PLUGIN_ROOT/scripts/gate-status.mjs` 保持逐字段一致，覆盖 `E2E-F-001` 至 `E2E-F-012` 规则识别范围）。
  - 三域独立资格对象：`operationalQualification`（双宿主操作资格）、`methodForwardQualification`（未知需求方法前向资格）与 `releaseArtifactCertification`（发布制品认证）。
- **输出产物**：脚本退出码 `0` 及标准输出上的 `HELP_READY` 结构化 JSON，随后由当前会话按下方报告模板渲染面向用户的中文诊断摘要，严禁泄露本机绝对路径或篡改原始状态码。

## 三、分步工序与脚本/子智能体分工

1. **解析插件根路径**：从当前 `SKILL.md` 路径向上回溯两级解析 `PLUGIN_ROOT`。
2. **发起只读诊断调用**：在系统临时目录写入仅含 `{"service":"help"}` 的临时请求文件（用毕清理），由 `$PLUGIN_ROOT/scripts/service-runner.mjs` 执行只读诊断：
   ```bash
   node "$PLUGIN_ROOT/scripts/service-runner.mjs" --request <request.json> --json
   ```
   `help` 是无需绑定的只读入口，不经过业务服务的绑定门禁，且输出中不得出现任何本机绝对路径。
3. **渲染中文诊断报告**：读取返回的 `HELP_READY` JSON 数据，严格忠于机器字段渲染下方中文诊断报告，严禁手工捏造或外推资格结论。
4. **提供未启用引导**：当 `familyEnablement` 为 `NOT_ENABLED` 时，向用户说明如何通过 `artifact-chain-help` / `where-am-i` 评估并在项目中显式配置 `v2-binding`；同时说明 `author` 与 `repair` 均遵循“先零写入预览 → 用户确认 → 一次性句柄提交”的两阶段流程。

## 四、AI 首轮自审清单与完成判据

交付诊断结果前逐项核对以下完成判据，任一不满足即禁止宣称诊断完成：
1. **三域资格独立披露**：`operationalQualification`、`methodForwardQualification` 与 `releaseArtifactCertification` 分别原样展示；当方法前向资格为 `FORWARD_TRIALS_PENDING_CODEX` 或发布制品认证为 `null` 时如实呈现，绝不推导为已通过。
2. **规则能力诚实口径**：`findingCapabilities` 严格引用 `assets/finding-capability-manifest.json` 与 `$PLUGIN_ROOT/scripts/gate-status.mjs` 返回值（`E2E-F-002`/`F-006`/`F-010` 已实现通用语义检测器与结构化审阅数据包，但在完成真实双宿主前向盲评前不得宣称为确定性稳定通过）。
3. **零写入与零泄漏检查**：目标项目文件树与临时请求文件清理后均无残留变更，最终输出不含任何本机绝对路径前缀。

## 面向用户的诊断报告模板

```markdown
## e2e-test 技能族状态诊断（v<version> ｜ Gate <gate>）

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
