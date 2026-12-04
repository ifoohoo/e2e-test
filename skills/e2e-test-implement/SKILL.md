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

## Web 界面可观察判据与执行容器规范

1. **执行合包容器与规格追溯解耦**：为减少浏览器重复启动与准备开销，Playwright `test()` 执行容器允许把同一批通过批准的多个独立规格用例组织到共享运行文件或会话批次中，但每个用例在代码中仍必须保留独立的 `caseId` 与“一题一事”自然中文 `title`、隔离身份数据和独立业务断言，不得将无关断言混拼进模糊标题。
2. **Web 界面可观察判据、可逆性与终版视觉证据代码要求**：针对通过 `C1` 准入的图形化 Web 界面端到端用例，除校验 DOM 存在与接口返回码外，应按批准规格落地五类 Playwright 真实浏览器校验（纯渲染像素规则按 `C1` 下沉至项目自有几何探针或组件测试）：
   - **首屏主操作可达与无遮挡**：在项目声明的桌面及半屏/窄屏视口集合下，检查核心输入与主操作控件位于可视区域内且未被导航栏或次级卡片遮挡，主操作层级清晰且无同义重复按钮；
   - **布局边界清晰与零溢出裁切**：校验容器边界不贴边，局部卡片、表格、代码块与路径标签无水平右溢出（`scrollWidth <= clientWidth`）、未对中文 CJK 文本启用 `word-break: break-all` 强制断字、多列对齐正常，并以 `getByRole` 明确区分只读状态标签与可点按钮；
   - **跨区真值一致、业务语义呈现与机器寻址保留**：断言界面可见文本无内部大写枚举常量或源码驼峰字段名裸露、跨区相同业务指标真值一致、无跨项目假数据或旧壳残留；校验主视觉列表/标签/卡片展示已解析业务名称及变更动因与影响范围（允许重名消歧提示、悬停说明与折叠诊断块），同时实体行/卡片完整保留确定性定位所需的 HTML `data-*` 或无障碍角色锚点；
   - **误入与反悔无损往返（`path_class: recovery`）**：在打开帮助手册、抽屉、弹窗或切换视图后，经显式返回按钮、二次点击原入口或按下 `Escape` 键退回原视图，并断言原选中子状态与未提交草稿完整保留；
   - **项目终版视觉证据引用**：若目标项目声明终版视觉签收门禁，按项目自有契约引用绑定前端源码摘要的多主题、多声明视口与全子视图签收证据（源码改动后旧签收失效）。

## 输出约定

- 预览就绪：`IMPLEMENT_PREVIEW_READY` + 实现计划与代码预览（零项目写入）。
- 提交完成：`IMPLEMENT_COMMIT_READY_TO_RUN` + 用例与文件绑定清单。
- 阻断：`BLOCKED`（绑定无效、输入缺失或权限不足）。
