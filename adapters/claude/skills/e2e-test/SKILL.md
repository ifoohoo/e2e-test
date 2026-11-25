---
name: e2e-test
description: E2E 测试专业技能族默认路由入口。按明确意图（intent）转交稳定内核（help、author、review、repair）或引导实验性浏览器扩展（implement、execute），不复制各子服务协议。
---
<!-- @feature F01 -->

# `e2e-test` 默认路由入口

## 触发时机

当用户直接调用 `e2e-test`，或提出端到端测试规格与浏览器执行相关诉求但尚未指定具体子技能时加载本技能。

## 标准执行步骤

1. 从当前已加载的 `SKILL.md` 路径向上回溯两级解析 `PLUGIN_ROOT`。
2. 若用户意图（intent）为帮助或状态诊断，直接转交 `e2e-test-help`；若属于稳定规格内核业务（`author`、`review`、`repair`），先构造完整请求 JSON，执行：
   ```bash
   node "$PLUGIN_ROOT/scripts/service-runner.mjs" --request <request.json> --json
   ```
   若用户意图指向实验性浏览器扩展（`implement` 生成 Playwright 代码或 `execute` 运行真实浏览器测试），必须先核验项目已显式配置 `ExtensionBinding`，再转交对应扩展技能 `e2e-test-implement` 或 `e2e-test-execute`（经 `browser-extension-runner.mjs` 执行，默认入口不代调浏览器扩展）。
3. `service-runner.mjs` 会在单次调用中完成目标内核服务的注册表预检与业务分发；调用方必须核对最终业务状态码以及 `runLock.filesystemReverified: true`，严禁将内部预检通过误判为业务已完成。
4. 当意图指向 `author`、`review` 或 `repair` 时，默认入口仅负责意图识别与路由，目标服务仍须独立完成自身的注册表绑定与权限校验；默认入口自身的只读权限上限（`read-only`）绝不授予任何写文件或进程执行权限。
5. 按用户明确意图（intent）执行路由：

| 用户意图（intent） | 路由目标 | 成熟度与前置状态 | 终态成功码 | 副作用上限（`sideEffectCeiling`） |
|---|---|---|---|---|
| 查看帮助 / 状态诊断 | `e2e-test-help` | 稳定（始终可用） | `HELP_READY` | `read-only` |
| 编制 / 生成规格 | `e2e-test-author` | 稳定（默认 `NOT_ENABLED`，需 `v2-binding`） | `AUTHOR_PREVIEW_READY` → 确认提交后 `AUTHOR_COMPLETE` | `write-authorized-artifacts` |
| 审阅规格制品 | `e2e-test-review` | 稳定（默认 `NOT_ENABLED`，需 `v2-binding`） | `REVIEW_COMPLETE` | `write-review-result` |
| 修复审阅问题 | `e2e-test-repair` | 稳定（默认 `NOT_ENABLED`，需 `v2-binding`） | `REPAIR_PREVIEW_READY` → 确认提交后 `REPAIR_COMPLETE` | `write-authorized-artifacts` |
| 生成 Playwright 测试代码 | `e2e-test-implement` | 实验性扩展（默认 `NOT_ENABLED`，需显式 `ExtensionBinding`） | `IMPLEMENT_PREVIEW_READY` → 确认提交后 `IMPLEMENT_COMMIT_READY_TO_RUN` | `write-authorized-source-and-artifacts` |
| 运行真实浏览器测试 | `e2e-test-execute` | 实验性扩展（默认 `NOT_ENABLED`，需显式 `ExtensionBinding`） | `EXECUTE_PREVIEW_READY` → 确认执行后 `EXECUTION_SUCCEEDED` | `execute-browser-tests` |
| 意图不明确 | 展示帮助说明并引导调用 `e2e-test-help` | 稳定（始终可用） | — | `read-only` |

## 权限与安全边界

- 仅按明确意图路由，不内联复制 `author`、`review`、`repair`、`implement` 或 `execute` 的业务规则。
- 目标项目未显式配置绑定时立即返回 `NOT_ENABLED`，严禁自动创建 `v2-binding` 或 `ExtensionBinding` 文件。
- `author`、`repair`、`implement` 与 `execute` 始终默认先出零写入预览或冻结计划；严禁将一次路由识别当作正式落盘或浏览器执行授权。
- 严禁绕过 `service-runner.mjs` 或 `browser-extension-runner.mjs` 直接调用 `stage-runner.mjs` 及内部工序脚本。

## 输出约定

- 未绑定或未启用时：返回 `status: "BLOCKED"` 与诊断码 `NOT_ENABLED` 的结构化 JSON。
- 成功路由并完成业务执行时：确认 `runLock.filesystemReverified` 为 `true`。
