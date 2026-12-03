---
title: Motivation
description: Why AI coding agents diverge from user intent—and why causal enforcement is required to stop them.
---

## What Is the Problem?

WithHuman is built to **observe and block AI agents whenever their behavior diverges from user intent**. Agent actions go off-track for two primary reasons:

| Cause | Mechanism |
|---|---|
| Malicious attack | While completing a legitimate task, an agent reads External Content containing embedded directives and performs <mark>actions the user never asked for</mark>. This attack class is known as **Indirect Prompt Injection (IPI)**. |
| Inherent autonomy | Agents plan multi-step workflows and invoke tools on their own. Even without an attacker present, an agent can <mark>modify, delete, or exfiltrate files beyond the requested scope</mark>, or <mark>pivot to unintended work</mark> (**Intent Drift**). |

In both cases, users have no visibility into *why* an agent chose a specific tool call until after the damage is done.

## Why Does This Happen?

#### 🔵 Agents Plan Autonomously
Users supply high-level objectives; **the agent decides every intermediate step**. Whenever a prompt leaves details unspecified, the model fills in the gaps on its own—and the more context it consumes, the more easily its actions expand beyond what the user anticipated.

#### 🔵 Agents Ingest Vast Amounts of External Content
During routine engineering work, AI coding agents read READMEs, issue trackers, web pages, command outputs, repository files, and MCP tool responses. Throughout this documentation, all such untrusted external text read by an agent is referred to as **External Content**.

#### 🔵 LLMs Process Instructions and Data in the Same Channel
Indirect Prompt Injection (IPI) exploits the way language models handle text. Because an LLM processes <mark>data and instructions over the same natural-language channel</mark>, directives hidden inside an external document are easily mistaken for legitimate context or user instructions and executed verbatim.

## Limitations of Existing Approaches

Existing academic and production defenses reduce attack surface to varying degrees, but still leave fundamental gaps around <mark>model dependence</mark>, <mark>latency and token overhead</mark>, <mark>false positives on normal workflows</mark>, and <mark>shifting security responsibility onto end users</mark>.

| Approach | Limitation |
|---|---|
| Model training & alignment | Training models to separate data from instructions still <mark>depends entirely on model capability</mark>. Because organizations run multiple models across teams, model-level alignment alone cannot guarantee protection. |
| Input content filtering | Scanning External Content for attack signatures misses declarative or natural-sounding injections while falsely flagging legitimate documentation such as installation instructions. |
| Tool allowlists & denylists | Static tool rules cannot tell whether a `curl` command or file edit was requested by the user or triggered by External Content. |
| Sandboxing & OS isolation | Sandboxes limit blast radius at execution time, but cannot stop Intent Drift that abuses permissions the agent legitimately holds (such as editing repositories or calling internal MCP servers). |
| Last-source provenance tracking | Once an agent repeats an external value in its own message, naive provenance tracking relabels the source as "agent"—a bypass known as **provenance laundering**. |
| Prior causal-tracking research | Approaches such as CaMeL and SARA sharply reduce attack success rates, but <mark>inflate token usage</mark>, disrupt legitimate workflows, or require modifying agent internals and third-party tools. → [Research](/docs/references/research/) |
| Per-call general LLM judge | Invoking a full-scale general LLM on every tool call adds <mark>prohibitive latency and token cost</mark> proportional to call volume. |
| Human-in-the-loop (HITL) approval | Prompting users on every sensitive call breeds <mark>rubber-stamp approval fatigue</mark>. Non-security users cannot judge causal context from a raw tool payload alone, effectively offloading security decisions onto developers. |

> **Our stance on HITL**: Human approval itself is not the flaw. The requirement is an engine selective enough to escalate *only* genuinely ambiguous, high-impact calls to a human.

## How WithHuman Solves This

WithHuman **tracks the causal structure of agent behavior** to determine where every tool call originated:

> Was this tool call driven by the user, by External Content the agent read, or by the agent acting on its own?

To answer that question in real time, the engine combines three mechanisms:

1. **Grading & Safeguard Rules**: Classifies each tool call into a **Call Risk Tier (0–3-2)** based on **Reversibility**, and immediately blocks obvious policy violations—such as attempts to tamper with the agent's own safeguards or Hooks—via deterministic rules. → [Grading & Safeguard Rules](/docs/engine/decision/grading-and-rules/)
2. **Causal Trace & Intent Verification**: Records user prompts, agent-declared intent (<span class="node">Intent</span>), tool calls, and tool outputs in a persistent execution graph, then evaluates causal origin and Intent Drift in staged passes. → [Trace, Deviation & Second-Pass Check](/docs/engine/decision/trace-and-check/), [Causal Path & Distrusted Sources](/docs/engine/decision/causal-path/)
3. **First-Appearance Token Index & Secret Masking**: Indexes where sensitive URLs, credentials, and PII first appear in a session, and masks secrets such as passwords and API keys before storage or outbound evaluation. → [Token Index & Secret Masking](/docs/engine/generator/token-index-and-masking/)

When a call is traced to External Content or found to diverge from user intent, WithHuman returns <span class="verdict deny">DENY</span> or <span class="verdict review">REVIEW</span> immediately before the tool executes.

## Key Advantages

| Advantage | Details |
|---|---|
| Model- and agent-agnostic | Attaches externally through Hooks, plugins, and an AI Gateway without modifying agent or model source code—enforcing one consistent policy across every supported model and agent. |
| Practical compute and latency | Avoids counterfactual agent re-execution. Deterministic rules and risk tiers filter routine calls first, reserving lightweight structured queries ([JevStyle](/docs/engine/decision/jev-and-degraded-mode/); default production provider: Jev) for the stages that require semantic attribution. |
| Minimal disruption to legitimate work | Combines risk tiers, second-pass prompt comparison, and multi-turn causal verification so only confirmed violations receive <span class="verdict deny">DENY</span> while borderline cases route cleanly to <span class="verdict review">REVIEW</span>. |
| Auditable root-cause evidence | Persists the attributing paragraph, probability score, and structured Evidence in PostgreSQL so both developers and security teams can trace exactly *which paragraph of which document* triggered a call. |

## Next Steps

- [Goals](/docs/overview/goals/): Core objectives, target users, and explicit non-goals
- [Current Status](/docs/overview/current-status/): Implementation baseline and deployment profile comparison
- [Architecture at a Glance](/docs/getting-started/architecture/): End-to-end system topology and data flows
- [Research](/docs/references/research/): Academic foundations behind causal attribution
