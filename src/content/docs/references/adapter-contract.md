---
title: Adapter Contract
description: Specifies the three integration boundaries (contract, Collector adapter, and client Bridge) required to onboard a new AI coding agent onto WithHuman.
---

## Core Principle

WithHuman's internal event schema and decision rules are anchored to the **Claude Code Hook contract**. Adding support for a new agent never requires changes to the core engine (Generator or Decision Module): implementing the **three boundaries below to translate events into the Claude Code format** unlocks the entire decision pipeline automatically.

## The Three Integration Boundaries

| Component | Path | Responsibility |
|---|---|---|
| **1. Hook Input Contract** | `crates/contracts/src/<agent>.rs` | Define typed Hook JSON schemas captured from the real agent client and add per-event fixture tests under `crates/contracts/tests/fixtures/<agent>/` |
| **2. Collector Adapter** | `services/collector/src/<agent>.rs` | Implement the `impl Agent` trait mapping each Hook to its corresponding Claude Code request and register it in `agent::REGISTRY` to expose `/v1/hooks/<agent>/{event}` |
| **3. Client Bridge & Installer** | `deploy/client/<agent>/` · `configure.py` | Add a `Bridge` subclass to collect client-local context (session transcripts, working directories, target executables) and an `AgentSetup` installer entry |

## Tool Name Normalization Rules

Call Risk Tiers and Safeguard Protection rules in the Decision Module operate on canonical Claude Code tool names. Adapters must map each native agent tool to its **functional Claude Code equivalent**:

| Agent Action | Canonical Mapping Target |
|---|---|
| Shell command execution | `Bash` or `PowerShell` |
| File reading & searching | `Read`, `Grep`, `Glob` |
| Single- or multi-file editing | `Write`, `Edit`, `MultiEdit` |
| Web search & fetching | `WebSearch`, `WebFetch` |
| MCP tool invocation | `mcp__<server>__<tool>` |

Unmapped tools not yet observed in live sessions preserve their original name while receiving an `<agent>_untranslated` marker; operators can assign their categories explicitly via the `WITHHUMAN_TOOL_CATEGORIES` CSV.

## Required Hook Capabilities by Protection Level

| Protection Level | Required Agent Hook Support |
|---|---|
| **Observation Only (`record` · `shadow`)** | Tool call inputs (<span class="hook">PreToolUse</span>) and execution outputs (<span class="hook">PostToolUse</span> or transcript reader) |
| **Real-Time Blocking (`enforce`)** | All of the above, plus turn-start prompt and `[의도]` intent-line injection/capture, and a synchronous response path capable of blocking tool execution |

## Related Documentation

- [Supported Agents](/docs/getting-started/supported-agents/)
- [Ingress & Agent Adapters](/docs/engine/collector/ingress-and-adapters/)
- [Architecture at a Glance](/docs/getting-started/architecture/)
