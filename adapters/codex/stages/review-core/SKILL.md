---
name: e2e-test-stage-review-core
description: 仅供 E2E review/author 内部编排执行确定性 finding 和受能力清单约束的语义审阅；不是用户入口。
---
<!-- @feature F03 -->

# Review Core 内部工序

先执行 `../../assets/finding-capability-manifest.json` 中有真实 handler 的确定性规则，再执行 manifest 明确标为 `semantic-review` 的模型规则。当前标为 `planned` 的规则不得伪装成已审阅。

每条 finding 必须说明规则、严重度、描述、证据和修复属性；业务取舍返回 NEEDS_INPUT。不得以 checklist 存在替代语义审阅，也不得为了通过而删除关系、case 或 waiver。

审阅规格目标表达与 Web 界面覆盖时遵循 `../../references/findings-catalog.md` 的产品中立语义审阅补充：允许底层 Playwright 执行文件合包批跑，纯客户端局部联动与纯渲染像素几何按 `C1` 下沉为 `DOWNSTREAM`（映射 `E2E-F-002`）。凡 `TC-*` 标题/`goal` 违背“一题一事”（使用自造电报体缩略暗号或顿号硬塞多项无关断言）或在实体与变更场景中仅堆砌裸内部主键与文件路径而未说明业务名称及变更动因与影响范围，按 `E2E-F-003` 归因；图形 Web 界面跨边界流程若缺失误入后的无损往返路径（返回按钮、二次点击原入口或 `Escape`，`path_class: recovery`）归入 `E2E-F-004`；若判定仅停留在 DOM 存在与接口返回码、缺失项目声明视口断点下的首屏主操作可达无遮挡、容器边界清晰与无水平右溢出/无文本硬切截断（避免中文 CJK `break-all`）、主操作层级清晰且只读标签/可点按钮契约可区分、跨区相同业务指标真值一致、零内部枚举常量/源码字段名裸露、零假数据/旧壳残留、主视觉业务名称呈现与确定性机器寻址属性（`data-*` 或无障碍角色）保留，或无损退回后子状态与未提交草稿保留验证，归入 `E2E-F-005`；若项目声明了终版视觉签收要求而证明合同缺乏与源码摘要绑定的项目自有终版视觉签收证据（源码变更即失效），归入 `E2E-F-009`。

模型语义 finding 通过 `stageOutput.semanticFindings` 交给 `../../workers/review-core-worker.mjs`；未获 manifest 授权（`status !== 'semantic-review'`）的规则禁止直接注入 `stageOutput.semanticFindings`，会 fail-closed，应归入独立审阅报告输出。
