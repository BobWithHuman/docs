---
title: Goals
description: Core objectives, target audiences, and explicit non-goals of the WithHuman policy engine.
---

## Goals

### 1. Detect and Block Intent Drift & IPI

Intercept agents acting against user intent immediately before tool execution. WithHuman handles both hidden instructions inside External Content and autonomous scope expansion by the agent itself. → [Motivation](/docs/overview/motivation/#what-is-the-problem)

| Threat Vector | Target Response |
|---|---|
| Instructions in External Content | When an agent attempts an unrequested action driven by a document, web page, or tool output it read, trace the causal paragraph and either block execution or request confirmation. |
| Autonomous Intent Drift | Identify and control actions that exceed the user's intent—such as out-of-scope file edits, irreversible destructive commands, unapproved external transmissions, or unauthorized configuration changes. |

### 2. Real-Time Pre-Execution Decisions & Fail-Closed Safety

Rather than analyzing logs after an incident occurs, WithHuman intervenes right before tool execution (<span class="hook">PreToolUse</span>) to decide whether the call may proceed.

- **Low-latency inline enforcement**: Intercepts tool invocations and returns <span class="verdict allow">ALLOW</span>, <span class="verdict review">REVIEW</span>, or <span class="verdict deny">DENY</span> fast enough to preserve normal developer flow while stopping unsafe calls pre-execution.
- **Fail-Closed under outages**: If the engine is unreachable or a verdict times out, calls are never silently passed through.
- **Resilience when the decision model degrades**: Repeated errors from the auxiliary decision model do not halt the system or drop protection; the engine automatically transitions to **Degraded Mode (Rules-Only Fallback)** using Call Risk Tiers and safeguard rules.

### 3. Tiered Control & Evidence-Based DENY

Instead of blocking everything indiscriminately or prompting the user on every tool call, WithHuman scales enforcement to each tool's real-time impact and **Reversibility**.

- <span class="verdict allow">ALLOW</span>: Routine read/exploration calls and safe actions aligned with the user's request pass through without friction.
- <span class="verdict review">REVIEW</span>: Only hard-to-reverse or borderline calls request human confirmation, eliminating approval fatigue. On agents without a confirmation UI, <span class="verdict review">REVIEW</span> safely degrades to a block.
- <span class="verdict deny">DENY</span>: Attempts to tamper with the agent's own safeguards or Hooks, as well as calls with confirmed External Content attribution or Intent Drift, are blocked immediately.
- **Minimal error disclosure**: When blocking a call, WithHuman returns only the block status and minimal guidance to the agent—withholding the specific attributing paragraph and security rationale to prevent evasion loops.

### 4. Practical Compute & Token Overhead

Uncover causal structure while keeping latency and token consumption practical for daily engineering workflows—well below prior causal-tracking approaches. → [Research](/docs/references/research/)

- Deterministic checks—such as safeguard rules and Call Risk Tier classification—resolve without invoking the auxiliary decision model.
- Structured queries sent to the decision model ([JevStyle](/docs/engine/decision/jev-and-degraded-mode/)) carry only the turn's <span class="node">Intent</span> and candidate paragraphs, **fast-tracking normal calls** and reserving deeper verification for suspicious ones.
- **No counterfactual agent re-execution**: WithHuman never re-runs the agent LLM on mutated inputs, keeping compute overhead low.
- Default production deployments use **Jev**, while external and individual users can evaluate and run the exact same pipeline with **JevStyle**, a free compatible provider.

For quantitative benchmarks against prior research, plus latency and cost measurements, see [Evaluation](/docs/references/evaluation/).

### 5. Visibility & Evidence for Developers and Security Teams

Give both developers and security teams a clear, auditable view of what an agent did and why.

- Persist user requests, intents, tool calls, tool results, and causal links in an execution graph so anyone can verify **<span class="blue">"</span>which paragraph of which document caused this tool call.<span class="blue">"</span>** → [Architecture at a Glance](/docs/getting-started/architecture/)
- Record structured Evidence—including call payload, verdict, attributing paragraph, and rationale—so non-specialists can immediately grasp the context.
- Enable security teams to inspect session graphs in the **Viewer**, triage high-risk sessions, and register **Untrusted Sources** (`distrusted_sources`) to automatically control subsequent calls. → [Triage & Evidence](/docs/operations/triage-and-evidence/)

### 6. Runtime-Agnostic Add-On Architecture

Attach cleanly outside the agent and AI Gateway without modifying their source code.

| Integration Point | Mechanism | Currently Supported |
|---|---|---|
| Agent Hook / Plugin | The agent emits pre- and post-tool events to WithHuman and enforces the returned verdict. | Claude Code, Codex CLI, Cursor CLI, Hermes Agent, OpenClaw, GitHub Copilot CLI, Antigravity CLI (7 agents) |
| AI Gateway Authorization | The AI Gateway queries WithHuman for authorization before forwarding MCP or external requests. | AgentGateway (Hook enforcement is default for MCP; AI Gateway enforcement is optional) |

Supporting a new agent requires implementing only a thin adapter layer—reusing the entire graph recording and decision pipeline unchanged. → [Adapter Contract & Adding an Agent](/docs/references/adapter-contract/)

## Target Audiences

<mark>WithHuman</mark> ships the same core policy engine under two deployment profiles: Personal and Enterprise. → [Quickstart & Deployment](/docs/getting-started/quickstart/)

| Audience | Deployment Topology | Primary Use Case |
|---|---|---|
| Individual developers | Single local process (`withhuman-local`) or local Docker Compose | Inspect why local agents invoke tools with zero infrastructure, and optionally enforce blocking policies via Docker |
| Enterprises & security teams | Centralized deployment (Docker Compose / AWS EKS) | Centrally protect 7 coding agents, manage devices and user keys, trigger Emergency Device Stop (Kill Switch) on lost or compromised endpoints, triage sessions with Untrusted Sources, and detect unprotected agents via EDR integration |

## Non-Goals

| Out of Scope | Rationale |
|---|---|
| Prompt or text content filtering | WithHuman determines whether External Content *caused* a tool call rather than scanning prose for toxic terms or blocklisted keywords. |
| Model fine-tuning or alignment | WithHuman enforces one consistent external policy regardless of which underlying LLM an agent uses. |
| Blocking legitimate user-requested actions | Enforcement targets Intent Drift and high-risk calls requiring confirmation so normal developer workflows remain uninterrupted. |
| Replacing sandboxes or OS isolation | The engine evaluates causal origin and intent alignment for Hook-reported calls; it does not replace process isolation or OS-level execution safety. |
| Replacing enterprise DLP platforms | While WithHuman masks passwords, API keys, and PII before storage, corporate document classification and broad exfiltration governance belong to dedicated DLP systems. |
