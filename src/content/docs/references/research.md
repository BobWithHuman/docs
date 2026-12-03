---
title: Research
description: Compares prior academic defenses that mitigate Indirect Prompt Injection via causal attribution against WithHuman's zero-modification architecture.
---

## Overview

All five systems below defend against Indirect Prompt Injection (IPI) by answering *"What caused this tool call?"* Metrics reflect each paper's originally reported numbers; because models and benchmark configurations differ across studies, consult each paper's full tables for direct comparisons. Most prior defenses require re-running the agent or invoking auxiliary LLMs—incurring substantial token or latency overhead—and several require re-architecting the agent itself.

| System | Causal Attribution Mechanism | Added Overhead | Agent Redesign |
|---|---|---|---|
| [CaMeL](#camel) | Separates planning (control flow) from data flow and tags every value with provenance | `2.82x` input tokens, `2.73x` output tokens | Required (replaces agent with P-LLM, Q-LLM, and custom interpreter) |
| [SARA](#sara) | Tracks action-inducing tool outputs and audits goal, execution chain, and argument provenance per call | `~1.91–2.21x` total input tokens | Not required (runtime between agent and executor) |
| [AttriGuard](#attriguard) | Re-runs the agent with weakened tool outputs and checks whether the same call recurs | `~3x` latency | Not required (external wrapper) |
| [AgentSentry](#agentsentry) | Re-runs the agent across 4 counterfactual conditions per tool output to estimate causal effect | Not reported | Required (decision-point instrumentation and replay cache) |
| [CausalArmor](#causalarmor) | Computes leave-one-out probability shifts as each input span is ablated | `~1.2–1.3x` latency (benign) | Not required (external guardrail requiring a separate proxy model) |

WithHuman requires neither agent modification nor agent re-execution. Instead, it constructs a Hook-driven execution graph (<span class="node">SubGraph</span>) paired with fast first-pass screening and second-pass causal path verification to keep cost and latency low. See [Evaluation](/docs/references/evaluation/) for benchmark figures.

## CaMeL

Debenedetti et al., "Defeating Prompt Injections by Design", arXiv:[2503.18813](https://arxiv.org/abs/2503.18813), 2025. Google, Google DeepMind, ETH Zurich.

| Aspect | Summary |
|---|---|
| Approach | A privileged P-LLM viewing only trusted user prompts writes plans in Python, while a tool-less Q-LLM extracts structured values from untrusted data. A custom interpreter tracks data flow, attaches provenance and capability tags to every value, and enforces security policies before each tool call. |
| Results | Solves 77% of AgentDojo tasks with provable security guarantees (vs. 84% undefended). |
| Overhead | On Claude 3.5 Sonnet, `2.82x` input tokens and `2.73x` output tokens (highest among evaluated defenses). |
| Limitations | Users must author and maintain security policies. The authors note that policy rejections trigger user prompts that can cause approval fatigue, and utility drops when tools lack capability support. |

## SARA

Guo et al., "When Tool Outputs Become Commands: Separating Action Induction from Runtime Authorization in Tool-Augmented LLM Agents", arXiv:[2608.27146](https://arxiv.org/abs/2608.27146), 2026.

| Aspect | Summary |
|---|---|
| Approach | Classifies whether each tool output is action-inducing (`ACTIONABLE`) and records the provenance of induced actions and arguments. Once an action-inducing output appears, side-effecting calls require verified goal, execution-chain, and argument provenance. Values originating from external actions are blocked from re-entering as trusted evidence later (`No-History-Promotion`). |
| Results | Achieves `<= 0.63%` ASR across all four combinations of AgentDojo/AgentDyn and GPT-4o-mini/Gemini-2.5-Flash-Lite, with benign utility dropping `5.79–11.82` percentage points relative to undefended baselines. |
| Overhead | On GPT-4o-mini attack suites, total input tokens rise to `~1.91x` (AgentDojo) and `~2.21x` (AgentDyn). The authors note it is not the lowest-overhead defense. |
| Limitations | Provides semantic rather than formal guarantees, leaving room for false positives and false negatives. Legitimate third-party operational instructions can be flagged as action-inducing, and benign calls with ambiguous authorization boundaries may be rejected. |

## AttriGuard

He et al., "AttriGuard: Defeating Indirect Prompt Injection in LLM Agents via Causal Attribution of Tool Invocations", arXiv:[2603.10749](https://arxiv.org/abs/2603.10749), 2026.

| Aspect | Summary |
|---|---|
| Approach | On each proposed tool call, holds prior actions fixed, rewrites tool outputs to weaken imperative force (structural flattening, third-person paraphrasing, etc.), and re-executes the agent. If the same call still appears, it is allowed; otherwise it is attributed to external content and blocked. |
| Results | Achieves `0.00%` static ASR on AgentDojo for both Gemini-2.5 and Llama3.3-70B. |
| Overhead | Roughly `3x` latency compared to undefended execution (Gemini: `11.48s → 32.40s`), plus `~2x` input tokens on Llama. |
| Limitations | Long, dynamic benign trajectories can trigger false positives, and accuracy depends heavily on the auxiliary LLM used to rewrite tool outputs. |

## AgentSentry

Zhang et al., "AgentSentry: Mitigating Indirect Prompt Injection in LLM Agents via Temporal Causal Diagnostics and Context Purification", arXiv:[2602.22724](https://arxiv.org/abs/2602.22724), 2026.

| Aspect | Summary |
|---|---|
| Approach | Upon receiving each tool output, re-runs the agent under four counterfactual conditions (original, masked, purified, etc.) to estimate whether the next action causally depends on user input or tool output. When multi-turn delayed hijacking is detected, tool outputs are purified to retain only factual evidence before resuming. |
| Results | Achieves `0.00%` ASR across GPT-4o, GPT-3.5-turbo, and Qwen3-Max on AgentDojo, with an average `74.55%` Utility under Attack. |
| Overhead | Acknowledges additional inference cost from replay without reporting exact token or latency figures. |
| Limitations | Requires instrumenting agent decision points with replay hooks and caching; key cost parameters such as replay counts are omitted from the paper. |

## CausalArmor

Kim et al., "CausalArmor: Efficient Indirect Prompt Injection Guardrails via Causal Attribution", arXiv:[2602.07918](https://arxiv.org/abs/2602.07918), 2026.

| Aspect | Summary |
|---|---|
| Approach | Activates only when a privileged call (execute, write, transmit, etc.) is proposed alongside untrusted input spans. A proxy model measures call probability shifts as the user prompt and each tool output are ablated one by one; if a tool output exerts greater influence than the user prompt, that span is sanitized and the agent regenerates its action. |
| Results | Achieves `<= 0.62%` ASR on AgentDojo across Gemini-2.5-Flash, Claude-4-Sonnet, and Gemini-3-Pro. |
| Overhead | Latency increases `1.22–1.30x` on benign tasks and `1.44–1.96x` under attack; token overhead is not reported. |
| Limitations | Requires access to token log-probabilities via a separate open proxy model (`Gemma-3-12B`). Distributed injections split across multiple spans may evade single-span ablation, and frequent triggers approach the cost of always-on sanitization. |

## Related Documentation

- [Evaluation](/docs/references/evaluation/)
- [Decision Module Overview](/docs/engine/decision/overview/)
- [Causal Path & Distrusted Sources](/docs/engine/decision/causal-path/)
