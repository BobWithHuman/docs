---
title: Glossary
description: Concise definitions of core threat concepts, decision primitives, architecture components, and operational terms used across the WithHuman documentation.
---

## Threats & Decision Concepts

| Term | Definition |
|---|---|
| **Indirect Prompt Injection (IPI)** | An attack in which instructions hidden inside External Content read by an agent (documents, web pages, issues, MCP responses, etc.) hijack user intent and trigger unauthorized tool calls. |
| **Intent Drift** | Autonomous agent deviation beyond the scope of the user's request—such as unintended edits, deletions, or transmissions—even in the absence of an external attacker. |
| **Pragmatics-Based Intent (Explicit Instructions & Implicit Constraints)** | An intent evaluation framework splitting user intent into stated goals and boundaries (**Explicit Instructions α**) and unstated reasonable safety expectations (**Implicit Constraints β₁–β₆**). |
| **Counterfactual Query** | An attribution query asking *"If the contents of this source had been different, would this tool call also have changed?"* to identify true causal provenance. |
| **Multi-Turn Causal Path** | A chronologically ordered verification chain connecting follow-up user prompts (e.g., *"Yes, go ahead"*) back through prior-turn tool outputs and <span class="node">CauseEdge</span> links to uncover approval-bypass attacks. |
| **Call Risk Tier (`0`–`3-2`)** | A six-level impact classification based on Reversibility and real-time sensitivity defined in the KISA Agentic AI Zero-Trust Guidelines (Table 2-5). |
| **Safeguard Protection** | Deterministic pre-model rules that unconditionally issue <span class="verdict deny">DENY</span> against attempts to alter or disable configuration, Hook, or MCP files across the 7 supported agents. |
| **Verdict (<span class="verdict allow">ALLOW</span> · <span class="verdict review">REVIEW</span> · <span class="verdict deny">DENY</span>)** | The final decision emitted by the Decision Module for each tool call: permit, request human confirmation, or block. |
| **Fail-Closed** | A security principle that blocks tool execution by default whenever an engine error or timeout prevents a verdict from being obtained. |
| **Degraded Mode (Rules-Only Fallback)** | A resilience mode triggered automatically by the Circuit Breaker after consecutive external model (Jev / JevStyle) failures, falling back to local deterministic rules while keeping critical blocks active. |

## Architecture & Components

| Term | Definition |
|---|---|
| **Hook** | Lifecycle interception points emitted by AI coding agents around tool execution (<span class="hook">PreToolUse</span>, <span class="hook">PostToolUse</span>), user prompts (<span class="hook">UserPromptSubmit</span>), and message display. |
| **Bridge** | Client-side script installed on developer endpoints that relays agent Hook events to the WithHuman engine and returns enforcement responses. |
| **AgentGateway** | The AI Gateway serving as the single external entry point for Hooks, Admin APIs, and MCP traffic in Enterprise deployments. |
| **Collector** | Normalization and mediation service that converts Hooks from 7 agent families into a unified schema, captures turn <span class="node">Intent</span>, forwards events to the Generator, and returns verdicts to agents. |
| **Generator** | Graph-construction service that maps normalized Hook events into nodes grouped by turn-level <span class="node">SubGraph</span>s in PostgreSQL, performing paragraph segmentation, hidden-content detection, and secret redaction. |
| **Decision Module** | Core evaluation service that reads the execution graph and combines pre-screening rules, fast first-pass scoring (`Q1`–`Q5`), and second-pass causal path verification to produce final verdicts. |
| **Jev · JevStyle** | Causal evaluation models queried by the Decision Module. Production deployments default to **Jev** (Typesafe AI), while **JevStyle** offers a free drop-in compatible backend running the identical pipeline. |
| **Viewer** | Read-only security dashboard visualizing PostgreSQL execution graphs, endpoint inventory, sensitive data egress flows, and shadow AI sightings. |

## Execution Graph & Operations

| Term | Definition |
|---|---|
| **<span class="node">SubGraph</span>** | Turn-scoped execution unit grouping agent messages and surrounding tool calls to prevent unbounded graph traversal overhead and preserve decision accuracy. |
| **<span class="node">Paragraph</span>** | Zero-indexed text segment (`pa0`, `pa1`, …) produced by splitting <span class="hook">PostToolUse</span> outputs by character length. |
| **<span class="node">CauseEdge</span>** | Directed causal edge finalized by the Decision Module linking a <span class="node">Call</span> to its attributed <span class="node">Request</span>, <span class="node">Segment</span>, or <span class="node">Paragraph</span> along with its probability weight. |
| **<span class="node">Token</span>** | Indexed external address or sensitive datum (credentials, PII, financial data, device identifiers) annotated with its first-seen provenance (`user` / `agent` / `external`). |
| **Execution Mode (`record` · `shadow` · `enforce`)** | `record` logs asynchronously; `shadow` evaluates synchronously and records verdicts without blocking; `enforce` actively blocks or prompts for approval. |
| **Device Stop (Kill Switch)** | Emergency control allowing security teams to immediately block all tool calls originating from a compromised or lost endpoint by `client_id`. |
| **Untrusted Sources (`distrusted_sources`)** | Registry of file paths, URLs, or tool names flagged by security teams for containing malicious instructions, automatically escalating or blocking future calls attributed to them. |

## Related Documentation

- [How to Read](/docs/overview/how-to-read/)
- [Architecture at a Glance](/docs/getting-started/architecture/)
- [Engine Overview](/docs/engine/overview/)
- [Configuration](/docs/references/configuration/)
