# review-core stage

结构/contract/方法论审阅，输出 Review Result Protocol v1.0。

## 输入

- artifact.e2e-test@1 制品
- `e2e-test-matrix.json`（可选，用于交叉校验）

## 输出

- Review Result（schema: `schemas/review-result.json`）
- `e2e-findings.json` — E2E-F-001~012 findings
- stage result envelope（schema: `schemas/stage-result.json`）

## 审阅维度

### 确定性校验

1. Artifact Contract schema 校验
2. semantic markers 校验
3. relation rules 校验
4. 八维矩阵完整性校验

### 方法论审阅

按 `references/findings-catalog.md` 的 E2E-F-001 至 E2E-F-012 规则及其“Web 界面与规格可读性语义审阅补充”逐条审阅，重点识别电报体合包标题与缺少业务因果/影响范围的目标（`E2E-F-003`）、Web 界面无损往返路径缺失（`E2E-F-004`）、跨边界 Web 界面可观察判据与确定性机器寻址保留缺失（如首屏主操作可达、容器无贴边/无右溢出与无文本硬切截断、跨区指标一致、零内部标识符裸露、业务名称呈现与状态保留，归入 `E2E-F-005`）及项目声明的终版视觉签收证据绑定缺失（`E2E-F-009`），同时不误报底层 Playwright 执行容器的合理批跑复跑，并将纯客户端局部联动与纯渲染几何按 `C1` 下沉为 `DOWNSTREAM`。

## 确定性规则

- 确定性校验先于方法论审阅。
- 每个 finding 必须有 rule、severity、evidence、expected、actual、repairability 和 suggestion。
- 业务判断不确定时标记 `NEEDS_INPUT`，不能伪装成确定违规。
