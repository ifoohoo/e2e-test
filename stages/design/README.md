# design stage

构建八维矩阵，为每个 case 填充所有必需维度。

## 输入

- `candidate-assessment.json` from assess stage

## 输出

- `e2e-test-matrix.json` — 八维矩阵，author/review/repair 共用的权威中间模型（schema: `schemas/matrix.json`）
- stage result envelope（schema: `schemas/stage-result.json`）

## 八维

1. 价值与风险 (value_risk)
2. 来源与范围 (source_scope)
3. 路径 (path)
4. Oracle (oracle)
5. 数据与身份 (data_identity)
6. 环境与依赖 (environment)
7. 清理与恢复 (cleanup)
8. 自动化与证据 (automation)

## 确定性规则

- 八个维度全部必填，不得用空字符串或 N/A 逃逸。
- 高风险异常/恢复路径缺失时必须有结构化 waiver。
- Oracle 必须面向业务可观察结果，不依赖 CSS/函数/数据库内部。
- 每个 case 必须有 isolation 策略，且三类清理（正常 cleanup_steps、失败 failure_cleanup、补偿 compensation）均须非空。

## 可读性与 Web 界面设计准则

- **规格条目与运行容器解耦**：执行层可在 Playwright 中合包批跑，但每条 `TC-*` 的 `goal` 必须坚持“一题一事”，以自然完整中文陈述前置、触发情境与界面可观察结果，禁止使用自造电报体缩略暗号或顿号硬塞多条无关断言。
- **Web 界面可观察判据、机器寻址保留、可逆性与视觉证据边界**：纯客户端几何与像素探针按 `C1` 下沉为 `DOWNSTREAM`。面向通过 `C1` 准入的图形界面跨边界流程时，应覆盖项目声明视口断点下的首屏主操作可达无遮挡、容器边界清晰与无水平右溢出/无文本硬切截断（避免中文 CJK `break-all`）、只读标签与可点按钮契约可区分、跨区相同业务指标真值一致与零内部常量/源码字段名裸露、主视觉呈现业务名称与变更因果且保留确定性机器寻址属性（如 `data-*` 或无障碍角色）、误入帮助/抽屉/弹窗或切换视图后经返回按钮/二次点击/`Escape` 无损退回（`path_class: recovery`，保留原选中子状态与未提交草稿），以及在项目要求时绑定项目自有的终版视觉签收证据（源码变更即失效）。
