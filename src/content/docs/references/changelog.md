---
title: Changelog
description: Major release history and architectural milestones for the WithHuman engine and documentation.
---

## Major Changes

| Date | Base Commit | Area | Summary |
|---|---|---|---|
| 2026-11-30 | `e9e04ea` | [Supported Agents](/docs/getting-started/supported-agents/), [Quickstart](/docs/getting-started/quickstart/) | Expanded support to 7 AI coding agents (Claude Code, Codex, Cursor, Hermes, OpenClaw, Copilot, Antigravity) and introduced dual Enterprise and Personal (`withhuman-local`) profiles |
| 2026-11 | `e9e04ea` | [Security Operations](/docs/operations/inventory-and-keys/) | Added endpoint inventory, user API key issuance/revocation, emergency Device Stop (kill switch), triage (session marking and Untrusted Sources), verdict evidence JSON (`withhuman.evidence/v1`), and Wazuh EDR synchronization |
| 2026-11 | `e9e04ea` | [Decision Module](/docs/engine/decision/overview/) | Introduced KISA Table 2-5 Call Risk Tiers (0–3-2), fast first-pass evaluation (`Q1`–`Q5`) with second-pass causal path verification, the free compatible JevStyle provider, and Circuit Breaker Degraded Mode |
| 2026-11 | `e9e04ea` | [PostgreSQL Schema](/docs/engine/storage/postgresql/), [Redis State](/docs/engine/storage/redis/) | Migrated from Neo4j to a unified PostgreSQL 16 data store plus Redis 7.4 shared state, adding the read-only `withhuman_viewer` role and real-time plus retroactive secret redaction (`backtrack-secrets`) |
| 2026-10-18 | `16dca83` | Initial Prototype | Built the Hook-based execution graph (<span class="node">Segment</span> and <span class="node">Paragraph</span>) and initial sequence-based first-pass verdict prototype |

## Repositories

- Engine Source Code: [BobWithHuman/withhuman-core](https://github.com/BobWithHuman/withhuman-core)
- Documentation Repository: [BobWithHuman/docs](https://github.com/BobWithHuman/docs)
