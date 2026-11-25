---
name: e2e-test-implement
description: 实验性 E2E 浏览器代码生成技能。在显式 ExtensionBinding 下通过 browser-extension-runner.mjs 从已批准规格生成 Playwright 测试代码。
---
<!-- @feature F03 -->

# `e2e-test-implement` 浏览器测试代码生成技能（实验性）

## 触发时机

当用户要求从已批准的端到端规格生成 TypeScript + Playwright 浏览器自动化测试代码，或显式调用 `e2e-test-implement` 时加载本技能。

## 标准执行步骤

1. 从当前 `SKILL.md` 路径向上回溯两级解析 `PLUGIN_ROOT`。
2. 根据用户授权构造请求 JSON，运行：
   ```bash
   node "$PLUGIN_ROOT/scripts/browser-extension-runner.mjs" --request <request.json> --json
   ```
3. 请求最小必填字段：
   - `action`：`"implement.preview"`（生成零写入预览）或 `"implement.commit"`（确认落盘提交）
   - `projectRoot`：目标项目绝对路径
   - `binding`：完整的 `ExtensionBinding`（含 `extensionId`、`service`、`enabled`、`status`、`permissionSnapshot` 与 `bindingDigest`）
   - `inputs`：代码生成内核所需输入（规格引用、项目画像、时间戳等）
4. 先调用 `implement.preview` 获取实现计划、代码审阅结论与写入摘要（项目零写入）；向用户展示预览并获得明确提交确认后，再调用 `implement.commit`。缺少关键输入或未启用扩展绑定时返回 `BLOCKED`。

## 跨动作会话模式（`--session`）

当需要在单次信任链中连续衔接 `implement.preview → implement.commit → execute.preview → execute.run` 时，采用 `--session` 模式：

```bash
node "$PLUGIN_ROOT/scripts/browser-extension-runner.mjs" --session --json << 'EOF'
{"action":"implement.preview","projectRoot":"...","binding":{...},"inputs":{...}}
{"action":"implement.commit","projectRoot":"...","binding":{...},"inputs":{"previewDigest":"..."}}
{"action":"execute.preview","projectRoot":"...","binding":{...},"inputs":{"baseURL":"http://localhost:3000"}}
{"action":"execute.run","projectRoot":"...","binding":{...},"inputs":{"planDigest":"..."}}
EOF
```

会话模式在单进程内维护 `WeakMap` 受信对象，确保：
- `implement.commit` 只能消费同一会话内 `implement.preview` 产出的 `previewDigest`；
- `execute.preview` 只能消费同一会话内 `implement.commit` 返回的真实提交结果（会话外伪造输入会被 `M5_PLAN_COMMIT_UNTRUSTED` 拒绝）；
- `execute.run` 必须回传精确的 `planDigest` 作为执行确认凭据。

## 权限与安全红线

- 默认 `NOT_ENABLED`：必须在写盘前完整通过 `ExtensionBinding` 结构、自摘要、服务匹配与六类权限快照校验。
- 严格遵循先预览、确认后提交；严禁绕过 `browser-extension-runner.mjs` 直接调用内部模块。

## 输出约定

- 预览就绪：`IMPLEMENT_PREVIEW_READY` + 实现计划与代码预览（零项目写入）。
- 提交完成：`IMPLEMENT_COMMIT_READY_TO_RUN` + 用例与文件绑定清单。
- 阻断：`BLOCKED`（绑定无效、输入缺失或权限不足）。
