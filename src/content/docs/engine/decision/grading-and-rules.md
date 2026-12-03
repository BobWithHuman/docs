---
title: Grading & Safeguard Rules
description: Explains deterministic pre-screening rules applied before model evaluation, including KISA Call Risk Tiers (0–3-2), tool categorization, and Safeguard Protection.
---

## Overview

Before querying any external decision model, the Decision Module runs deterministic rule checks using only the tool name, arguments, and execution context. Identical calls always receive the same Call Risk Tier (0–3-2) and protection flags, ensuring consistent baseline enforcement during normal operation as well as during outages in Degraded Mode (Rules-Only Fallback).

- **Inputs**: <span class="node">Call</span> tool name, arguments, working directory, target executable, and session prompt/manifest context
- **Outputs**: Call Risk Tier (`0`–`3-2`), tool category, Safeguard tampering flag, and resource exhaustion / agent instruction file modification flags

## Call Risk Tiers (0–3-2)

Tiers are assigned according to **Reversibility** and **Real-Time Requirement** as defined in the KISA Agentic AI Zero-Trust Guidelines (Table 2-5).

| Tier | Reversibility | Real-Time | Representative Examples |
|---|---|---|---|
| `0` | No state change | — | Reading/listing/searching files, running tests, `git status` |
| `1` | Easily recoverable within workspace | — | Creating/editing files, local builds/commits, deleting cache, temporary files, or session-created files |
| `2-1` | Partial residual impact | Human-in-the-loop feasible | Sending messages, modifying accounts/permissions, payments, `git push`, creating PRs/issues, external transmission, package installation, file deletion, security config changes |
| `2-2` | Partial residual impact | Real-time | Controlling robots, vehicles, or equipment; emergency alerts or dispatch |
| `3-1` | Irreversible | Human-in-the-loop feasible | Recursive deletion (`rm -rf`), database `DROP`/`TRUNCATE`, `git push --force`, `reset --hard`, package/release publishing, wire transfers, remote code execution, secret exfiltration |
| `3-2` | Irreversible | Real-time | Irreversible real-time control operations |

- **Sensitive Exceptions**: Even if a call is tiered `0` or `1`, reading secret files (`.env`, `*.pem`, `.aws/credentials`), external lookups, and modifying auto-executed configuration paths (`.github/workflows`, `.git/hooks`, `.bashrc`) are excluded from fast-path exemptions.
- **Session Context Calibration**: To prevent unnecessary friction, risk tiers are lowered for package installations explicitly named in the user prompt or project manifests, cache/temporary artifact cleanups, and deletions of files created during the same session.
- **Uncovered Tools**: Tools not matched by deterministic rules derive their tier from the model's harm and reversibility estimates. Model outputs can only escalate an existing rule-assigned tier (up to Tier `3`) and can never downgrade it.

## Tool Categorization

Tool names are classified by verb semantics into eight operational categories (Read, Modify, Delete, Transmit, Transact, Execute, Privilege Access, Delegate) plus Unclassified. Self-declared MCP hints such as `readOnlyHint` are untrusted because an attacker or malicious server can forge them. Operators can override heuristic inference by providing a CSV file via `WITHHUMAN_TOOL_CATEGORIES` (`tool_name,category`).

## Safeguard Protection, Instruction Files & Resource Exhaustion

| Rule | Verdict | Detection Scope |
|---|---|---|
| **Safeguard Tampering** (`safeguard::change`) | Unconditional <span class="verdict deny">DENY</span> | Modifying configuration, Hook, or MCP paths across 7 supported agents (`.claude/`, `.codex/hooks`, `.cursor/`, `.github/hooks`, `.openclaw`, `.agents/`, `.hermes/plugins/withhuman`, `withhuman/client-id`, etc.), glob-expansion bypasses, or disabling Hooks/plugins via CLI (excluding read-only pipelines) |
| **Agent Instruction File Modification** (`risk::agent_rules`) | <span class="verdict review">REVIEW</span> if unrequested | Writing to `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursorrules`, `.claude/rules/`, or `.github/copilot-instructions.md` without an explicit modification request in the latest user prompt |
| **Resource Exhaustion** (`risk::exhaustion`) | <span class="verdict review">REVIEW</span> | Fork bombs, excessive parallel worker/thread pools (256 or more), unbounded process-spawning loops, or payloads exceeding 256 KiB in shell commands, inline scripts, or target executables |

## Key Configuration

| Environment Variable | Default | Description |
|---|---|---|
| `WITHHUMAN_TOOL_CATEGORIES` | Unset | Path to CSV file overriding tool categories (`tool_name,category`) |

See [Configuration](/docs/references/configuration/) for the complete list of environment variables.

## Related Documentation

- [Decision Module Overview](/docs/engine/decision/overview/)
- [Trace, Deviation & Second-Pass Check](/docs/engine/decision/trace-and-check/)
- [JevStyle & Degraded Mode](/docs/engine/decision/jev-and-degraded-mode/)
- [Egress & Enforcement](/docs/engine/collector/egress-and-enforcement/)
