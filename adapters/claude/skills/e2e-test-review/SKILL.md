---
name: e2e-test-review
description: E2E 规格审阅技能。通过 service-runner.mjs 完成注册表预检，依据十二条稳定规则输出结构化审阅报告。
---
<!-- @feature F01 -->

# `e2e-test-review` 规格审阅技能

## 触发时机

当用户要求审阅既有端到端测试规格、核查 `artifact.e2e-test@1` 制品质量，或显式调用 `e2e-test-review` 时加载本技能。

## 必读参考资料

- `references/findings-catalog.md` — `E2E-F-001` 至 `E2E-F-012` 十二条稳定审阅规则
- `references/methodology.md` — E2E 规格方法论八项原则
- `schemas/review-result.json` — 结构化审阅报告 Schema
- `schemas/stage-result.json` — 工序结果信封 Schema

## 标准执行步骤

1. 从当前 `SKILL.md` 路径向上回溯两级解析 `PLUGIN_ROOT`。
2. 构造含宿主标识、精确整族绑定、项目事实与 `write-review-result` 授权的请求 JSON，运行：
   ```bash
   node "$PLUGIN_ROOT/scripts/service-runner.mjs" --request <request.json> --json
   ```
3. 请求最小必填字段：
   - `service`：`"review"`；`host`：`"codex"` 或 `"claude-code"`；`projectRoot`：目标项目绝对路径
   - `binding` / `installation` / `projectFacts`：由注册表与助手生成的完整有效证据
   - `authorization`：`{ sideEffectBudget: "write-review-result", granted: true }`
   - `inputArtifact`：待审阅规格制品相对路径；`output`（可选）：审阅报告输出相对路径（须位于 `writeSet` 内）
4. 业务分发依次执行 `contract-validate → semantic-review`，合并确定性规则检查与通用语义检测结果。
5. 终态必须核验 `REVIEW_COMPLETE` 且 `runLock.filesystemReverified: true`，并按下方报告模板向用户呈现清晰结论。

## 权限与识别能力边界

- **输入严格只读**：严禁修改被审阅制品；仅消费符合 `artifact.e2e-test@1` 的制品，严禁绕过 `service-runner.mjs` 直接调用内部脚本。
- **唯一能力事实源**：审阅规则状态以 `assets/finding-capability-manifest.json` 为准。确定性规则覆盖异常恢复缺失（`E2E-F-004`）、判定标准不可观察或无时延（`E2E-F-005`）、清理与补偿缺失（`E2E-F-007`）、运行器绑定失配（`E2E-F-008`）、证据合同不足（`E2E-F-009`）、证明陈旧（`E2E-F-012`）等；`E2E-F-002`、`E2E-F-006`、`E2E-F-010` 已实现基于八维矩阵的通用语义检测器与结构化审阅数据包（均属 `business-decision`，需人工决策，在完成真实双宿主前向盲评前不宣称为确定性稳定通过）。

## 规格可读性与 Web 界面语义审阅要点

依据 `references/methodology.md` 与 `references/findings-catalog.md` 的语义审阅补充，在不改动十二条稳定规则编码的前提下保持产品中立并重点复核：

- **“一题一事”自然中文可读性、合包边界与业务因果目标（映射 `E2E-F-003`）**：承认执行层在 Playwright 运行容器内合包批跑的合法性，不得仅因多个独立用例共享批跑容器报错；但若规格条目中的 `TC-*` 标题或 `goal` 使用自造电报体缩略暗号，用顿号将多项无关断言硬塞进单条标题而未陈述「在什么前置与触发情境下 → 用户在界面上观察到什么确定结果」，或在涉及实体与变更场景时仅堆砌裸内部主键与文件路径而未写清业务名称、变更动因与影响范围，按 `E2E-F-003` 判出问题并要求恢复“一题一事”及业务因果表达。
- **Web 界面可观察判据、机器寻址保留、可逆性与项目终版视觉证据边界（映射 `E2E-F-004` / `E2E-F-005` / `E2E-F-009`）**：纯客户端局部联动与纯渲染几何检查按 `C1` 下沉为 `DOWNSTREAM`（映射 `E2E-F-002`）。当目标系统为图形 Web 应用且用例通过 `C1` 跨边界准入，而规格及矩阵仅检查 DOM 存在或接口返回码时，重点核查是否漏掉：（1）项目声明视口断点集合下的首屏主操作可达无遮挡与主操作层级清晰、无同义重复控件；（2）容器边界不贴边、局部容器与表格无水平右溢出与无文本硬切截断（避免对中文 CJK 文本强制 `break-all`）、多列对齐正常及只读标签与可点按钮契约可区分；（3）跨区相同业务指标真值一致、零内部枚举常量/源码字段名裸露、零假数据/旧壳残留，以及进入帮助手册、抽屉、弹窗或切换视图后经显式返回按钮、二次点击原入口或 `Escape` 键无损退回（`path_class: recovery`，保留原选中子状态与未提交草稿）；（4）主视觉列表/标签/卡片展示已解析业务名称及变更动因与影响范围（允许重名消歧提示、悬停说明与折叠诊断详情），且实体行/卡片完整保留确定性机器寻址属性（如 `data-*` 或无障碍角色）；（5）若项目声明前端终版视觉签收要求，核对是否绑定项目自有的源码摘要绑定终版视觉签收证据（源码变更即失效）。缺失往返路径按 `E2E-F-004`、缺失用户可观察判据/机器寻址保留按 `E2E-F-005`、缺失项目声明的终版视觉签收证明合同按 `E2E-F-009` 处理。

## 面向用户的规格审阅报告模板

```markdown
## E2E 规格审阅报告（`<inputArtifact>`）

- **审阅状态**：`REVIEW_COMPLETE`（契约校验：`<valid|invalid>`，文件系统复验：`true`）
- **发现汇总**：共 `<total>` 项（高危 `<high>` ｜ 中危 `<medium>` ｜ 可自动安全修复 `<safeFixCount>` ｜ 需业务决策 `<businessDecisionCount>`）

### 问题明细
| 规则编号 | 严重度 | 关联用例/字段 | 问题描述与实际偏差 | 可修复性 | 修复建议 |
|---|---|---|---|---|---|
| `<E2E-F-XXX>` | `<severity>` | `<case_id>` | `<actual vs expected>` | `<safe-fix / business-decision / out-of-scope>` | `<suggestion>` |

### 下一步建议
- `safe-fix` 类问题可直接调用 `e2e-test-repair` 生成零写入修复预览；`business-decision` 类问题请先确认业务取舍后再补充修改。
```
