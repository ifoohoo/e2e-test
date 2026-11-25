# 八维测试矩阵模型

## 模型概述

每条端到端测试用例都必须在以下八个维度上给出完整定义。当高风险异常、恢复或安全路径暂未覆盖时，必须提供结构化豁免（`waiver`），严禁用空字符串、`N/A` 或自由文本备注绕过校验。

## 八大维度字段定义

### 1. 业务价值与风险（`value_risk`）

| 字段 | 类型 | 必填 | 含义说明 |
|------|------|------|----------|
| `business_value` | string | 是 | 该用例所守护的具体业务价值 |
| `risk_level` | enum | 是 | 风险等级：`critical` / `high` / `medium` / `low` |
| `failure_impact` | string | 是 | 该链路失效时对用户或业务造成的实际后果 |
| `waiver` | object | 否 | 结构化风险豁免记录（高风险路径暂缺覆盖时必填） |

### 2. 来源与边界范围（`source_scope`）

| 字段 | 类型 | 必填 | 含义说明 |
|------|------|------|----------|
| `source_artifact` | string | 是 | 上游来源制品标识 |
| `acceptance_criteria` | string[] | 是 | 关联覆盖的验收条件 ID 列表 |
| `scope_boundaries` | string[] | 是 | 本条用例明确包含与排除的系统边界声明 |

### 3. 测试路径（`path`）

| 字段 | 类型 | 必填 | 含义说明 |
|------|------|------|----------|
| `path_class` | enum | 是 | 路径类别：`happy` / `error` / `recovery` / `edge` / `security` / `performance` |
| `steps` | string[] | 是 | 端到端关键交互步骤序列 |
| `cross_boundary` | string[] | 是 | 本路径实际跨越的服务、进程或信任边界列表 |

### 4. 判定准则（`oracle`）

| 字段 | 类型 | 必填 | 含义说明 |
|------|------|------|----------|
| `observable` | string | 是 | 用户或外部业务系统可直接观察到的结果 |
| `criterion` | string | 是 | 判定测试通过的精确业务条件 |
| `negative_check` | string | 否 | 必须确认未发生的负面副作用检查 |
| `timeout_ms` | integer | 是 | 最大允许收敛时延（毫秒），必填且最小值为 `1`；缺失或为 `0` 将触发 `E2E-F-005` |

### 5. 数据与身份隔离（`data_identity`）

| 字段 | 类型 | 必填 | 含义说明 |
|------|------|------|----------|
| `test_data` | string[] | 是 | 用例所需的测试数据集声明 |
| `identities` | string[] | 是 | 参与交互的测试账号或角色身份声明 |
| `isolation` | string | 是 | 多并发运行时的账号与数据隔离方案 |
| `shared_state` | string | 否 | 不可避免的共享状态说明及冲突缓解策略 |

### 6. 运行环境与外部依赖（`environment`）

| 字段 | 类型 | 必填 | 含义说明 |
|------|------|------|----------|
| `topology` | string | 是 | 目标运行环境的部署拓扑要求 |
| `external_deps` | string[] | 是 | 依赖的外部系统、网关或受控桩服务列表 |
| `setup` | string[] | 是 | 执行前的环境就绪检查与前置准备步骤 |

### 7. 清理与故障恢复（`cleanup`）

| 字段 | 类型 | 必填 | 含义说明 |
|------|------|------|----------|
| `cleanup_steps` | string[] | 是 | 测试正常结束后的资源清理步骤（非空数组） |
| `failure_cleanup` | string[] | 是 | 测试中途断言失败或超时中断时的兜底清理步骤（非空数组） |
| `compensation` | string[] | 是 | 产生外部副作用后的逆向补偿操作，如退款、释放库存、状态回滚（非空数组） |
| `idempotent` | boolean | 是 | 清理与补偿动作是否支持无副作用重复执行 |

三组清理字段（`cleanup_steps`、`failure_cleanup`、`compensation`）均必须包含至少一条非空步骤描述；空数组或空白字符串会被门禁直接判定为清理策略不完整（`E2E-F-007`）。

**恢复动作确定性要求**：每一种故障注入都必须分别绑定无条件执行的恢复动作、恢复后健康检查与恢复后业务判定。清理与恢复步骤中禁止出现“若曾注入故障则恢复”“如果注入过才清理”等依赖历史状态的分支表述——`workers/design-worker.mjs` 会对此类条件化文本执行机械拦截并失败关闭（`E2E-F-007`）。

### 8. 自动化绑定与证据合同（`automation`）

| 字段 | 类型 | 必填 | 含义说明 |
|------|------|------|----------|
| `runner` | string | 是 | 测试执行器标识；应逐字采用项目 `runnerInventory` 中的规范名称，歧义名称一律失败关闭 |
| `trace_report` | string | 是 | 执行追踪日志、录屏或结构化报告的产出声明 |
| `proof_condition` | string | 是 | 证明该用例真实跑通的证据成立条件 |
| `implementation_binding` | string | 是 | 绑定的测试实现文件路径；每条 `active` 用例均须命中有效绑定，否则触发 `E2E-F-008` |

## 结构化豁免规则（`waiver`）

当高风险路径（`error` / `recovery` / `security`）因阶段范围或环境限制暂未覆盖时，必须提供完整的结构化 `waiver` 对象：

```json
{
  "reason": "当前阶段暂未覆盖该高风险路径的具体工程或业务原因",
  "risk_acceptance": "接受该剩余风险的明确业务裁决",
  "reviewer": "风险豁免审批责任人",
  "expires": "豁免到期日（YYYY-MM-DD）"
}
```

禁止提交空对象或缺字段的豁免记录；缺少高风险路径覆盖且未提供合规豁免的矩阵一律不得通过审阅。
