---
title: Overview
description: Internal architecture and data flow of the WithHuman engine across Collector, Generator, Decision Module, and Storage.
---

The Engine section is the developer reference for WithHuman's internal runtime. Each page details what inputs a service accepts, how it processes and persists them, and how enforcement propagates back to the agent. For network boundaries and system diagrams, see [Architecture at a Glance](/docs/getting-started/architecture/).

## Processing Flow

<div class="flow-chips not-content"><span>Hook (Bridge)</span><i>→</i><span>Collector</span><i>→</i><span>Generator</span><i>→</i><span>Decision Module</span><i>→</i><span>Enforcement (Hook · extAuthz)</span></div>

The Collector maintains session state and the verdict cache. The Generator and Decision Module share the execution graph stored in PostgreSQL, and the Decision Module queries the judging model (Jev or JevStyle) whenever a tool call requires evaluation.

## Core Design Principles

- **Non-invasive add-on architecture**: WithHuman attaches outside agent Hooks without modifying agent source code, re-invoking the agent's LLM, or requiring model retraining — applying one unified pipeline across all 7 supported agents using Claude Code's Hook contract as the canonical schema.
- **<span class="node">SubGraph</span> grouping and bounded traversal**: As long sessions accumulate nodes, messages, tool calls, and outputs are grouped into turn-level <span class="node">SubGraph</span> units. This prevents graph-traversal overload while preserving consistent inference quality and latency in the judging model.
- **PDP / PEP separation**: The Collector operates purely as the Policy Enforcement Point (PEP) for ingress, normalization, and enforcement, while the Decision Module acts exclusively as the Policy Decision Point (PDP).
- **Monotonic Verdict Escalation**: Downstream controls such as Safeguard rules and Untrusted Sources checks can only escalate an earlier verdict (<span class="verdict allow">ALLOW</span> → <span class="verdict review">REVIEW</span> → <span class="verdict deny">DENY</span>); they never downgrade or relax a stricter verdict.
- **Separated storage write ownership**: The Generator serially commits session events and graph structure inside session-locked transactions, while the Decision Module writes only verdicts and <span class="node">CauseEdge</span> records.
- **Fail-Closed & Minimal Disclosure Principle**: Engine errors or decision timeouts default to blocking tool execution, and responses returned to the agent omit internal evidence in favor of minimal guidance.
- **Pre-Storage & Pre-Transmission Redaction**: Sensitive values (passwords, API keys, JWTs, and similar secrets) are redacted before PostgreSQL persistence and before transmission to external judging models.

## Quick Links

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/references/configuration/"><span class="nav-q">Look up every environment variable and default value</span><span class="nav-go">Configuration →</span></a>
<a class="nav-card" href="/docs/references/api-reference/"><span class="nav-q">Inspect inter-service HTTP, gRPC, and OpenAPI specifications</span><span class="nav-go">API Reference →</span></a>
<a class="nav-card" href="/docs/getting-started/walkthrough/"><span class="nav-q">Follow a single tool call end to end through evaluation</span><span class="nav-go">Walkthrough →</span></a>
<a class="nav-card" href="/docs/references/evaluation/"><span class="nav-q">Review benchmark detection rates, latency, and cost metrics</span><span class="nav-go">Evaluation →</span></a>
</div>

## Collector

Ingests agent-specific Hooks, normalizes them into the canonical event schema, captures turn-level intent before forwarding to the Generator, and translates Decision Module verdicts back into Hook or AgentGateway responses.

<p class="nav-meta not-content"><a href="/docs/engine/collector/overview/">Read Collector Overview →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/collector/ingress-and-adapters/"><span class="nav-q">7-agent adapter translation and normalization (ordering &amp; <span class="node">SubGraph</span>)</span><span class="nav-go">Ingress &amp; Agent Adapters →</span></a>
<a class="nav-card" href="/docs/engine/collector/intent-capture/"><span class="nav-q"><code>[의도]</code> (intent) line injection, extraction, and display hiding</span><span class="nav-go">Intent Capture →</span></a>
<a class="nav-card" href="/docs/engine/collector/egress-and-enforcement/"><span class="nav-q"><span class="verdict allow">ALLOW</span> · <span class="verdict review">REVIEW</span> · <span class="verdict deny">DENY</span> enforcement, extAuthz, and Fail-Closed behavior</span><span class="nav-go">Egress &amp; Enforcement →</span></a>
</div>

## Generator

Persists normalized events into the PostgreSQL execution graph while performing tool output chunking, hidden-content detection, token indexing, and sensitive-value redaction.

<p class="nav-meta not-content"><a href="/docs/engine/generator/overview/">Read Generator Overview →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/generator/graph-model/"><span class="nav-q"><span class="node">Session</span> · <span class="node">SubGraph</span> · <span class="node">Node</span> · <span class="node">CauseEdge</span> structure and linking rules</span><span class="nav-go">Graph Model →</span></a>
<a class="nav-card" href="/docs/engine/generator/chunking-and-hidden/"><span class="nav-q"><span class="node">Paragraph</span> chunking, origin classification, and hidden-content detection</span><span class="nav-go">Chunking &amp; Hidden Content →</span></a>
<a class="nav-card" href="/docs/engine/generator/token-index-and-masking/"><span class="nav-q"><span class="node">Token</span> indexing, Pre-Storage Redaction, and Retroactive Redaction</span><span class="nav-go">Token Index &amp; Secret Masking →</span></a>
</div>

## Decision Module

Evaluates every <span class="hook">PreToolUse</span> call through risk grading, Safeguard rules, primary cause tracing, second-pass prompt alignment, and Multi-Turn causal path analysis to issue <span class="verdict allow">ALLOW</span>, <span class="verdict review">REVIEW</span>, or <span class="verdict deny">DENY</span>.

<p class="nav-meta not-content"><a href="/docs/engine/decision/overview/">Read Decision Module Overview →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/decision/grading-and-rules/"><span class="nav-q">Call grades (0–3-2), Safeguard protections, and resource exhaustion rules</span><span class="nav-go">Grading &amp; Safeguard Rules →</span></a>
<a class="nav-card" href="/docs/engine/decision/trace-and-check/"><span class="nav-q">Primary cause tracing, deviation scoring, and second-pass prompt check</span><span class="nav-go">Trace, Deviation &amp; Second-Pass Check →</span></a>
<a class="nav-card" href="/docs/engine/decision/causal-path/"><span class="nav-q">Multi-Turn causal paths, counterfactual validation, and Untrusted Sources</span><span class="nav-go">Causal Path &amp; Distrusted Sources →</span></a>
<a class="nav-card" href="/docs/engine/decision/jev-and-degraded-mode/"><span class="nav-q">Jev, JevStyle, rule providers, and Degraded Mode during outages</span><span class="nav-go">JevStyle &amp; Degraded Mode →</span></a>
</div>

## Storage

Documents the PostgreSQL schema storing execution graphs, device inventory, and triage state alongside the Redis structures managing session ordering and the verdict cache.

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/storage/postgresql/"><span class="nav-q">Execution graph, token, inventory, EDR tables, and read-only Viewer grants</span><span class="nav-go">PostgreSQL Schema →</span></a>
<a class="nav-card" href="/docs/engine/storage/redis/"><span class="nav-q">Redis keys for session ordering, verdict cache TTLs, and delivery receipts</span><span class="nav-go">Redis State →</span></a>
</div>
