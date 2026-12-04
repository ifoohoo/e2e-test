---
name: e2e-test-stage-design
description: 仅供 E2E author 内部编排把候选设计成 E2E 八维测试矩阵；不是用户入口。
---
<!-- @feature F02 -->

# Design 内部工序

为每个候选独立设计 Actor/Goal、价值风险、来源范围、路径与边界、Oracle、数据身份、环境依赖、清理补偿、自动化证据八个维度。完整字段模型见 `../../references/matrix-model.md`。

Oracle 必须是用户或业务可观察结果，包含判据和时延；数据必须说明并行隔离与重跑；清理必须覆盖正常、失败中断和补偿；自动化必须说明 runner、证据、成本与抖动控制。

机器门禁提示（与 `../../schemas/matrix.json` 一致）：三类清理数组（正常 cleanup_steps、失败 failure_cleanup、补偿 compensation）均须非空，不得用空数组或空字符串逃逸；`oracle.timeout_ms` 必填且 ≥1；`automation.implementation_binding` 为 validate 硬门禁：validate 要求每个 active case 有实现绑定且 runner 逐字命中 project-facts inventory，否则 E2E-F-008 high。

`automation.runner` 必须优先逐字复制项目 runner inventory 的规范标识，不要把标识改写成展示名称。运行时只对大小写折叠后唯一命中的标识提供互操作保护；歧义或任意别名必须失败关闭。

实现绑定诚实性（WP1E）：`automation.implementation_binding` 应指向受 active runner inventory 管辖的**具体实现文件**（来自 `project-facts.runnerInventory[].files`），不要把 inventory 的发现范围 glob 当成具体文件。若只声明 glob，运行时会用 inventory 具体文件事实解析；inventory 无对应具体文件时只能诚实降级为非 implementation-bound（`glob_only`），具体文件越界 inventory 时同样降级（`out_of_scope`）。glob 冒充具体文件会被失败关闭（E2E-F-008）。

至少包含关键 happy path，以及 error/recovery/security 路径；缺失时只能提供结构化 waiver 或返回业务决策输入。输出符合 `../../schemas/matrix.json`，交付给 `../../workers/design-worker.mjs`。

## 逐 case 终检清单（WP1D）

每个 case 交付前必须逐条自检；可机械检查的部分由 `workers/design-worker.mjs` 失败关闭，其余由本清单与试验 prompt 合同约束：

1. **唯一可判定预期**：goal 中的每个业务结果都必须落在一个唯一、可判定的 `oracle.criterion` 中得到证明。除非来源明确允许多种终态，否则不得用“A 或 B”“可借或分配给下一位”这类二选一写法逃避唯一预期；若来源确有多终态，必须把每个终态各自的判定条件写清楚，而不是放任不确定。
2. **逐故障确定性恢复**：每一种故障注入必须**分别**绑定三件事——确定性恢复动作（`cleanup.failure_cleanup`/`compensation`）、恢复健康检查、恢复后 oracle。不得用“若曾注入故障则恢复”“注入过则恢复”这类以历史是否注入为条件的写法替代；恢复动作必须无条件、可重复执行（`idempotent=true`）。
3. **恢复后 oracle**：recovery/error case 必须有一个证明系统已回到确定健康态的 oracle，而不是只断言故障被注入。
4. **“一题一事”自然中文标题、合包解耦与业务因果表达**：每条 `TC-*` 用例的 `actor_goal.goal` 与场景描述必须“一题一事”，用自然完整中文陈述「在什么前置与触发情境下 → 用户在界面上观察到什么确定结果」，涉及实体列表或变更对比时写明业务名称及变更动因与影响范围，严禁仅堆砌裸内部主键或原始文件路径；严禁使用自造电报体缩略暗号或用顿号将多项无关断言硬塞进单条标题。允许多个独立 `case_id` 在 `automation.implementation_binding` 共用同一 Playwright 批处理执行文件以减少浏览器重复启动，但不得将多个用例混缩成一条不可读标题。
5. **Web 界面可观察判据、机器寻址保留、可逆性与终版视觉证据边界**：纯客户端布局像素与纯局部联动按 `C1` 下沉为 `DOWNSTREAM`。面向通过 `C1` 跨边界准入的图形化 Web 界面用例时，除 DOM 存在与接口返回码外，`environment.setup`、`path.steps`、`oracle` 与 `automation.proof_condition` 应覆盖：（a）项目声明视口断点集合下的首屏主操作可达无遮挡与主操作层级清晰、无同义重复控件；（b）容器边界不贴边、局部容器与表格无水平右溢出与无文本硬切截断（避免中文 CJK `break-all`）、多列对齐正常，且只读状态标签与可点按钮具备可区分契约；（c）跨区相同业务指标真值一致、零内部枚举常量/源码字段名裸露、零假数据/旧壳残留，以及点进帮助手册、抽屉、弹窗或切换视图后经显式返回按钮、二次点击原入口或 `Escape` 键无损退回（`path_class: recovery`，保留原选中子状态与未提交草稿）；（d）主视觉列表/标签/卡片展示已解析业务名称及变更动因与影响范围（允许重名消歧提示、悬停说明与折叠诊断详情），且实体行/卡片完整保留确定性机器寻址属性（如 `data-*` 或无障碍角色）；（e）当项目声明前端终版视觉签收要求时，绑定项目自有的源码摘要绑定终版视觉签收证据（源码变更即失效）。
