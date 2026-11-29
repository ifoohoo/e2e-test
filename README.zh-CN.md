# `e2e-test`

框架中立的端到端（E2E）测试专业技能族——覆盖 E2E 候选路径筛选、八维规格编制、十二规则审阅、预览式安全修复、五状态证明对账，以及显式扩展绑定下的真实浏览器测试生成与执行。

仓库地址：[github.com/ifoohoo/e2e-test](https://github.com/ifoohoo/e2e-test)

## 当前版本与资格边界

**正式版 `v0.2.4`** — 规格内核（`help` / `default` / `author` / `review` / `repair`）已进入稳定态并具备 `CANDIDATE_QUALIFIED` 资格；浏览器扩展（`implement` / `execute`）为实验性能力。操作资格、方法前向资格与发布制品认证分别独立取证，互不外推。

- `e2e-test-help`：只读诊断入口，始终可用，零项目写入、零外部调用。
- `e2e-test`、`e2e-test-author`、`e2e-test-review`、`e2e-test-repair`：稳定内核服务，未绑定时立即失败关闭（`NOT_ENABLED`）；`author` 与 `repair` 默认只生成隔离预览，必须经用户确认后凭一次性句柄提交落盘。
- `e2e-test-implement`、`e2e-test-execute`：**实验性**浏览器交付扩展（对应 `artifact.e2e-test.browser.implement` 与 `artifact.e2e-test.browser.execute`），默认 `NOT_ENABLED`，须项目显式配置 `ExtensionBinding` 后方可调用。
- `operationalQualification`（操作资格）：双宿主运行协议资格，基于独立证据核验。
- `methodForwardQualification`（方法前向资格）：在两个真实宿主完成全部未知需求盲评试验前如实保持 `FORWARD_TRIALS_PENDING_CODEX`，绝不冒充通过。
- `releaseArtifactCertification`（发布制品认证）：尚未实施，固定报告为 `null`。
- 审阅规则能力以 `assets/finding-capability-manifest.json` 为唯一事实源：`E2E-F-002`、`E2E-F-006` 与 `E2E-F-010` 为 `implemented`（基于八维矩阵的通用语义检测器 + 结构化审阅数据包，不按夹具名称硬编码）。
- 注册表前置与分发：自 `v0.2.1` 起以自包含 Ajv 与 TypeScript 运行时 bundle 补齐 Git marketplace 安装闭包，全新 Claude Code / Codex 安装不再依赖仓库本地 `node_modules`；`v0.2.4` 在 `v0.2.3` 统一多宿主清单与补齐 Codex 适配器插件清单的基础上，补齐 `e2e-test-help` 四问结构与业务职责边界。Gate B 注册表前置冻结为 `agent-method-registry@0.2.2`（GitHub 标签 `agent-method-registry-v0.2.2`，提交 `2d15ae574e122c5dfabf245680b5a8de628d27e4`，npm 完整性摘要 `sha512-uQbsnVLBkm2yeEIHdtHu8NUjgDgheYvNF8wZfvHpCSk7pnmGWW93P31fPmer9IowWmh2f55I5FguxX4czbxrvg==`）；Claude Code / Codex 统一 marketplace 已验证可用。Gate B 正式公共发布认证（`RELEASE_ATTESTED`）为后续独立事务。
- 本技能族默认 `NOT_ENABLED`，不替代 `artifact-chain-assistant` 的通用 `e2e`。

<!-- release-skill:capability:external-write-boundary -->
> **当前发布边界：** `v0.2.4` 是当前正式版。规格内核（`help`/`default`/`author`/`review`/`repair`）处于稳定态并具备 `CANDIDATE_QUALIFIED` 资格，`RELEASE_ATTESTED` 仍是后续独立事务；浏览器扩展（`implement`/`execute`）为实验性能力，默认 `NOT_ENABLED`。方法前向资格保持 `FORWARD_TRIALS_PENDING_CODEX`，`releaseArtifactCertification` 为 `null`。除只读帮助入口外，全族默认 `NOT_ENABLED`，未显式绑定时失败关闭。

<!-- release-skill:capability:safe-first-command -->
> **安全起步：** 安装后请先调用只读诊断技能 `e2e-test-help`，查看版本、契约摘要、能力清单与三域资格状态，该入口不写入任何项目文件、不触发外部操作。业务服务（`e2e-test-author`、`e2e-test-review`、`e2e-test-repair`）默认 `NOT_ENABLED`，需按 [INSTALL.md](INSTALL.md) 完成项目显式绑定后启用。

## 技能能力一览

| 技能 | 输入 | 产出 |
|---|---|---|
| **e2e-test-author** | 业务需求 / PRD / 场景剧本 | E2E 规格三件套（`artifact.e2e-test@1` 制品 + 八维矩阵 + 制品包清单） |
| **e2e-test-review** | 既有 E2E 规格制品 | 覆盖 12 条规则的结构化审阅报告（含问题定位、严重度与可修复性） |
| **e2e-test-repair** | 审阅报告中的待修复问题 | 修复后规格预览 + 重审结论 |
| **e2e-test-implement**（实验性） | 已批准 E2E 规格 | Playwright 测试代码（预览确认后提交） |
| **e2e-test-execute**（实验性） | 已实现的 Playwright 测试 | 真实 Chromium 执行的规范结果（`canonical-result`），含报告与退出码、截图或轨迹引用、网络审计、资源事实、浏览器版本与清理收据 |

### 规格内核与浏览器扩展职责分离

- **规格内核**（`author` / `review` / `repair`）只操作框架中立的 E2E 规格制品，不直接生成测试代码，聚焦跨边界候选筛选、八维矩阵设计、可观察判定标准与证明声明。
- **浏览器扩展**（`implement` / `execute`）在显式 `ExtensionBinding` 下将批准后的规格转化为可运行的 Playwright 测试，并在真实 Chromium 中运行取证。执行前会复验冻结的浏览器版本与通道；隔离宿主通过操作系统网络边界阻断未授权外连，并以 cgroup/进程树严格限制时长、内存与子进程。任何策略、资源、证据或清理条件不满足时一律失败关闭，绝不把未执行或半途中断当作通过。

### 端到端业务示例

所有调用均在宿主（Claude Code、Codex 或 Google Antigravity）中通过自然语言触发技能完成：

```text
用户（在 Claude Code 或 Codex 中）：
  "帮我为电商下单流程编制 E2E 测试规格"
→ e2e-test-author 生成零写入预览：
  - artifact.e2e-test@1 制品（验收条件、可观察判定标准与证明声明）
  - 八维矩阵（覆盖正常主路径、异常边界与中断恢复）
  - 用户确认后凭一次性句柄提交三件套至指定 writeSet

用户：
  "审阅刚才生成的规格"
→ e2e-test-review 输出结构化审阅报告：
  - E2E-F-004（高风险异常路径缺失）：可修复性 business-decision
  - E2E-F-009（证据合同不足）：可修复性 safe-fix

用户：
  "修复可安全自动修复的问题"
→ e2e-test-repair 输出零写入修复预览与重审结论，确认后落盘

用户（已配置显式 ExtensionBinding）：
  "从已批准规格生成 Playwright 代码并在浏览器中执行"
→ e2e-test-implement 预览并提交 Playwright 测试代码
→ e2e-test-execute 在真实 Chromium 中执行，返回规范结果、报告/退出码、截图或轨迹引用、网络审计、资源事实、浏览器版本与清理状态
```

## 安装与快速诊断

本插件通过统一插件市场 `ifoohoo/artifact-skill-set` 分发（不支持直接 `npm install`）：

```bash
# Claude Code — 从统一市场安装
claude plugin marketplace add ifoohoo/artifact-skill-set
claude plugin install e2e-test@artifact-skill-set

# Codex — 从统一市场安装
codex plugin marketplace add ifoohoo/artifact-skill-set --ref main
codex plugin add e2e-test@artifact-skill-set

# Google Antigravity — 克隆公开仓库后直接复制仓库目录作为全局插件包
git clone https://github.com/ifoohoo/e2e-test.git
mkdir -p ~/.gemini/config/plugins
cp -R e2e-test ~/.gemini/config/plugins/e2e-test
```

安装完成后，先运行只读诊断核查状态（详见 [INSTALL.md](INSTALL.md)）：

```bash
# 在插件目录查看完整机器状态
node scripts/gate-status.mjs --json

# 或在宿主会话中直接调用只读诊断技能
e2e-test-help
```

## 常见状态解读

- **`NOT_ENABLED`（失败关闭）**：未在目标项目中配置显式绑定时的预期保护行为；按 [INSTALL.md](INSTALL.md) 完成绑定后即可启用对应服务。
- **`CANDIDATE_QUALIFIED` 与 `FORWARD_TRIALS_PENDING_CODEX`**：代表规格内核已通过操作资格验证、未知需求双宿主盲评待完成，属于如实披露的阶段状态，并非运行故障。
- **`GATE_FAILED` / `PARTIAL`**：表示存在需要人工排查的门禁或证据异常，请检查 `e2e-test-help` 诊断输出，严禁手工修改 `conformance/` 下的认证证据文件。

## 架构契约与许可证

- 遵循制品契约 `artifact.e2e-test@1`（`artifact-graph`），实现技能族 API `artifact.e2e-test-family@1`（`artifact-chain-assistant`）。
- 默认整族原子绑定（未通过互操作套件前不开启混绑）；内核稳定、浏览器扩展实验性。
- 采用 Apache-2.0 许可证，详见 `LICENSE` 与 `NOTICE`。
