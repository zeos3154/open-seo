# Maintainer documentation

Shared, versioned documentation for people maintaining OpenSEO. Put engineering decisions, development workflows, and useful maintenance notes here.

User-facing documentation belongs in the rest of `docs/` or `web/content/docs/`. This directory is not published to the documentation site, but its contents are tracked in the repository and must not contain secrets.

`review-guidelines.md` is the shared context for code reviewers, human and agent: hard invariants plus the false-positive controls that keep reviewers from flagging intentional behavior.

Create documents when they will help future maintenance or when explicitly requested. Keep task status, PR review notes, and validation results in the PR description. Log repository friction in `.agents/PAPERCUTS.md`.

## openseo.willship.dev 日常维护

从 [自托管发布与故障回滚 SOP](./selfhost-release-runbook.zh-CN.md) 的“日常从这里开始”进入：更新源码、备份校验、手动发布、验收及故障处理都在同一份文档中。合并 main 会触发自动部署；Cloudflare Builds 的实际命令与顺序此前查询 403，须先核实，不能臆测或另行手动部署。v0.1.37 升级差异、守卫与本地模拟边界见该文档的“v0.1.37 升级核对”一节；私有发布记录及长期交接要求见附录 A 和第 8 节。
