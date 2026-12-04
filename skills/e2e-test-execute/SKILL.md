---
name: e2e-test-execute
description: 实验性 E2E 浏览器测试执行技能。在显式 ExtensionBinding 下通过 browser-extension-runner.mjs 运行真实 Chromium 测试并产出规范执行结果。
---
<!-- @feature F03 -->

# `e2e-test-execute` 浏览器测试执行技能（实验性）

## 触发时机

当用户要求在真实浏览器中运行已生成的 Playwright 端到端测试、核收可审计执行证据，或显式调用 `e2e-test-execute` 时加载本技能。

## 标准执行步骤

1. 从当前 `SKILL.md` 路径向上回溯两级解析 `PLUGIN_ROOT`。
2. 根据用户授权构造请求 JSON，运行：
   ```bash
   node "$PLUGIN_ROOT/scripts/browser-extension-runner.mjs" --request <request.json> --json
   ```
3. 请求最小必填字段：
   - `action`：`"execute.preview"`（冻结执行计划预览）或 `"execute.run"`（启动真实测试）
   - `projectRoot`：目标项目绝对路径
   - `binding`：面向执行服务的完整 `ExtensionBinding`
   - `inputs`：执行内核所需参数（已提交实现绑定、`baseURL`、允许外连白名单等）
4. 先运行 `execute.preview` 生成零写入执行计划预览；向用户展示计划并获得明确执行授权后，再运行 `execute.run`。缺少关键输入或扩展未启用时返回 `BLOCKED`。

## 跨动作会话模式（`--session`）

需要串联代码提交与真实浏览器执行时，在同一会话进程中按序传入 JSON 行：

```bash
node "$PLUGIN_ROOT/scripts/browser-extension-runner.mjs" --session --json << 'EOF'
{"action":"implement.preview","projectRoot":"...","binding":{...},"inputs":{...}}
{"action":"implement.commit","projectRoot":"...","binding":{...},"inputs":{"previewDigest":"..."}}
{"action":"execute.preview","projectRoot":"...","binding":{...},"inputs":{"baseURL":"http://localhost:3000"}}
{"action":"execute.run","projectRoot":"...","binding":{...},"inputs":{"planDigest":"..."}}
EOF
```

会话模式确保 `execute.preview` 仅接受同一会话内真实提交的 `commitResult`（会话外注入一律返回 `M5_PLAN_COMMIT_UNTRUSTED`），且 `execute.run` 必须回传精确匹配的 `planDigest`。

## 权限与安全红线

- 默认 `NOT_ENABLED`：执行前强制校验 `ExtensionBinding`、冻结的浏览器通道与版本号、网络允许列表以及 `cgroup`/进程树资源预算。
- 严禁绕过 `browser-extension-runner.mjs` 直接调用底层执行器；`0 tests run`、未授权网络外连、证据残缺或子进程清理失败一律失败关闭。
- **Web 界面可观察判据、机器寻址保留与终版视觉证据门槛**：执行图形化 Web 端到端测试时，除核对 Playwright Test 进程退出码与业务断言外，应按批准规格与项目声明的视口断点集合（含桌面与半屏/窄屏）及主题基线核验首屏主操作可达无遮挡、布局边界不贴边、无水平右溢出与无文本硬切截断（避免对中文 CJK 文本强制 `break-all`）、主操作清晰且只读标签与可点按钮契约可区分、跨区相同业务指标真值一致、零内部枚举常量或源码字段名裸露、主视觉呈现业务名称与变更因果且完整保留确定性机器寻址属性（如 `data-*` 或无障碍角色）；若项目声明终版前端视觉签收要求，核对与当前源码摘要绑定的项目自有终版视觉签收证据，严禁仅凭过期截图放行。

## 输出约定

- 计划就绪：`EXECUTE_PREVIEW_READY` + 冻结执行计划预览（零项目写入）。
- 执行成功：`EXECUTION_SUCCEEDED` + 含退出码、报告引用、网络审计、资源事实、浏览器身份与清理收据的规范结果（`canonical-result`）。
- 阻断：`BLOCKED`（绑定无效、策略违规或权限不足）。
