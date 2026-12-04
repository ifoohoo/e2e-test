---
name: e2e-test-author
description: E2E 规格编制技能。通过 service-runner.mjs 完成注册表预检、八道工序规格设计与两阶段预览提交。
---
<!-- @feature F01 -->

# `e2e-test-author` 规格编制技能

## 触发时机

当用户要求从业务需求、PRD 功能特性或场景剧本编制端到端测试规格，或显式调用 `e2e-test-author` 时加载本技能。

## 必读方法论与契约参考

- `references/methodology.md` — E2E 规格方法论八项核心原则、一题一事可读性规范、Web 界面感知/可逆性准则与工序拓扑
- `references/candidate-assessment.md` — C1–C4 候选准入准则与下沉分流规则
- `references/matrix-model.md` — 八维测试矩阵字段与结构化豁免（Waiver）规则
- `references/findings-catalog.md` — `E2E-F-001` 至 `E2E-F-012` 审阅规则目录
- `references/proof-reconciliation.md` — 五状态证明对账模型
- 各阶段输入输出与预览清单 JSON Schema：`schemas/author-raw-input.json`、`schemas/inspection.json`、`schemas/candidate-assessment.json`、`schemas/matrix.json`、`schemas/artifact-package-manifest.json`、`schemas/proof-binding.json`、`schemas/review-result.json`、`schemas/preview-manifest.json`、`schemas/stage-result.json`
- 能力目录与资格核验 JSON Schema：`schemas/capability-catalog.json`、`schemas/finding-capability-manifest.json`、`schemas/behavior-qualification-scenario.json`、`schemas/behavior-host-receipt.json`、`schemas/behavior-qualification-result.json`、`schemas/forward-trial-rubric.json`、`schemas/forward-reviewer-packet.json`、`schemas/forward-trial-rubric-review.json`、`schemas/method-forward-host-receipt.json`、`schemas/method-forward-trial-result.json`、`schemas/method-forward-qualification.json`

## 标准执行步骤

1. 从当前 `SKILL.md` 路径向上回溯两级解析 `PLUGIN_ROOT`。
2. 构造请求 JSON 并运行统一入口（同一次调用完成注册表预检与业务分发）：
   ```bash
   node "$PLUGIN_ROOT/scripts/service-runner.mjs" --request <request.json> --json
   ```
3. 首次请求必填字段：
   - `service`：`"author"`；`host`：`"codex"` 或 `"claude-code"`；`projectRoot`：目标项目绝对路径
   - `binding`：由注册表生成的完整 `v2-binding`；`installation`：`{ packageDigest, provenance }`
   - `projectFacts`：摘要有效的完整 `ProjectFactsEvidenceEnvelope`（严禁手写残缺信封）
   - `authorization`：`{ sideEffectBudget: "write-authorized-artifacts", granted: true }`（仅允许生成预览，不代表允许落盘提交）
   - `output`：主制品相对路径；`writeSet`：主制品、`.matrix.json` 伴生矩阵、`.package.json` 制品包清单三个精确相对路径
   - 原始需求编制传入 `rawInputs: { schemaVersion: 1, goal, sources, context? }`；从既有中间工件恢复传入 `inputs: { inspection, assessment, matrix }`（运行时重验摘要并从 `compose` 续跑，严禁跳过校验直接写盘）
4. 首次调用仅初始化隔离 `runRoot`，返回 `AUTHOR_STAGE_READY`、`runId` 与下一工序 `nextAction.stage`（目标项目零写入）。
5. 严格按 `nextAction.stage` 顺序推进八道工序（模型工序提交 `stageOutput`，确定性工序禁止外部注入 `stageOutput`）：
   ```text
   inspect → assess → design → compose → review-core → repair-core → reconcile → validate
   ```
6. `validate` 通过后返回 `AUTHOR_PREVIEW_READY`，内含三项计划写入预览、阶段链摘要、各项绑定与一次性 `commitHandle`（目标项目仍保持零写入）。
7. 向用户展示预览并获得明确提交确认后，再以 `mode: "commit"`、`commit: { runId, handleId }` 及同一 `writeSet` 调用提交（提交秘密仅存于本机 `runRoot`，严禁打印到终端或对话）。
8. 终态必须同时核验 `AUTHOR_COMPLETE`、`runLock.filesystemReverified: true` 与实际 `writeSet`；缺少关键输入时如实返回 `NEEDS_INPUT`。

## 契约符合性硬门禁（`validate` 阶段）

- **场景派生关系必填**：若原始输入包含场景剧本（如 `raw/scenario.md`），`assess` 选入矩阵的每个候选必须声明 `scenario_ref` 指向该场景；`compose` 仅从 `candidates[*].scenario_ref` 生成 `derives_from`，缺失会导致 `validate` 因 `RELATION_BELOW_MIN` 判定 `ARTIFACT_CONTRACT_INVALID`。
- **关系数量上限硬约束**：`artifact.e2e-test@1` 契约强制要求 `verifies`≤5、`implemented_by`≤5、`derives_from`≤10。由于 `compose` 按入选候选 1:1 生成 `verifies`、按设计用例 1:1 生成 `implemented_by`，**`assess` 选入矩阵的候选数与 `design` 编制的测试用例数均不得超过 5**；超限会触发 `RELATION_ABOVE_MAX` 阻断。来源验收条件较多时，应在 `assess`/`design` 阶段合并同一特性下的关联路径，严禁靠拆分伪造或弱化契约规避。

## 业务质量与证明保真红线

1. **`non_goals` 严禁塞入必测来源约束**：凡验收条件明确要求验证的来源，不得写入 `non_goals` 逃避覆盖。
2. **复合验收条件全量追溯**：单个用例覆盖多个验收条件（如 AC-1 与 AC-3）时，`source_trace` 与证明条件必须完整保留每一项，禁止截断。
3. **禁止用自然语言替代具体执行入口**：证明绑定必须指向运行器清单中的真实命令或具体测试文件，不得用泛化描述充数。
4. **诚实区分通配符清单与真实执行证据**：仅有通配符（`glob`）发现范围而无具体实现文件或运行报告时，必须如实标为清单级状态，严禁谎称已执行验证。
5. **矩阵、主制品与证明逐用例对齐**：三者之间的用例集合必须严格一一对应，零遗漏、零漂移；严禁绕过 `service-runner.mjs` 直接调用内部工序脚本。
6. **规格条目“一题一事”、执行合包解耦与业务因果语义**：允许执行层（Playwright `test()`）为减少浏览器重复启动将多个独立用例合并在同一运行批次中执行，但规格中的每条 `TC-*` 用例标题（`goal`）与场景描述必须“一题一事”，用自然完整中文写清「在什么前置与触发情境下 → 用户在界面上观察到什么确定结果」，且涉及实体列表或变更对比时以业务名称、变更动因与影响范围表述，严禁仅堆砌裸内部主键或原始文件路径。严禁使用自造电报体缩略暗号，也严禁用顿号将多项无关断言硬塞进单条标题；当受单文件关系上限约束时，应按子场景组织或分包，不得靠暗号合包规避。
7. **Web 界面可观察性、机器寻址保留、可逆性与项目终版视觉证据边界**：当被测目标含图形 Web 界面且候选路径通过 `C1` 跨边界准入时（纯客户端像素/几何与纯局部状态按 `C1` 标为 `DOWNSTREAM` 下沉），除 DOM 存在与接口返回码外，`design` 与矩阵应在 `environment.setup`、`path.steps`、`oracle` 与 `automation.proof_condition` 中覆盖产品中立的通用判据：（1）在项目声明的视口断点集合下，核心输入与主操作控件首屏可达且无遮挡，主操作层级清晰且无同义重复控件；（2）容器留有清晰呼吸边界、局部容器与表格无水平右溢出与无文本硬切截断（避免对中文 CJK 文本强制 `break-all`）、多列对齐正常，且只读状态标签与可点按钮具备可区分契约；（3）跨区相同业务指标真值一致、零内部枚举常量/源码字段名裸露、零假数据/旧壳残留，且误入帮助手册/抽屉/弹窗或切换视图后经显式返回按钮、二次点击原入口或 `Escape` 键无损退回（`path_class: recovery`，保留原选中子状态与未提交草稿）；（4）主视觉列表/标签/卡片展示已解析业务名称及变更动因与影响范围（重名实体可提供消歧提示、悬停说明与折叠诊断详情），且实体行/卡片完整保留确定性定位所需的 HTML `data-*` 或无障碍角色锚点；（5）当项目声明前端终版视觉签收要求时，绑定项目自有的终版视觉与布局签收证据（覆盖声明的主题、视口断点与子视图，并随前端源码变更自动失效）。

## 输出约定

- 预览就绪：`AUTHOR_PREVIEW_READY` + 规格三件套预览（零项目写入）。
- 正式落盘：`AUTHOR_COMPLETE` + 经绑定校验的三件套文件（`stageResult` 遵循 `schemas/stage-result.json`）。
- 待补输入 / 阻断：`NEEDS_INPUT`（列明缺失项）或 `BLOCKED`（未启用或越权）。
