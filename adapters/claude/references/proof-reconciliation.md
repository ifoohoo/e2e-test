# 证明调和规范（Proof Reconciliation）

## 调和目标

证明调和用于打通“测试规格 → 测试代码实现 → 真实运行证据”的完整追溯闭环。每条端到端测试用例的证明绑定（`Proof Binding`）都必须同时关联三端事实：

1. **上游需求来源**：特性（`feature`）、验收条件（`AC`）与业务场景（`scenario`）
2. **具体代码实现**：受项目执行器清单管辖的具体测试源码文件与执行器标识
3. **真实执行证据**：最近一次运行的追踪日志、结构化报告路径及其内容摘要

## 证明绑定模型（`schemas/proof-binding.json`）

```json
{
  "case_id": "TC-001",
  "artifact_id": "project:e2e-spec:TC-001",
  "source_trace": {
    "feature_id": "F-001",
    "ac_id": "AC-001",
    "ac_ids": ["AC-001", "AC-002"],
    "scenario_id": "S-001"
  },
  "implementation": {
    "files": ["tests/e2e/checkout.spec.ts"],
    "commit": "abc123",
    "runner": "playwright"
  },
  "evidence": {
    "last_run": "2026-07-19T00:00:00Z",
    "status": "passed",
    "report_path": "runs/e2e-test/TC-001/report.json",
    "report_digest": "sha256:..."
  },
  "binding_digest": "sha256:...",
  "freshness": "current | stale | missing"
}
```

## 核心调和规则（`PR-001` – `PR-006`）

### PR-001：所有启用态用例必须具备证明绑定

状态为 `active` 的测试用例必须拥有合法的证明绑定记录；缺失绑定的用例一律触发 `E2E-F-008`。

### PR-002：证明必须指向真实参与执行的测试

证明记录中的执行器（`runner`）与证据报告必须对应实际运行的测试，严禁绑定被 `skip`、`ignore` 或注释屏蔽的空壳测试；违者触发 `E2E-F-008`。

### PR-002a：严格区分通配发现规则、具体实现文件与执行证据

`implementation.files` 字段只允许填写受活跃 `runnerInventory` 管辖的**具体测试文件路径**，严禁混入通配符（`glob`）。执行器的目录扫描通配模式单独记录在 `implementation.discovery_glob` 中，两者语义严格隔离：

- 声明了具体文件且位于活跃 `runnerInventory` 管辖范围内 → 正式绑定该具体文件。
- 仅声明了通配模式 → 由 `runnerInventory[].files` 解析出命中的具体文件；若清单中尚无匹配的具体测试文件，则记录 `glob_only=true`、`files=[]`，如实降级为未完成代码绑定。
- 声明的具体文件超出活跃 `runnerInventory` 范围 → 记录 `out_of_scope`、`files=[]` 并如实降级。
- 在 `files` 数组中直接写入通配符冒充具体文件 → `validateProofBinding` 立即失败关闭并报告 `E2E-F-008`。

以上任一降级情形均会将 `proof_state` 置入 `stale` 或 `runner-unscoped`，绝不虚报“已完成代码绑定”。

### PR-003：证明新鲜度（`freshness`）判定

一旦绑定的测试源码文件、执行器配置或上游矩阵摘要发生变更，原证明新鲜度自动降级为 `stale`；超过有效期或从未生成过运行报告的记为 `missing`。

### PR-004：严禁伪造证明状态

严禁通过以下任何方式掩盖证明缺口：
- 将旧用例的运行证据直接复制到新用例名下；
- 手工篡改报告摘要或状态字段，把失败运行改写成通过；
- 删除证明绑定记录以规避审阅问题报告。

### PR-005：自动调和时机

每次执行规格编写（`author`）、审阅（`review`）或修复（`repair`）工作流时，流水线都会在 `reconcile` 阶段自动重算证明绑定：
- 为新增用例建立初始绑定记录；
- 重算已修改用例的摘要与新鲜度状态；
- 清理已下线用例遗留的孤立绑定。

### PR-006：复合验收条件必须全量无损追溯

`source_trace.ac_ids` 为规范化多值追溯数组，必须逐条完整保留 `source_scope.acceptance_criteria` 中的全部验收条件，严禁对覆盖多条验收条件的用例只截断保留第一项 `acceptance_criteria[0]`。单值字段 `ac_id` 仅作向后兼容保留（恒等于 `ac_ids[0]`）。一旦检测到 `ac_id` 与 `ac_ids` 不一致、列表被截断或 `ac_ids` 为空，`reconcile` 与 `validate` 阶段立即失败关闭并报告 `E2E-F-012`。

## 调和汇总输出示例

```json
{
  "reconcile_id": "RECONCILE-001",
  "timestamp": "2026-07-19T00:00:00Z",
  "total_cases": 10,
  "bound": 8,
  "unbound": 2,
  "stale": 1,
  "missing": 0,
  "findings": [
    {
      "rule": "E2E-F-008",
      "case_id": "TC-009",
      "detail": "runner/实现绑定缺失、重复、被 ignore 或不在 inventory"
    }
  ]
}
```
