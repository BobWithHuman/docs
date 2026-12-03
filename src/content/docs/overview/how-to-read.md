---
title: How to Read
description: Documentation structure, recommended reading paths, visual notation, verdict semantics, and canonical terminology.
---

## Documentation Structure

| Section | Primary Audience | Coverage |
|---|---|---|
| Overview | All readers | Problem statement, goals and non-goals, current implementation status, and reading conventions |
| Getting Started | New developers & evaluators | System architecture, end-to-end attack walkthrough, quickstart and deployment, and setup for 7 supported agents |
| Security Operations | Security teams & operators | Device inventory and user keys, Emergency Device Stop (Kill Switch), triage and evidence inspection, Wazuh EDR, and Viewer operations |
| Engine | Engine contributors & architects | Core engineering principles and internals of the Collector, Generator, Decision Module, and Storage (PostgreSQL & Redis) |
| Reference | On-demand lookup | Environment variables, API reference, Glossary, adapter contract, evaluations, research background, and changelog |

### Recommended Reading Paths

- **First-time readers**: [Motivation](/docs/overview/motivation/) → [Architecture at a Glance](/docs/getting-started/architecture/) → [Walkthrough](/docs/getting-started/walkthrough/) → [Quickstart & Deployment](/docs/getting-started/quickstart/)
- **Security teams & operators**: [Goals](/docs/overview/goals/) → [Architecture at a Glance](/docs/getting-started/architecture/) → [Device Inventory & Keys](/docs/operations/inventory-and-keys/) → [Triage & Evidence](/docs/operations/triage-and-evidence/)
- **Engine developers**: [Architecture at a Glance](/docs/getting-started/architecture/) → [Engine Overview](/docs/engine/overview/) → individual module deep dives

## Visual Conventions

These docs use consistent styling to distinguish code identifiers, Hook names, execution graph entities, and verdict values. Service and product names (Collector, Generator, Decision Module, PostgreSQL, Redis, AgentGateway, Viewer, Jev, JevStyle) appear in plain text without code styling.

| Category | Examples | Meaning |
|---|---|---|
| Code, variables & settings | `WITHHUMAN_MODE`, `intent::mismatch`, `/v1/hooks/*` | Environment variables, config values, API paths, rule keys, and tool names |
| Hook names | <span class="hook">PreToolUse</span>, <span class="hook">PostToolUse</span>, <span class="hook">UserPromptSubmit</span> | Hook events sent from an agent to the engine |
| Graph nodes & edges | <span class="node">SubGraph</span>, <span class="node">Request</span>, <span class="node">Intent</span>, <span class="node">Call</span>, <span class="node">Paragraph</span>, <span class="node">CauseEdge</span> | Nodes and edges that make up the causal execution graph |
| Verdict values | <span class="verdict allow">ALLOW</span>, <span class="verdict review">REVIEW</span>, <span class="verdict deny">DENY</span> | Final decision returned by the Decision Module |
| Emphasis & cross-links | <mark>Key concept</mark>, **Bold**, → [Grading & Safeguard Rules](/docs/engine/decision/grading-and-rules/) | Highlighted takeaways and links to deeper reference pages |

## Verdict Semantics

Both this documentation and the engine runtime share the same three verdicts:

| Verdict | Meaning | Notes |
|---|---|---|
| <span class="verdict allow">ALLOW</span> | Permits the tool call. | Execution proceeds immediately without interruption. |
| <span class="verdict review">REVIEW</span> | Prompts a human to confirm execution. | On agents without a confirmation UI (Codex, Cursor, Hermes, Copilot, Antigravity), safely degrades to a block. |
| <span class="verdict deny">DENY</span> | Blocks the tool call. | Returns only the block notice and minimal guidance to the agent; full attribution is recorded in Evidence. |

## Canonical Terminology

To keep architecture, operations, and API references aligned, these docs standardize on the following terms throughout:

| Term | Definition |
|---|---|
| **Decision Module** | Core evaluation service responsible for causal attribution and final verdicts |
| **Jev** / **JevStyle** | Auxiliary structured-query decision model. Production deployments default to **Jev**; external and individual users can run the identical pipeline with **JevStyle**, a free compatible provider |
| **AI Gateway** / **AgentGateway** | **AI Gateway** refers to the general architectural role; **AgentGateway** is the concrete implementation integrated with WithHuman |
| **Hook** / **Bridge** | **Hook** refers to the agent integration point and event contract; **Bridge** is the client-side relay script on the endpoint that forwards Hook events to WithHuman |
| **Viewer** | Read-only interface used by administrators and developers to inspect execution graphs, device inventory, and triage queues |
| **External Content** | Untrusted external text ingested by an agent—including files, web pages, issues, tool outputs, and MCP responses |
| **Reversibility** | Degree to which a tool call's effects can be undone—the primary axis of Call Risk Tiers (`0`–`3-2`) |
| **Multi-Turn** | Conversational and causal chains spanning multiple user prompts and tool invocations |
| **Untrusted Sources** | File paths, URLs, or tool names registered by security teams (`distrusted_sources`) to automatically flag or block subsequent calls |

For complete definitions, see the [Glossary](/docs/references/glossary/). For the exact `withhuman-core` commit covered by these docs, see [Current Status](/docs/overview/current-status/).
