---
title: Egress & Enforcement
description: How the Collector forwards normalized events to the Generator and enforces Decision Module verdicts across agent Hooks, AgentGateway extAuthz, and Fail-Closed policies.
---

## Overview

Under WithHuman's PDP / PEP separation, **the Decision Module owns every allow/block verdict**. The Collector's Egress stage forwards normalized events to the **Generator**, receives finalized verdicts (<span class="verdict allow">ALLOW</span>, <span class="verdict review">REVIEW</span>, or <span class="verdict deny">DENY</span>) from the Decision Module, and **mediates final enforcement to the agent Hook or AgentGateway** according to the active execution mode and failure policy.

- **Input**: Decision Module verdicts returned via the Generator; MCP authorization checks from AgentGateway
- **Output**: Agent Hook responses, verdict cache entries, and AgentGateway allow/deny decisions

## Execution Modes

The Collector controls how verdicts affect agent execution based on `WITHHUMAN_MODE`:

| Mode | Evaluation Strategy | Agent Enforcement Behavior |
|---|---|---|
| `record` | Asynchronous background logging | Never blocks; all tool calls pass through |
| `shadow` | Synchronous evaluation; written only to graph and cache | Never blocks; passes calls through for observation |
| `enforce` | Synchronous evaluation; enforced immediately | Translates <span class="verdict deny">DENY</span> and <span class="verdict review">REVIEW</span> into blocks or user confirmation prompts |

## Verdict Translation & Caching

### Hook Response Translation (`enforce` Mode)

- <span class="verdict allow">ALLOW</span>: Permits the tool invocation to proceed untouched.
- <span class="verdict deny">DENY</span>: Blocks execution and returns only a minimal reason string under the Minimal Disclosure Principle (internal rules and trace details are never leaked to the agent).
- <span class="verdict review">REVIEW</span>: Displays an interactive confirmation prompt on agents that support approval UIs (Claude Code and OpenClaw) when confirmation is enabled; otherwise enforces as a block.

### Verdict Cache

Upon receiving a valid verdict, the Collector caches the **verdict, tool name, and SHA-256 hash of the normalized arguments** keyed by the call identifier. Raw tool arguments are never stored in the cache to avoid secret exposure. This cache entry is reused when AgentGateway authorizes MCP calls.

## MCP Enforcement Path (Hook vs. AgentGateway)

Where MCP tool verdicts are enforced depends on your deployment topology and agent configuration:

| Enforcement Point | Deployment Target | Behavior |
|---|---|---|
| **<span class="hook">PreToolUse</span> Hook** *(default)* | Most agents and Hook-enforced setups | Delivers block or confirmation outcomes immediately in the Hook response |
| **AgentGateway (`extAuthz`)** | Enterprise setups placing MCP servers behind AgentGateway | The Hook stage caches the verdict and allows the call to proceed; when the actual MCP request reaches AgentGateway, `extAuthz` verifies it against the cached verdict |

During AgentGateway authorization, the Collector looks up the verdict cache by call identifier and verifies that **both the tool name and the argument hash match the cached entry exactly**. Any cache miss or mismatch fails closed immediately. Cache entries are not deleted on read — instead they expire via a short TTL — so legitimate client retries succeed without false denials.

## Failure Handling (Fail-Closed)

If a timeout or internal error prevents the Collector from obtaining a verdict from the Decision Module, it applies `WITHHUMAN_ON_FAILURE`:

- **Fail-Closed (`closed`, default)**: Calls without a verdict receive <span class="verdict deny">DENY</span> by default. On agents with interactive confirmation UIs, calls graded `2` or higher may optionally fall back to prompting the user directly.
- **Fail-Open (`open`)**: Calls without a verdict are permitted to proceed. However, if a <span class="verdict deny">DENY</span> verdict was already received and only the subsequent cache write failed, the block is still preserved.

## Key Configuration

| Environment Variable | Default | Description |
|---|---|---|
| `WITHHUMAN_MODE` | `enforce` *(Docker Compose default: `shadow`)* | Execution mode (`record` / `shadow` / `enforce`) |
| `WITHHUMAN_ON_FAILURE` | `closed` | Behavior when verdict evaluation fails (`closed` / `open`) |
| `WITHHUMAN_ASK` | `deny` | Hook delivery behavior for <span class="verdict review">REVIEW</span> verdicts (`deny` / `ask`) |
| `WITHHUMAN_MCP_ENFORCE` | `extAuthz` *(Docker Compose default: `hook`)* | Set to `hook` to enforce MCP calls directly at the Hook stage |

See [Configuration](/docs/references/configuration/) for timeout budgets, cache TTLs, and additional parameters.

## Related Documentation

- [Collector Overview](/docs/engine/collector/overview/)
- [Quickstart & Deployment](/docs/getting-started/quickstart/)
- [Redis State](/docs/engine/storage/redis/)
- [Grading & Safeguard Rules](/docs/engine/decision/grading-and-rules/)
