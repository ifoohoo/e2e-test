# 安装与启用 `e2e-test`

仓库地址：[github.com/ifoohoo/e2e-test](https://github.com/ifoohoo/e2e-test)

## 环境要求

- **Node.js**：`>= 22`
- **包管理器**：`pnpm` 或 `npm`
- **目标宿主**：Claude Code、Codex 或 Google Antigravity
- **按需同级依赖**（启用完整业务服务时使用）：
  - `agent-method-registry >= 0.2.0`（Gate B 锁定验证版本为 `0.2.2`）
  - `artifact-graph >= 0.6.1`

## 从统一插件市场安装（推荐）

`e2e-test` 通过统一插件市场 `ifoohoo/artifact-skill-set` 分发：

### Claude Code

```bash
claude plugin marketplace add ifoohoo/artifact-skill-set
claude plugin install e2e-test@artifact-skill-set
```

### Codex

```bash
codex plugin marketplace add ifoohoo/artifact-skill-set --ref main
codex plugin add e2e-test@artifact-skill-set
```

### 手动配置市场清单（可选）

- **Claude Code**：从 [ifoohoo/artifact-skill-set](https://github.com/ifoohoo/artifact-skill-set) 获取 `.claude-plugin/marketplace.json` 放入项目的 `.claude-plugin/` 目录并重启会话。
- **Codex**：获取对应 `.codex-plugin/plugin.json` 放入项目的 `.codex-plugin/` 目录，下次启动会话时自动发现。
- **Google Antigravity**：克隆公开仓库 `https://github.com/ifoohoo/e2e-test.git` 后，将仓库目录本身（含根级 `plugin.json` 与 `skills/`）复制到 `~/.gemini/config/plugins/e2e-test/` 作为全局插件使用，或将 `skills/*` 放入项目工作区 `.agents/skills/`（或 `.agent/skills/`）由工作区自动发现。

## 安装后验证

安装完成后，先运行零副作用只读检查确认插件结构与三域资格状态：

```bash
node scripts/gate-status.mjs --json
```

也可以在宿主会话中直接调用只读诊断技能 `e2e-test-help`。

## 默认安全边界与项目显式绑定

在尚未配置项目绑定的初始状态下：

- **`e2e-test-help` 始终可用**：以只读方式展示版本、契约摘要、能力清单与下一步指引，不修改任何项目文件。
- **业务服务默认 `NOT_ENABLED`**：`e2e-test`、`e2e-test-author`、`e2e-test-review`、`e2e-test-repair` 在未绑定时立即失败关闭，不替代 `artifact-chain-assistant` 的通用 `e2e`。
- **启用方式**：在目标项目的 `agent-method-registry` 配置中为本技能族创建整族原子 `v2-binding` 后，四个规格内核服务即可启用；如需使用实验性的 `e2e-test-implement` 与 `e2e-test-execute`，还须额外配置显式 `ExtensionBinding`。
- **预览先行与一次性提交**：`author` 与 `repair` 首次调用始终只产出零写入预览；确认无误后，凭同一次运行签发的一次性 `commitHandle` 与一致的 `writeSet` 发起提交。
- **诚实诊断输出**：`gate-status` 与 `e2e-test-help` 独立报告操作资格、方法前向资格与发布制品认证；缺少可选同级依赖或处于待完成阶段时均如实展示稳定状态码。

## 后续阅读

- 中文总览与完整工作流示例见 [README.zh-CN.md](README.zh-CN.md)（英文版见 [README.md](README.md)）。
- 版本变更记录见 [CHANGELOG.md](CHANGELOG.md)。
- 许可证条款见 `LICENSE` 与 `NOTICE`（Apache-2.0）。
