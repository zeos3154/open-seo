# OpenSEO 自托管发布与故障回滚 SOP

适用实例：`openseo.willship.dev`，主 Worker `open-seo-selfhost`，审计 Worker `open-seo-selfhost-audit`，Alchemy stack `open-seo` / stage `selfhost`。这份文档说明操作流程；每次实际执行的版本号、备份、时间和验收结果另存私有发布记录，不提交到 Git。

**升级前生产基线（2026-11-28，历史记录）**：OpenSEO v0.1.32。正式站直接使用 OpenSEO 邮箱和密码登录；Codex 使用本实例的 OpenSEO API Key，不需要 Cloudflare Access 登录。原 Access 应用和策略保留供回退，仅指向已停用的旧地址。主 Worker 的临时账号管理凭据已移除，两个 Worker 的备用 URL 保持关闭。

**常规发布走 `direct` 守卫。** 已核实的当前状态：本实例没有配置 Cloudflare Workers Builds 的 Git/Connector，GitHub fork 也没有会部署该自托管 Worker 的 Actions workflow，历史发布由维护者通过 Cloudflare API 手动执行；因此**合并 `main` 本身不等于部署，也不会自动发布本实例**。发布前仍应只读确认没有新增的 Git 连接、其他 Builds 触发或新的部署 workflow；不要自行配置 Connector。若未来确认存在自动触发，先核对其唯一发布路径，停止额外的本机手动部署，避免并行/重复上线。以下历史验证没有改动线上 Worker、线上数据或远程 Alchemy 状态。

## v0.1.37 升级核对（未上线）

本节只记录待上线分支的核对项；实际部署、版本/备份记录仍以私有发布记录为准。

- **基线与目标**：旧版生产基线为 75 个 D1 迁移（0000–0074）；上游 v0.1.37 为 92 个（0075–0091）。新增 `search-notifications-workflow`、`weekly-report-workflow` 和 `AgentTurn` Durable Object；0084 把 4 张表的作者 `sam` 改为 `agent`。
- **direct 守卫**：日常规则仍是只更新两个 Worker，非 Worker 资源必须 `noop`，禁止替换/删除资源、增加任务/循环、丢失绑定、改密钥继承或开放备用 URL。仅此次精确升级允许：D1 从已校验的 75 文件哈希摘要迁移到 92 文件摘要（旧状态只允许 `update`，已升级状态只允许 `noop`）；只创建 `search-notifications-workflow-selfhost` 与 `weekly-report-workflow-selfhost`；只在主 Worker 增加 `AGENT_TURN -> AgentTurn` 绑定和 `new_sqlite_classes: ["AgentTurn"]` DO 迁移。错误账号/D1/Access 目标、迁移计数或哈希被改写、多余或缺失资源、意外动作/替换/删除、DO 改类/改名/移除、缺少守卫字段或继承配置都会被拒绝。
- **写入前阻断（Plan 阶段，先于任何 D1 业务迁移、资源写入和 Alchemy 中间状态落盘）**：除上述规则外，受保护 `direct` 计划还会在真正 Apply 之前核对：
  1. 主 Worker 必须存在恰好一个有效、可推进的 `alchemy:migration-tag` 自定义标签，用于 `AgentTurn` 迁移依据；缺失、格式异常或重复时直接阻断，不伪造/推算标签，也不把自定义标签与平台实际最后迁移版本混为一谈，亦不通过生产试写探测。该标签与 DO 类绑定分别核对。
  2. 已存在的两个 Worker 旧 `selfhostReleaseGuard` 保护记录必须带有匹配的 `direct: true` 身份与继承模式；旧 guard 缺 `direct`、身份或继承字段时在首次 Plan 即拒绝，避免先写 D1/审计 Worker 后在中断重试时落入“缺旧 guard 拒绝续跑”。
  3. 主/审计 Worker 的必需目标绑定逐一核对真实目标：主 Worker 为 `D1`、`KV`、`OAUTH_KV`、`R2`，审计 Worker 为 `D1`、`KV`、`R2`（不含 `OAUTH_KV`）。每项在**有效解析后的计划**中必须恰好一个且类型正确，目标分别为非空 `databaseId` / `namespaceId`（KV、OAUTH_KV）/ `bucketName`，并与对应受保护资源目标、现有活动版本及 Worker 设置中的实际 ID/桶名完全一致；任一缺失、重复、类型错、互换、额外目标、未解析/空目标或错误重新绑定均在写入前拒绝。其余必需绑定（DO/Workflows/身份/service 等）及 secret 绑定范围也要完整。
  4. 现网已经存在的 secret 绑定默认必须保留，并区分可选密钥状态：既未配置、线上也不存在的可选项必须省略（不发送空串）；线上已存在但本次配置未提供、配置为空串/纯空白、或无法确认的，必须在首次写入前拒绝；合法非空配置才可携带原值；不把业务 secret 传给审计 Worker、不增加未批准继承项、不启用临时操作员 Secret。计划/上传载荷中的任何 `secret_text` 值不得为空或纯空白；主 Worker 仅保留现有两项鉴权 secret 的严格按名继承（`version_id: latest`、`bindings_inherit=strict`），审计 Worker 禁止继承。无法安全保留的旧绑定必须停在预检并走人工方案，而不是靠部署覆盖。
     这些写入前检查不取代实际 `Apply`/上传前的重复复核：上传 PUT 前会重新只读读取 Worker 设置/活动版本，复核已解析的 D1/KV/OAUTH_KV/R2 目标与载荷目标完全一致、必需 secret 非空且范围不扩大、无新增/丢失线上 secret，并核对 migration/DO 标签未漂移；检查后到上传时发生漂移时拒绝发出错误 PUT。
- **顺序与边界（已用真实 Plan.make/Apply.apply 隔离回放验证）**：受保护 `direct` 计划通过显式 `prerequisites` 串行约束，不依赖属性或 Alchemy 隐式排序：`DB` → `open-seo-audit` → `open-seo` → `search-notifications-workflow-selfhost` → `weekly-report-workflow-selfhost`。前一阶段失败会阻断其后所有写入；慢 D1 迁移期间审计 Worker 不得开始上传，两个 Worker 不得重叠，新 Workflow 不得早于主 Worker 注册。现有 DO namespace、D1/KV/R2 绑定和继承密钥不得替换；任何阶段失败或远端漂移都必须停止，不能靠放宽计划状态白名单绕过。实际 Cloudflare Builds 的命令与执行顺序仍属未验项（403）；合并前须用具备 `Workers CI Read` 的凭据核对。
- **失败续跑与验收边界**：
  - **D1 `updating` 与只读预检**：仅允许精确 75 文件摘要或本地 state 已记录的 92 文件摘要。无论 D1 计划是 `update` 还是 `noop`，在后续任何资源写入前都先只读核对目标账号/D1 UUID、复制模式、`d1_migrations` 表结构与记录前缀、0075–0091 schema 探针和实际状态；本地记录 92 时若远端回退到 75/85、缺表、记录漂移、额外迁移行或读取失败，直接阻断且不自动迁移/覆盖。D1 HTTP 查询响应必须恰好包含一条语句结果、`success: true` 且 `results` 为数组；内层失败、空结果集封装、缺字段、非对象行等不可信响应一律失败关闭，不丢弃失败标志。一般查询允许合法的零行 `results: []`；但 0084 聚合查询必须恰好一行、仅含自有 `count` 字段且值为非负安全整数，禁止默认零或 `Number()`/字符串等宽松转换。写入后响应丢失时，凭已提交迁移行续跑而不重复执行。0084 还会检查四张表作者列（`project_context_sections.updated_by`、`project_competitors.updated_by`、`project_key_pages.updated_by`、`project_research_log.created_by`）：已登记但仍有 `'sam'` 值时拒绝并提示按升级前备份/Time Travel 恢复或经批准的前向修复；未登记时允许幂等续跑，`'user'`/`'Sam'`/`'legacy'` 等其他合法值保持不变。多语句迁移部分 DDL/DML 且无迁移行时拒绝重跑；迁移读取（已应用列表、下一序号、迁移表 schema）同样严格校验响应，异常时在写入迁移前失败且不猜测零行；不得手改 `d1_migrations` 或 Alchemy state。
  - **Worker `updating`**：重试前先从远端读回活动/最新版本并据此重新固定环境 pin；若上次上传已移动版本但响应丢失，只有远端活动/最新版本与 pin 一致、源绑定与继承配置匹配、Durable Object/迁移 tag 匹配且发布构建 tag 包含当前 source fingerprint、构建配置、运行时配置与产物哈希时才跳过重复上传。若远端活动版本已改变却缺少匹配的 release tag，拒绝再次上传或接管；不得通过改 pin 或清 tag 来“续跑”。在途 `updating` 记录还带有尝试构建的源码/配置指纹；若本次源码或构建配置已改变，计划阶段直接拒绝，不会先上传新的审计 Worker 再失败。上传后处于“最新版本已创建但活动版本仍是旧版”的中间态会被部署校验拒绝，须按远端实际状态完成/回退该版本后重新计划。
  - **新 Workflow `creating`**：只续跑本次受保护目标；本地 `creating` 必须无 attr，且 props 的名称/类/脚本/账号/D1/Access/release/脚本名与当前计划一致。已保存旧属性中的 `sourceFingerprint` 属于旧版 Worker 构建指纹，D1/Workflow 持久化属性已与它解耦，Plan 仅在归一化该遗留字段后比较；其他属性变化不得被忽略。远端已存在且类/脚本一致时只补记完成，不重复 PUT；远端不存在时创建一次；重复注册、类/脚本不符、实例 ID 不一致或已创建状态但远端缺失/漂移均在写入前拒绝。
  - **92→92 稳定态与升级后二次发布**：D1 迁移计划必须为 `noop`，不得重跑或新增迁移；真实修改 `src/` 或 `vite.config.ts` 等只改变 Worker 构建/产物指纹，两个 Worker 正确上传新构建，D1 与新 Workflow 保持零写；重复部署零写。若 D1 已完成而下游失败，修复源码/配置后的重试必须先确认远端 92 迁移与 0084 数据不变，再把新构建一致上传到两个 Worker，不混用旧构建，也不重复迁移/注册。两个新 Workflow 为 `noop` 且核对远端注册；任何迁移、Worker 或 Workflow 远端写入重复都停止。
- **本地验证与未验项**：隔离 SQLite 合成数据实跑 0075–0091，覆盖 0084 数据转换、重复执行、迁移中断后继续、升级前备份恢复并重跑；隔离 mock Cloudflare HTTP + 内存 state + 本地 SQLite 的真实 `Plan.make`+`Apply.apply` 回放（46 个合成场景）覆盖慢 D1 顺序、各阶段失败阻断、写入后响应丢失续跑、两 Workflow 部分成功、92→92 无重复写、升级后真实 `vite.config.ts`/`src` 二次发布、D1 完成后的下游失败前向修复、D1 noop 远端 75/85/缺表/历史漂移/额外行/读失败拒绝、0084 四列数据后置条件与合法值保留、重复 Workflow 与缺失旧 Worker guard 拒绝；并覆盖不可信 D1 HTTP 响应（空/多结果集、失败/缺失/空 results、缺/别名/空值/布尔/数组/非整数/越界 count、多行、非对象行、迁移内部读取异常）在四表、初次升级后验证、92→92 代码变更与迁移读取阶段均阻断后续写入且不盲重跑迁移。独立及组合场景覆盖：旧 guard 缺 `direct`、旧状态缺少/非法/重复 migration tag、主/审计 Worker 必需绑定/目标缺失、KV/OAUTH_KV/R2 错误/重复/互换/未解析目标、18/21 只提供一项及审计侧重现 secret、空串/纯空白/缺失配置、现网独有 secret 将丢失/继承扩大/传给审计 Worker 时，均在写入前阻断且 D1/Worker/Workflow/状态写入均为零；正常可选项省略、合法非空配置、严格 app-only 鉴权继承、丢响应重试、二次/三次发布与 92→92 零 Cloudflare/D1 重写均通过；检查后远端目标漂移会在上传前复核拒绝，不发出错误 Worker/Workflow PUT。另计划守卫（含目标错误/重复/互换/缺失/未解析）与 Worker 上传 wire replay 均有回归测试。未使用生产凭据、未访问真实云资源；未验证真实 Builds 命令/顺序、线上 D1/DO 数据、平台实际 DO migration 版本、Cloudflare 控制台回退和登录验收。
- **回退证据与前提**：本地备份恢复可回到 75 迁移基线且数据完整；线上仍须在合并前保存 D1 Time Travel bookmark 与 SQL 导出、R2/KV 清单、两个 Worker 版本与 Alchemy state、原环境文件。`AgentTurn` 是本次新增的 Durable Object 类，并伴随主 Worker migration tag 递增；Worker version 回退只能回退代码/配置，不能撤销 DO 类迁移，也不能恢复 D1、R2、KV 或 DO 内部数据。因此升级后回退存在**前向限制**：不要删除/重建 `AgentTurn` namespace、不要改回更早 DO 迁移 tag，也不要指望旧 Worker 版本能读取新类实例数据；优先按第 6A 节回退到兼容的已备份版本并做前向修复，确需回滚数据时按第 6B 节恢复 D1，并单独评估 DO 数据。升级前确认主 Worker 带有 `alchemy:migration-tag`（否则升级上传会被拒绝）、版本 UUID 与 `direct` 环境 pin 一致、`SELFHOST_RELEASE_WRITES_FROZEN=1`。该环境变量是操作员写入冻结开关，不是 Cloudflare 锁；发布窗口内必须自行停止并行 Builds/手动部署和其他写操作。

### 旧环境升级的迁移依据（旧机制 A 前提；未证实前不得执行）

- **原生迁移标签的权威读取路径（离线核对）**：项目锁定的 Wrangler v4.151.0 在普通 Worker 部署时请求 `GET /accounts/{account_id}/workers/services/{script_name}`，取 `result.default_environment.script.migration_tag`（Workers for Platforms 读取对应 dispatch script 的 `script.migration_tag`）。若存在已部署 tag，上传使用 `old_tag = 当前 tag`、`new_tag = 目标 tag`、`steps = 剩余迁移`；若该字段缺失，Wrangler 会退化为不带 `old_tag`、提交完整迁移列表。Cloudflare 旧版 DO 迁移文档只规定“首次部署省略 `old_tag`（或空串）”，后续迁移必须设置 `old_tag` 为当前已部署 tag；对新迁移里的 `new_sqlite_classes` 使用已存在的已部署类不受支持。**已有 SQLite 命名空间但缺少原生 `migration_tag` 时，文档没有给出受支持的旧机制升级方式；不能把字段缺失推断为首次部署。** 远端版本/活动部署字段缺少 `migration_tag` 也不等于平台没有迁移状态，若只读查询无法给出权威 tag，应停止并请 Cloudflare 支持确认，不得通过生产试写探测。
- **只新增 `AgentTurn` 的最小前提**：保留原 `SamChatAgent`/`AuditScratchpad` 及原命名空间与存储后端，不重建、不接管、不删除、不改类/存储；迁移步骤只允许新增 `AgentTurn`，绝不把已有类放进 `new_sqlite_classes` 或提交删除/重命名/转移步骤。上传前必须用只读方式核对活动/最新版本、现有 DO 类绑定与 namespace 身份、原生/Alchemy 迁移依据及 `bindings_inherit=strict`；无权威 tag 时 Plan 预检必须阻断（本 PR 已实现），等待 Cloudflare 提供可核验的 `old_tag` 或书面确认受支持的无旧标签迁移路径。
- **旧 guard 与现网密钥前提**：旧 Alchemy state 缺少 `direct` 的 Worker 守卫时不得直接重试（本 PR 在 Plan 阶段即阻断）；进入获准流程前需要经评审的最小状态兼容/迁移方案，不能覆盖旧状态或放宽守卫。现网已存在的 secret 绑定默认保留：若缺少原值且计划未声明该绑定，本 PR 会阻断；只有经 Will/密钥所有者单独批准，才可由最小代码改动让主 Worker 严格按名从 `latest` 继承该精确绑定（`bindings_inherit=strict`，只限主 Worker，绝不传给审计 Worker、不扩大继承权限），或由所有者提供原值写入获准的 app-only `secret_text`。无法安全保留时继续阻断，不删除/不轮换/不猜测。
- **未证实前**：不配置 GitHub Connector，不执行手动 API 上传或生产试写；合并 `main` 不发布本实例。最小改动/证据和待决事项由发布前评审记录。

## 日常从这里开始

| 要做的事             | 操作入口                                           |
| -------------------- | -------------------------------------------------- |
| 更新线上版本         | 先完成第 2 节的生产基线对齐，再按第 1–5 节预演     |
| 页面或代码出错       | 第 6A 节：回到本次发布前的 Worker 版本，再验收     |
| 怀疑数据损坏         | 第 6B 节：先保全现状，确认恢复点和数据损失后再恢复 |
| 登录、域名或配置出错 | 第 6C 节：比对本次私有备份，恢复具体配置           |
| 找上次发布证据及备份 | 附录 A；每次发布后更新私有记录索引                 |
| 换电脑或交接维护     | 第 8 节；仅拉取 Git 仓库不足以恢复这个实例         |

一次日常更新：

1. 更新源码，记录准备上线的提交，检查变更范围及 CI；保留已有未提交文件。
2. 核对账号、Alchemy 授权、原环境文件和线上资源；核对 Cloudflare Builds 的仓库、分支、命令与顺序（403 时先补齐只读权限）。
3. 建立本次私有备份并验证可恢复；涉及结构或资源迁移时先确认方案。
4. 核对生产与候选配置并完成对齐；检查准确提交的构建与 Alchemy 计划，按已核实的 Builds 流程或获准的受保护计划发布；未核实前不合并 main、不手动部署。
5. 核对版本、数据、登录后健康接口和主要页面，观察至少 15 分钟并检查原调度。
6. 保存私有记录，写清通过项、未验收项及回退点；有未完成项时保留“待验收”状态。

下次可直接委托：“按本 SOP 更新 openseo.willship.dev，先核对目标提交、备份和资源计划；涉及数据库结构、资源替换或权限策略变化时，把方案交给我确认。”这句话是后续任务的委托模板，本文件本身不授权执行线上变更。

## 1. 先确认源码与线上之间的关系

本机只维护一个 OpenSEO Git 工作目录：`~/Desktop/projects/open-seo-upstream-e2e`。不同任务用分支区分，默认不再另建 worktree 或第二份长期检出。需要隔离构建时，在临时目录展开不带凭据的源码快照，验收后按清单清理。

GitHub 的 main 是源码分支；Cloudflare Worker version 是线上运行版本，两者不自动等同。

**当前已核实（2026-12-24）**：本实例没有配置 Cloudflare Workers Builds Git/Connector，fork GitHub Actions 工作流也没有自托管 Worker 部署步骤；历史上通过 Cloudflare API 手动发布。因此合并 `main` 只合入源码，不会自动部署本实例。发布前仍需只读确认没有新增触发源（Builds/Connector/其他部署 workflow），不自行启用或修改连接；若发现新触发，先核对并只保留一条发布路径，避免重复手动上线：

1. **GitHub Actions**：检查 `.github/workflows/` 的触发事件、仓库限制和部署目标。本仓库现有 `deploy-production.yml` 只接受手动 `workflow_dispatch`，且仅允许它列出的上游仓库部署托管版，不负责本自托管实例。`ci.yml` 在 main push 后执行检查，不部署本实例。
2. **Cloudflare Workers Builds**：通过官方 Builds API 核对是否关联 Git、关联仓库、production branch、build/deploy commands、是否启用预览，以及变量与密钥来源。若已关联 production branch 为 main，推送或合并到 main 会触发构建并执行部署命令。API 读取失败不代表未关联；403 时需提供具备读取权限的凭据，或在允许使用浏览器时查控制台。

**合并与部署分开。** 当前无自动部署触发，合并前完成备份与验收，发布仍需另获手动 API/受保护入口批准。若未来核实存在自动触发，合并就是发布触发点；必须先完成备份并停止同时从本机手动部署，避免两个发布过程互相覆盖。

先完成上述只读核对。若未来确认 main 已连接 Builds/Connector，合并前完成备份与验收，且不要同时从本机手动部署；Cloudflare 面板出现 “Automatic deployment on upload” 只表示上传后自动激活版本，不能证明关联了 Git。当前已核实没有该连接，因此不能把合并当成已部署，也不要为了自动发布擅自配置 Connector。

参考：[Workers Builds 分支规则](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/)、[Builds API](https://developers.cloudflare.com/workers/ci-cd/builds/api-reference/)。

### 使用 CLI 读取构建触发器

Wrangler 当前没有直接查询 Workers Builds 配置的子命令，可以从 CLI 调用官方接口：

```text
GET /accounts/{account_id}/builds/workers/{worker_tag}/triggers
```

`worker_tag` 是 Workers API 返回的不可变 tag，不是 Worker 名称。该读取接口接受 `Workers CI Read` 或 `Workers CI Write`。现有默认部署 OAuth 登录可能只有 `Workers Scripts` 等权限，能发布 Worker也不代表能读取 Builds；重新申请同一组默认 scopes 不会增加缺少的权限。

项目使用的 Alchemy CLI 提供更完整的自定义 OAuth scopes，可在默认选中项之外加上 `access:write`（维护原 Access 应用及策略）、`workers_builds:read`（查询构建配置）和 `dns_records:read`（读取 DNS 备份）：

```sh
pnpm alchemy login deploy/alchemy/alchemy.run.ts \
  --env-file .env.selfhost --configure
```

选择 OAuth，Customize OAuth scopes 选择 Yes，保留默认选项并勾选上述所需项，再完成打开页面中的授权。随后以实际 API 查询和部署预演验证。该命令需指定本仓库的 stack 文件；省略时会查找不存在的根目录 `alchemy.run.ts`。重新登录时不要把之前补过的 Access 权限丢掉。

也可使用限定当前账号、具备 `Workers CI Read` 的用户 API Token；需要查询实际 DNS 记录时，额外限定目标 zone 的 `DNS Read`。不要为此创建全权限令牌。令牌从安全环境或私有文件读取，不放进命令行参数、聊天或 Git。官方权限依据：[列出 Worker 构建触发器](https://developers.cloudflare.com/api/resources/workers_builds/subresources/triggers/methods/list/)。

DNS 的公开解析可用 DNS-over-HTTPS 查询并保存，避免本机代理的 Fake-IP 被当成真实解析。公开 A/AAAA 结果不是控制台 DNS 记录的完整备份：它不包含 record ID、原始 CNAME 目标及代理设置。应与 Worker custom-domain 配置分开记录。

## 2. 发布准入检查

记录操作者、目标仓库/分支和准确 Git SHA，确认当前 Cloudflare 账号以及 Worker、D1、R2、KV 的实际 ID。不要把默认 Wrangler 配置中的 `DB` 当成已确认的生产数据库。

```sh
cd /Users/apple/Desktop/projects/open-seo-upstream-e2e
git status -sb
git remote get-url origin
git fetch origin
git rev-parse HEAD
git rev-parse origin/main
pnpm exec wrangler whoami
```

仓库应为 `https://github.com/zeos3154/open-seo.git`。目标是已合并 main 时，记录 `origin/main` 的完整 SHA；尚未合并时，另记录本次实际开发分支的 SHA，不沿用上次分支名。比较“上次实际部署 SHA”到“目标 SHA”的差异，不能只比较本地 main 与远端 main。

`wrangler whoami` 仅核对 Wrangler 的身份，不能证明 Alchemy 使用同一账号或具有全部权限。另核对 Alchemy 当前 profile/目标账号，并通过资源读取和第 4 节 `plan` 验证；授权不足时按第 1 节补齐，不每次重新登录。不输出 profile 的 token 或 resolved state 明文。

### 为本次发布准备私有环境文件

旧 `.env.selfhost` 保留作历史证据。不要用它发布，也不要用示例文件覆盖。按本次线上回读结果准备独立文件，权限设为 `600`，不提交到 Git。

| 必填项                                                                             | 值或核对方式                                                                                               |
| ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `SELFHOST_PASSWORD_CUTOVER`                                                        | `direct`。当前实例不再跑 `protected`、`SELFHOST_PHASE1_RETRY=1` 或其他迁移阶段。                           |
| `AUTH_MODE`、`DATABASE_PROVIDER`、`CUSTOM_DOMAIN`                                  | 分别是 `password`、`d1`、`openseo.willship.dev`。                                                          |
| `SELFHOST_EXPECTED_ACCOUNT_ID`、`SELFHOST_EXPECTED_D1_ID`                          | 线上 Cloudflare 账号 ID 和两个 Worker 正在使用的 D1 UUID。                                                 |
| `SELFHOST_INHERIT_SECRET_VERSION`                                                  | 主 Worker 的完整版本 UUID；这个版本必须同时是唯一承载 100% 流量的活动版本和最新上传版本。不要填 `latest`。 |
| `SELFHOST_EXPECTED_AUDIT_ACTIVE_VERSION`、`SELFHOST_EXPECTED_AUDIT_LATEST_VERSION` | 分别读取审计 Worker 的唯一 100% 活动版本 UUID 和最新上传版本 UUID。`direct` 要求两者相同，否则停止。       |
| `SELFHOST_EXPECTED_ACCESS_APP_ID`、`ACCESS_ALLOWED_EMAILS`                         | 原 Access 应用 ID 和原邮箱白名单。该应用只指向已停用的旧地址，保留它和策略供回退。                         |
| `SELFHOST_RELEASE_WRITES_FROZEN`                                                   | `1`，仅在确认独占发布窗口后设置，见第 4 节。                                                               |

保留原环境内其他必需设置。不要提供 `OPENSEO_OPERATOR_SECRET`、`BETTER_AUTH_SECRET` 或 `GOOGLE_CLIENT_SECRET`，也不要用 `TEAM_DOMAIN`、`POLICY_AUD` 绕过原 Access 检查。程序从现有主 Worker 严格继承后两项密钥，不生成替代值；临时管理入口、公开创建首个账号和备用地址保持关闭。

对照待发布差异：

- UI 或文案变更：通常可以仅回退 Worker 版本，不回退数据。
- 数据库迁移、数据写入逻辑：核对线上 `d1_migrations` 与待发布 `drizzle/sqlite/`。数据库结构变更需要单独确认兼容性、执行顺序及恢复点，不能只凭前端测试通过发布。
- Durable Object 类迁移、绑定替换/删除、资源重建：先另定迁移及恢复方案；旧版本可能无法直接回滚。
- Access、OAuth、域名或密钥变化：列明变化及恢复办法，不能把它们算作代码回滚的一部分。

确认没有未完成的审计、排名检查或其他后台任务。需要数据一致性时安排维护窗口、停止新任务和写入；按已验证的方式暂停调度，先记录原设置。D1、R2、KV 的分别导出不构成跨存储的原子快照。

## 3. 备份及恢复校验

每次新建一个私有发布目录，目录权限 `700`，包含数据或配置的文件权限 `600`。不要覆盖上一次可用备份，也不要把 SQL、对象数据、密钥或 Alchemy state 加入 Git。至少留存发布前备份和发布后观察记录；已含凭证的备份按凭证资料保管。

| 对象           | 必须留存                                                                                            | 怎么确认备份可用                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| D1             | 数据库 ID、当前 Time Travel bookmark、完整 SQL 导出、迁移清单、关键表计数                           | SQL 导入一个本地空 SQLite，`PRAGMA integrity_check` 为 `ok`，`PRAGMA foreign_key_check` 无结果，核对表数、业务表计数、迁移尾项 |
| R2             | 所有对象的完整分页清单、原始字节、key、大小、ETag、HTTP/custom metadata                             | 对象数及总大小一致；每个文件 SHA-256；再列一次目录确认备份期间未变化                                                           |
| KV 与 OAUTH_KV | namespace ID、完整分页 key 清单、原始值、metadata、绝对过期时间                                     | 按 key 保存校验和；空 namespace 也记录为零，不能遗漏 OAuth namespace                                                           |
| 两个 Worker    | 当前部署的全部 version/流量比例、版本详情、配置/绑定、可下载的部署代码、调度                        | 当前 100% 流量版本可在版本列表查到；不要误用列表中“最新上传但未部署”的版本                                                     |
| Alchemy        | `open-seo/selfhost` 全部资源 state、stack output、原始 `.env.selfhost`、依赖锁文件、源码 Git bundle | 能对应线上资源 ID；核对 state 与线上变量；在私有发布记录中标注恢复依赖                                                         |
| Access/OAuth   | 应用 ID/AUD、全部 destinations、关联策略及邮箱白名单、Managed OAuth/DCR/localhost 设置              | 发布前后逐项比较，而非只比应用名称                                                                                             |
| 域名           | Worker custom-domain 绑定、zone ID、相关 DNS 记录、Access 对该域名的覆盖                            | 正式域名仍指向同一 Worker，备用地址关闭；Access 只保留历史回退对象                                                             |

D1 常用命令如下。`D1_ID` 必须从线上 Worker 的实际绑定和本次发布记录取得；操作目录/账号也要核对。

```sh
OPENSEO_RELEASE_DIR="<本次私有发布目录>"
D1_ID="<线上实际 D1 UUID>"

pnpm exec wrangler d1 time-travel info "$D1_ID" --json \
  > "$OPENSEO_RELEASE_DIR/d1-bookmark-before.json"
pnpm exec wrangler d1 export "$D1_ID" --remote \
  --output "$OPENSEO_RELEASE_DIR/d1-before.sql"

pnpm exec wrangler deployments list --name open-seo-selfhost
pnpm exec wrangler deployments list --name open-seo-selfhost-audit
```

R2/KV 批量备份需使用已授权的 API/S3 工具，完整处理分页；单独执行一次 `r2 object get` 不算整个 bucket 的备份。逐个 R2 对象下载可以使用已核对 key 的命令：

```sh
pnpm exec wrangler r2 object get "open-seo-r2-selfhost/<完整 key>" \
  --remote --file "<本地备份文件>"
```

Cloudflare 不返回已有 secret 的明文。运行密钥需从 `.env.selfhost`、已授权的密钥保管处或 Alchemy 保存的 resolved state 保留；只有 secret 名称清单不能重建配置。不要为了备份轮换或创建新的密钥。

Durable Object 的内部数据没有被 D1 SQL 或 Worker version 备份覆盖。保留原 namespace ID 不等于已导出其中的数据。有会话等持久数据时，需要另行采用应用支持的导出/恢复方式；没有可验证方案时，不执行涉及这些数据或类生命周期的迁移。临时工作流进度也不是通用可恢复快照。

本地 SQL 校验只证明该导出可读取且结构、引用通过检查，不等于已完成线上整库恢复演练。R2/KV 文件校验也不能证明整套应用已恢复；完整演练应在隔离环境另行安排。

D1 Time Travel 自动启用；当前文档的保留期为 Free 7 天、Paid 30 天。书签不是永久备份，长期保留仍靠 SQL 导出。参考：[D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)。

## 4. 用准确版本重新构建并发布

### 发布前预演

在待发布的确切提交上安装锁定依赖，在不加载生产秘密的干净目录构建。本次源码合并只做本地验证和 Cloudflare 只读核对，不执行生产计划或部署。普通 Alchemy beta.61 `plan` 可能初始化状态存储或写入已发现资源；未经单独授权，不要在生产运行普通 `plan`、`deploy --dry-run` 或同义命令。

```sh
pnpm install --frozen-lockfile
pnpm ci:check
pnpm test:ci
pnpm build:report-widgets
pnpm exec vite build --mode selfhost
```

未来获准发布后，先确认没有待执行的 Git/Workers Builds 发布，且所有操作者停止上传、回滚和修改变量、密钥、Access、路由或调度。窗口持续到发布后回读完成。`SELFHOST_RELEASE_WRITES_FROZEN=1` 是操作员确认，不是 Cloudflare 锁；无法排除并行写入就停止。刷新第 2 节的版本 UUID 和资源 ID，用新的私有环境文件运行受保护的 `direct` 计划：

```sh
OPENSEO_RELEASE_ENV="<本次私有发布环境文件的绝对路径>"
pnpm alchemy plan deploy/alchemy/alchemy.run.ts \
  --env-file "$OPENSEO_RELEASE_ENV" --stage selfhost
```

- 日常计划只可更新已有主 Worker 或审计 Worker，也可以不变；D1、KV、R2、Workflow 等非 Worker 资源必须为 `noop`，不得改变 DO 生命周期。仅 v0.1.37 首次升级允许精确的 75→92 D1 迁移、创建 `search-notifications-workflow-selfhost`/`weekly-report-workflow-selfhost`，并在主 Worker 上传中只新增 `AgentTurn` DO 类与 `AGENT_TURN` 绑定。其余创建、替换、采用或销毁资源、D1 迁移、DO 变更、无关任务都停止；状态不全或出现其他动作就停止，不使用 `--force`、`--adopt` 或手工覆写状态来通过检查。即使 D1 计划为 `noop`，也会先只读核对远端 D1 目标、迁移记录/前缀、schema 与 0084 四表后置条件；远端回退、缺表、漂移或读取失败必须停止。Plan 阶段还会先阻断主 Worker migration-tag 缺失/异常/重复、旧 guard 缺 `direct`、两 Worker 必需绑定/目标缺失、KV/OAUTH_KV/R2 目标错误/重复/互换/未解析、可选 secret 缺失/空值/纯空白或现有 secret 将被删除/继承扩大/传给审计 Worker 的计划；这些预检不替代 Apply/上传时的实际复核。升级后的 92→92 再发布可因真实源码/构建配置变化更新两个 Worker，但不得重写迁移、重复上传 Worker 或重复注册 Workflow；失败续跑须满足上文 `updating`/`creating` 的受保护续跑条件，不能把“允许续跑”理解为放宽状态白名单。
- 原 Access 应用和策略只读校验，计划必须为 `noop`：核对应用 ID、目标地址和原白名单，正式域名不能重新进入 Access 保护范围。复核线上路由、调度和备用 URL；不能只看 Alchemy 计划，或临时跳过 Access 检查。
- 上传前再次读回两个 Worker 的版本、设置和绑定。主 Worker 的预期 UUID 必须仍是唯一活动版本及最新上传版本，且原 Better Auth 和 Google Client Secret 仍为 `secret_text`；D1/KV/OAUTH_KV/R2 的目标 ID/桶名必须在最终 PUT 载荷、活动版本和刚读回的设置中逐项一致，可选密钥只允许非空配置或合法省略，禁止空串覆盖；migration/DO 标签漂移同样阻断。版本 UUID 用于比对；旧上传接口只接受 `version_id: latest`，并须开启 `bindings_inherit=strict`。审计 Worker 分别核对活动和最新上传版本及其目标绑定/设置。不自动重传失败或结果不明的上传，先读回实际部署。若上一轮已上传新版本但响应丢失，先核对该版本是否就是唯一活动/最新版本及其 release tag（包含源码与配置哈希）；确认匹配后才用新 pin 续跑，不匹配就停下并按第 6A/6B 节处理。
- 写入冻结：`SELFHOST_RELEASE_WRITES_FROZEN=1` 只是操作员确认，不是平台锁。执行受保护发布前必须确认没有并行手动部署、已连通的 Builds、后台任务或他人写入；若上一阶段失败，后续阶段不会启动，先按失败阶段处理，不能直接重跑全流程。
- 部署会同步 Worker 变量和绑定。只在控制台设置的值也要列入比对。自托管默认使用账户原生限制；只有确认 Workers Paid 且确实要提高上限时才设置 `OPENSEO_WORKERS_PLAN=paid`。

### 历史：2026-11 的分阶段登录迁移（不可重跑）

第一阶段曾保留 Access，在原身份上设置密码并确认原工作区和 GSC。第二阶段先停用临时账号管理入口，再让原 Access 应用只指向已停用的旧地址，随后验收正式站密码登录和 API Key MCP。`protected` 与 `SELFHOST_PHASE1_RETRY=1` 只供历史追溯，不是当前生产的发布或故障回滚入口。

### 合并与部署

当前已核实没有自动部署触发（无 Cloudflare Builds Git/Connector，fork Actions 无自托管部署 workflow），因此**合并源码与生产部署是两个独立动作**。先只读确认没有新增触发源；确认 prerequisites、备份和线上版本后，再将已验收的开发分支按仓库规则合入 `main`；但合并本身不发布生产。源码合并与生产部署分别获批；即使源码已合并，发布前仍需重新核对线上版本并备份。核对待发布提交：

```sh
git switch main
git pull --ff-only origin main
git rev-parse HEAD
git status --short
```

如果工作区改动阻止切换、分支已分叉，或拉取后 SHA 超出了已验收范围，先解决或重新验收，不使用 `reset --hard`、强推或清理文件。部署会使用当前目录内容，包括未提交源码；只以已验收的确切源码构建。需要隔离构建时用临时源码快照，不再开长期工作目录。

以下命令仅用于经核对后仍需本机/API 手动执行的受保护预演/发布；若发现已接通任何自动触发，不要与自动部署并行执行，避免重复上线：确认本地构建产物对应已验收的提交、第 4 节的线上计划通过、另获发布批准，且独占窗口仍有效后，用同一份私有环境文件部署：

```sh
pnpm alchemy deploy deploy/alchemy/alchemy.run.ts \
  --env-file "$OPENSEO_RELEASE_ENV" --stage selfhost
```

不要跳过计划、凭据继承或状态检查。审阅实际应用的计划，保留私有发布日志，回读两个 Worker 的实际版本和非 Worker 资源。

本实例不使用 `pnpm deploy`、`deploy:prod`、`deploy:preview`、`everyapp install` 或上游 `Deploy production` 来发布，也不执行 `alchemy destroy`。不要用部署按钮重新创建一套资源。

## 5. 发布后验收与观察

记录 main SHA、部署时间、新旧两个 Worker version，以及资源计划/实际变化。

1. 主 Worker 最新部署的 100% 流量指向预期新版本；审计 Worker 如未变更，记录保持原版本。
2. 正式站直接显示 OpenSEO 登录页；匿名虽然能进登录页，但不能通过实际项目数据接口读项目或 GSC。公开注册保持关闭；临时管理和导入入口不可用；`workers.dev` 与版本预览仍关闭。
3. `/api/health` 的应用和数据库检查正常；用已有账号登录后可读原项目及 GSC，不重新授权。MCP 必须分别验证未带 Key／错误 Key 被拒绝，以及新客户端仅带有效 Key 就能连接并列出工具，不会触发 OAuth；不启动收费工具。
4. 应用界面保持上游英文（无简中切换入口），刷新及跨页正常；关键词、排名、审计等主要界面无异常。查看既有数据即可，不为发布验收启动收费的关键词查询或审计任务。
5. 发布前后比对 D1 UUID、R2 bucket、KV/DO namespace、workflow/service 目标、域名、Access AUD/策略/OAuth 设置。业务数据计数没有无法解释的减少。
6. 检查主/审计 Worker 日志或 Observability，关注新出现的 5xx、异常、数据库错误和资源绑定错误；至少观察 15 分钟，并在下一次原有调度之后补查后台任务。

任一核心入口不可用、数据不可读、匿名可读项目或关键设置丢失，按下面对应路径处理，不反复盲目重建。

## 6. 故障回滚

### A. 页面、语言或普通代码问题：只回退代码

先停止后续部署/合并，确认没有并行自动构建会把坏版本再次覆盖回来。优先回退到已核对且没有临时管理员凭据的版本。若目标版本依赖外层门禁或包含临时管理员凭据，必须先恢复 Access 并验证拦截，再切回该版本。回退目标必须从本次备份确认：

```sh
APP_GOOD_VERSION="<本次发布前主 Worker 的完整 version UUID>"
pnpm exec wrangler rollback "$APP_GOOD_VERSION" \
  --name open-seo-selfhost --message "Rollback: <故障简述>"
```

如果审计 Worker 也发生了更新，使用其独立的旧版本记录，按预先确认的接口兼容顺序恢复。仅主 Worker 更新时无需回退审计 Worker。

回滚后再查当前部署流量、登录、健康接口、数据和日志。**不要因为界面故障恢复 D1 或覆盖 R2。** Worker version 记录代码、静态资源、绑定及兼容配置；它不恢复 D1、R2、KV 或 Durable Object 的数据，也不恢复 Access/DNS 的账户级设置。

保留故障版本和日志，修复后正常提交，再做一次完整发布。回滚成功后若 Alchemy state 仍记录坏版本，下一次 `plan` 必须核对这个漂移；不要直接把整份旧 state 强行写回，也不要马上重跑原来的坏提交。

Cloudflare 仅允许回退最近 100 个已发布版本。DO 类生命周期迁移、删除依赖资源等可能阻止回滚；若 API 拒绝，不要使用 force/destroy 重建，应采用兼容的前向修复。参考：[Workers 回滚与限制](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)。

**历史回退证据与临时操作员权限（2026-12-24 补充）**：据 Will 提供的历史记录，提交 `07860bb6` 曾通过 API 手动部署，随后 `a5e2796b` 通过 Wrangler 删除了临时操作员 Secret `OPENSEO_OPERATOR_SECRET`。因此绝不能未经核实就把包含临时操作员凭据的旧版本（尤其早于删除该 Secret 的版本，例如 `07860bb6` 对应的部署）当作回退目标；Git commit 不能直接证明对应 Cloudflare Worker version UUID 及绑定集。缺旧 Worker 版本 UUID/绑定清单证据时，应如实记录“无可验证的安全回退版本”，保持现状并采用前向修复，而不是猜测或重新开启临时操作员权限。回退前必须以只读方式核对目标版本的活动/最新部署、绑定列表不含 `OPENSEO_OPERATOR_SECRET`、继承的 auth secret 与预期一致、`alchemy:migration-tag`/migration tag 兼容；任何一项缺失或不符合，停止并把该版本标为不可用。

**v0.1.37 新增 `AgentTurn` 后的回退边界**：本次主 Worker 发布会同时登记 `AgentTurn` Durable Object 类并递增 migration tag。需要区分三类证据：`alchemy:migration-tag` 是 Alchemy 写在 Worker tags 的自定义标签；Durable Object 类绑定来自 Worker 版本/绑定元数据；平台实际最后迁移版本属于 Cloudflare 侧迁移状态，历史资料/自定义标签不足以推算，不能在测试或部署中伪造，也不能通过生产试写探测。Worker 版本回退仅切换脚本、静态资源绑定和兼容配置，不会撤销已发生的 DO 类迁移、不会删除已创建的 `AgentTurn` namespace/实例数据，也不会回滚 D1 迁移、R2/KV 对象。回退到 v0.1.32 旧版本前必须确认旧代码不依赖新类/新表；若 API 因 DO 迁移或绑定保护拒绝回滚，停止并采用与当前类生命周期兼容的前向修复，禁止 `force`、`destroy`、重建 namespace 或手改 state/tag 绕过。调度和写入必须先停止（包括原 cron/Workflow 在途任务），回退成功后重新核对活动/最新版本、迁移 tag、D1 schema 和两个 Workflow 注册状态；不要把旧 state 整份强写回去。

### B. 数据确实损坏：先保全当前状态，再决定恢复点

这是独立于代码回滚的操作，需要负责人确认恢复时间及可能损失的发布后写入。

1. 记录故障现象和受影响表/对象；停止写入和后台调度，保留其原配置。
2. 再导出当前 D1、取得当前 bookmark，备份当前相关 R2/KV，避免恢复后失去调查或撤回机会。
3. 确认应用代码与目标数据库 schema 兼容，并选择发布前 bookmark；需要时先验证 SQL 导出能恢复到一个隔离环境。
4. 经确认后执行原库 Time Travel：

```sh
pnpm exec wrangler d1 time-travel restore "$D1_ID" \
  --bookmark "<已确认的发布前 bookmark>"
```

该命令会覆盖整库并中断在途查询；恢复点之后的写入可能丢失。保存它返回的“恢复之前 bookmark”，必要时可撤回这次恢复。不要在现有有数据的库上直接执行全量 SQL 导入当作替代。

5. 检查完整性、迁移表、关键业务行及跨表引用。R2 若需恢复，按备份 manifest 恢复必要对象和 metadata；新对象先保留，不做整桶删除。数据库里的对象引用必须能对应实际文件。
6. KV 按必要 key 恢复，保留 metadata 与原绝对过期时间，已过期项不复活。OAUTH_KV 涉及会话/令牌，不能为普通故障整体覆盖，必要时采用重新授权。
7. 两个 Worker、数据库与存储兼容性确认后恢复调度，重新走发布后验收，记录不可恢复项及实际数据影响。

**D1 与 DO 的恢复边界（v0.1.37 必读）**：D1 Time Travel/bookmark 和 SQL 导出只覆盖 D1，不覆盖 R2、KV、Workflow 运行状态或 `AgentTurn`/`SamChatAgent`/`AuditScratchpad` 等 Durable Object 内部数据；恢复 D1 到升级前备份不会撤销已登记的 `AgentTurn` 类、Worker 版本或 Alchemy state。若 0075–0091 的迁移在本地探针显示“schema 已部分出现但 `d1_migrations` 无对应行”，或 0084 已登记但四张表仍残留 `'sam'` 作者值，不要手工补/删迁移行、不要直接重跑迁移或改写 state：停止写入并核对升级前备份/Time Travel bookmark，恢复后用隔离环境验证，或由负责人批准在兼容 schema 上执行经核验的前向数据修复（只修正目标旧值并保留其他合法值）。D1 恢复后要单独核对两个 Worker 的活动版本是否仍运行依赖新表的代码；先保持任务/调度停止并按第 6A 节同步 Worker 版本，再验收登录和数据。DO 持久数据没有可验证的通用导出/恢复办法时，按第 3 节要求先另定方案，不能把 D1 备份当成整套应用数据恢复。

### C. Access、OAuth、域名或配置丢失

按本次已核对的回退载荷恢复受影响的配置。恢复外层门禁时，只把现有 Access 应用的保护目标改回正式域名，保留应用 ID/AUD、邮箱白名单、策略顺序和 Managed OAuth；不重开旧网址。先回读应用和策略，再测试匿名访问确实被挡。

密钥从原安全来源恢复，不在命令行参数、公开日志或文档中填写明文。若涉及泄漏，改走密钥轮换流程，而不是恢复已经泄漏的值。域名只恢复本实例受影响的绑定/记录，不覆盖整个 zone。

## 7. 发布记录及收尾

私有发布目录至少包含：

- 准确 Git SHA、main 合并结果、自动构建是否接通的证据、构建及部署日志。
- 发布前后 Worker deployment/version/资源 ID；D1 bookmark、SQL、恢复校验和；R2/KV manifest 与对象校验和。
- 原环境配置、Alchemy state、Access/OAuth/域名配置；不能备份的项目及原因。
- 验收结果、观察期状态；如回滚，记录触发原因、使用的版本/书签和恢复后的验证。

检查文件权限和 SHA-256 清单，确认备份未入 Git。源码的未提交改动保持原样；不清理或删除与本轮无关的材料。只有全部必要验收完成，才把本次发布记录标为成功。线上登录后检查未做时，明确写“部署完成，线上登录验收待完成”，不要把 Access 的 401 当作应用健康证明。

## 8. 长期维护与交接

| 何时                       | 维护动作                                                                                                                                        |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 每次更新前                 | 按第 1–4 节核对源码、权限、原配置、备份与资源计划；记录实际目标 SHA                                                                             |
| 每次更新后                 | 按第 5、7 节验收并保存记录，更新私有“最近一次发布”索引；不要把固定旧版本当作永久回退点                                                          |
| 修改环境、密钥或绑定前     | 记录变更及恢复办法，备份当前配置；确保下次部署的配置来源同步，避免被 Alchemy 覆盖                                                               |
| 换电脑、交接或重做授权时   | 取得仓库与锁文件、原 `.env.selfhost`、备份解密资料、Alchemy profile/账号和 Cloudflare state store 访问权；先只读核对原 stack/stage/资源，再预演 |
| 定期检查（频率待用户确定） | 检查备份存放位置、权限、校验和与保留期限；在隔离环境验证恢复，查看线上错误和调度是否正常                                                        |

Alchemy 使用 Cloudflare state store，Git 和本地 `.alchemy/` 都不是全部状态。state store 不可访问、原资源与 state 对不上时，先调查恢复路径，不重新 bootstrap、adopt、destroy 或创建替代资源。

以下事项仍需用户参与或另行确认：

- 下次发布先核对当前线上版本、回退用的 Access 应用和 D1，再核对 `direct` 计划。本次源码合并没有补写线上状态；不能把合并当成生产计划或部署已通过。若 Codex 新会话遇到 401，先查本次启动是否注入 API Key；不登录 OAuth，不把 Key 贴到聊天或仓库。
- 数据库结构或 DO 生命周期迁移、资源替换/删除、Access/OAuth/域名策略变化，以及改接自动构建：先确认具体影响与恢复方案。
- 数据恢复：确认恢复时间、停写窗口和可接受的发布后写入损失。
- 长期备份：确定私有加密副本的存放位置、保留周期和隔离恢复演练时间。上次本机备份已有校验，尚无已验证的异地副本或完整恢复演练证据；普通故障不以生产恢复代替演练。

## 附录 A：已有发布记录的定位

当前验收记录是 **2026-11-28（Asia/Taipei）**：v0.1.32 已上线，主与审计 Worker 各自承载 100% 流量；原 D1 保留 75 项迁移、5 个项目和 2 条 Google 授权记录。用户实测邮箱密码登录、GSC 读取，及 Codex `openseo` 用 API Key 直连并加载 85 个工具。本机默认 CLI 当前只可核实同名连接指向正式站，无法从它的全局配置证明新进程如何取得 Key，不等同于刚才的实测失败。实际版本、备份及回退载荷仍以本机私有发布记录为准，不提交到 Git。

以下 **2026-11-01 06:43（Asia/Taipei）** 的记录只作历史参考，不能作为当前回退目标。

私有记录目录（仅本机路径，备份内容不入 Git）：

```text
/Users/apple/.codex/visualizations/2026/10/31/01a18f66-55f1-7110-816f-614f2ce099a0/selfhost-release/manual-20261101T063828/
```

先读 `README.md` 与 `release-result.json`；数据与配置位于 `backup/`，校验清单为 `backup/SHA256SUMS.json`。`rollback-app.sh` 只针对这次发布前的旧版本，未在生产执行回滚演练，后续发布不可直接复用。

该记录确认：Git 构建触发器为 0；主 Worker 发布后为 `d5d801c0-4eec-49d5-8aa7-6f6a1c98f47b`，此前为 `1ae5c007-b104-410a-a622-ae07a601bce0`；审计 Worker 保持 `d576b20d-8aa2-42f5-8761-90521da17195`。发布前后 54 张表、9 个 R2 对象和 15 项密钥哈希一致，15 分钟观察通过。线上登录后 UI 与健康接口验收仍待完成。

## 附录 B：维护时核对的源码入口

- `package.json` 的 `deploy:selfhost`：预检查、构建、类型检查、Alchemy 发布的实际顺序。
- `scripts/selfhost-deploy-preflight.mjs`：本机发布前的部分环境和授权检查。
- `deploy/alchemy/alchemy.run.ts`：`open-seo` stack、`selfhost` stage 的资源、D1 迁移、变量、密钥、绑定与调度。
- `deploy/alchemy/alchemy.access.ts`、`deploy/alchemy/alchemy.domains.ts`：Access 与自有域名逻辑。
- `wrangler.jsonc`：Alchemy 读取的兼容配置、调度、DO/workflow 声明；其默认资源配置不直接作为本实例发布目标。
- `.github/workflows/ci.yml`、`.github/workflows/deploy-production.yml`：CI 与上游托管版部署的边界。
- `scripts/selfhost-guard.test.ts`、`scripts/selfhost-plan-make.test.ts`、`scripts/selfhost-migration-simulation.test.ts`、`scripts/selfhost-retry-wire.mjs`、`scripts/selfhost-executor-simulation.mjs`（由同名 Vitest 包装执行）：本地合成数据迁移模拟、计划构造/守卫、Worker 上传 wire replay，以及隔离 mock Cloudflare/内存 state/SQLite 的真实 `Plan.make`+`Apply.apply` 顺序与失败续跑回放。

部署脚本、权限或资源声明变动时，同步核对本 SOP。不要为手动发布重新加入 Git 自动构建的临时适配。
