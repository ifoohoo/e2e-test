# E2E 审阅问题规则表（E2E-F-001 至 E2E-F-012）

本规则表定义 E2E 测试规格审阅与门禁校验使用的 12 条稳定问题编码（`E2E-F-001` 至 `E2E-F-012`）。权威依据为架构设计文档 `design-e2e-test-skill-family-and-multi-family-governance.md` 第 13 节。

每条问题记录均包含规则编码（`rule`）、严重度（`severity`）、类别（`category`）、违规说明、定位证据、期望状态、实际状态、可修复性（`repairability`）及修复建议。当涉及业务取舍且机器无法单方面裁决时，必须标记为 `NEEDS_INPUT`（对应 `business-decision`），严禁将不确定的业务选择伪装成可自动改写的确定性错误。

---

## E2E-F-001: 来源特性、验收条件或业务场景缺失或不可达

| 属性 | 定义 |
|------|------|
| rule | E2E-F-001 |
| severity | high |
| category | traceability |
| 问题说明 | 测试用例未声明上游特性、验收条件或业务场景，或所引用的来源制品不可达 |
| 核查证据 | `source_scope.source_artifact`、`source_scope.acceptance_criteria` 及追溯字段 |
| 期望状态 | 每条用例至少绑定一个真实可达的特性、验收条件或业务场景 |
| 实际状态 | 来源引用缺失或目标路径不可达 |
| repairability | safe-fix |
| 修复建议 | 补齐上游来源标识，或修正失效的制品引用路径 |

---

## E2E-F-002: 不满足 E2E 准入准则，应下沉至下层测试

| 属性 | 定义 |
|------|------|
| rule | E2E-F-002 |
| severity | high |
| category | candidate |
| 问题说明 | 测试路径不满足任何一项 E2E 准入条件（`C1`–`C4`），属于应由单元、集成或契约测试覆盖的规则 |
| 核查证据 | 候选评估记录中的 `criteria_met` 与 `e2e_rationale` |
| 期望状态 | 至少满足跨边界协同、核心价值旅程、真实协同风险或证明性需求之一 |
| 实际状态 | 未命中任何准入准则，或理由空洞重复 |
| repairability | business-decision |
| 修复建议 | 标记为 `DOWNSTREAM` 下沉项，交由对应的 `unit`、`integration` 或 `contract` 测试承接 |

---

## E2E-F-003: 业务角色、目标、业务价值或系统边界不清晰

| 属性 | 定义 |
|------|------|
| rule | E2E-F-003 |
| severity | high |
| category | context |
| 问题说明 | 测试用例缺少明确的业务角色（`Actor`）、业务目标（`Goal`）、价值保护说明或范围边界声明 |
| 核查证据 | `inspection.business_context`、`value_risk` 与 `source_scope.scope_boundaries` |
| 期望状态 | 角色、目标、业务价值与系统边界均给出清晰可判定的声明 |
| 实际状态 | 至少一项缺失或表述含糊 |
| repairability | safe-fix |
| 修复建议 | 根据原始需求制品补齐角色、目标、业务价值与包含/排除边界 |

---

## E2E-F-004: 关键主路径或高风险异常/恢复路径缺失且无豁免

| 属性 | 定义 |
|------|------|
| rule | E2E-F-004 |
| severity | high |
| category | coverage |
| 问题说明 | 矩阵缺少核心主路径（`happy`），或缺少高风险 `error` / `recovery` / `security` 路径且未提供结构化 `waiver` |
| 核查证据 | 矩阵 `path.path_class` 分布与 `value_risk.waiver` 记录 |
| 期望状态 | 核心主路径完整覆盖；暂缺的高风险路径附有审批完备的结构化 `waiver` |
| 实际状态 | 关键路径漏测，或高风险缺口无合规豁免 |
| repairability | business-decision |
| 修复建议 | 补充对应高风险路径用例，或由业务负责人签署结构化 `waiver` |

---

## E2E-F-005: 判定准则不可观察、耦合内部实现细节或缺少时延上限

| 属性 | 定义 |
|------|------|
| rule | E2E-F-005 |
| severity | high |
| category | oracle |
| 问题说明 | `oracle` 依赖脆弱的 CSS 选择器、函数调用栈或私有数据库表行，缺少外部业务可观察结果，或未声明正整数 `timeout_ms` |
| 核查证据 | `oracle.observable`、`oracle.criterion` 与 `oracle.timeout_ms` |
| 期望状态 | 面向用户或业务接口可观察结果，明确允许收敛时延与禁止副作用 |
| 实际状态 | 绑定内部实现细节，或缺少有效时延语义 |
| repairability | safe-fix |
| 修复建议 | 改用用户可见状态、公开接口响应或领域事件作为判定依据，并补齐正整数 `timeout_ms` |

---

## E2E-F-006: 测试数据、身份隔离或重复运行策略缺失

| 属性 | 定义 |
|------|------|
| rule | E2E-F-006 |
| severity | medium |
| category | isolation |
| 问题说明 | 多并发用例共享固定账号或固定数据且无隔离缓解措施，或未说明重复运行方案 |
| 核查证据 | `data_identity` 各字段 |
| 期望状态 | 每条用例具备独立测试身份、数据分区及可重复运行策略 |
| 实际状态 | 共享可变状态无隔离保护，或重跑策略空白 |
| repairability | business-decision |
| 修复建议 | 为每次运行分配唯一测试身份与隔离命名空间，明确重跑前置清理规则 |

---

## E2E-F-007: 正常清理、中断兜底清理或副作用补偿策略缺失

| 属性 | 定义 |
|------|------|
| rule | E2E-F-007 |
| severity | medium |
| category | cleanup |
| 问题说明 | 用例缺少正常收尾清理、失败中断清理或逆向补偿操作，或恢复文本使用了“若曾注入故障则恢复”等条件化含糊表述 |
| 核查证据 | `cleanup.cleanup_steps`、`cleanup.failure_cleanup`、`cleanup.compensation` 及 `cleanup.idempotent` |
| 期望状态 | 三组清理与补偿列表均非空、幂等可重复执行，且故障恢复动作确定无条件 |
| 实际状态 | 任一列表缺失为空，或含条件化不确定恢复表述 |
| repairability | safe-fix |
| 修复建议 | 补齐正常清理、异常中断兜底与逆向补偿步骤，改为无条件确定性恢复动作 |

---

## E2E-F-008: 执行器或测试代码绑定缺失、重复、被跳过或越界

| 属性 | 定义 |
|------|------|
| rule | E2E-F-008 |
| severity | high |
| category | proof |
| 问题说明 | 用例未绑定有效测试源码文件、绑定重复、指向被 `skip`/`ignore` 的测试、混入通配符，或所用执行器不在项目 `runnerInventory` 清单内 |
| 核查证据 | `automation.runner`、`automation.implementation_binding` 及证明绑定记录 |
| 期望状态 | 执行器逐字命中项目活跃清单，且每条 `active` 用例唯一绑定真实执行的具体源码文件 |
| 实际状态 | 绑定缺失、重复、被跳过、含通配符或超出执行器管辖范围 |
| repairability | business-decision |
| 修复建议 | 核实项目 `runnerInventory` 清单，为用例补齐唯一、具体且实际参与执行的测试文件绑定 |

---

## E2E-F-009: 证据合同不足以支撑测试结论

| 属性 | 定义 |
|------|------|
| rule | E2E-F-009 |
| severity | high |
| category | evidence |
| 问题说明 | 声明的追踪日志、运行日志或结构化报告不足以独立证明端到端判定标准成立 |
| 核查证据 | `automation.trace_report`、`automation.proof_condition` 及执行证据字段 |
| 期望状态 | 具备完整的追踪日志、报告路径及可复核的证明成立条件 |
| 实际状态 | 证据产出声明缺失，或证明条件无法验证业务结果 |
| repairability | safe-fix |
| 修复建议 | 明确声明执行器追踪/日志/报告落盘合同，并细化可核验的证明成立条件 |

---

## E2E-F-010: 高脆弱性、高执行成本或不稳定硬编码等待未受控

| 属性 | 定义 |
|------|------|
| rule | E2E-F-010 |
| severity | medium |
| category | stability |
| 问题说明 | 用例依赖脆弱时序、包含硬编码固定休眠（如裸 `sleep`）或执行开销过高且无收敛控制措施 |
| 核查证据 | 步骤序列、等待策略与执行开销评估 |
| 期望状态 | 采用事件驱动或状态轮询等待，显式受 `timeout_ms` 与重试边界约束 |
| 实际状态 | 存在裸 `sleep` 等待、时序竞态或失控资源消耗 |
| repairability | business-decision |
| 修复建议 | 替换为基于业务状态可观察条件的有界等待，并设定明确的超时与重试上限 |

---

## E2E-F-011: 渲染 Markdown 制品与八维矩阵或运行时契约不一致

| 属性 | 定义 |
|------|------|
| rule | E2E-F-011 |
| severity | medium |
| category | consistency |
| 问题说明 | 最终交付的 Markdown 规格文档与权威八维矩阵伴生文件存在字段遗漏、取值失步或结构偏差 |
| 核查证据 | Markdown 制品解析树与 `matrix` / 运行时 Schema 比对结果 |
| 期望状态 | Markdown 规格制品与权威八维矩阵完全同构同步 |
| 实际状态 | 存在手工改写导致的字段偏差或遗漏 |
| repairability | safe-fix |
| 修复建议 | 通过 `compose` 阶段从权威八维矩阵重新确定性渲染 Markdown 制品 |

---

## E2E-F-012: 执行证明、需求追溯链或版本锁陈旧失步

| 属性 | 定义 |
|------|------|
| rule | E2E-F-012 |
| severity | medium |
| category | proof |
| 问题说明 | 证明记录绑定的测试实现或配置已发生变更、复合验收条件追溯被截断（`ac_ids` 失配），或上游制品版本锁已过期 |
| 核查证据 | 证明绑定摘要、`source_trace.ac_ids` 与 `traceability-version-lock.json` 状态 |
| 期望状态 | 证明摘要、全量验收条件追溯链与制品版本锁均处于最新一致状态 |
| 实际状态 | 摘要陈旧、追溯截断或版本锁失步 |
| repairability | out-of-scope |
| 修复建议 | 由外部真实测试执行器重新运行测试以刷新证据，并通过 `artifact-graph` 刷新版本锁；规格审阅阶段不伪造执行证据 |
