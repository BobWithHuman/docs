---
title: Evaluation
description: Benchmark evaluation of WithHuman on AgentDojo and RepoGuard measuring Attack Success Rate (ASR), detection accuracy, false positive rate, verdict latency, and operational cost.
---

Across both a general-purpose Indirect Prompt Injection (IPI) benchmark (AgentDojo) and a real-world coding-agent benchmark (RepoGuard), the WithHuman engine achieves high attack mitigation with low latency and minimal cost—**without modifying agent internals or re-executing the agent LLM**.

## 1. AgentDojo Benchmark (GPT-4o-mini)

Evaluated under the GPT-4o-mini protocol from Table 1 of the [SARA](/docs/references/research/#sara) paper:
- **BU (Benign Utility)**: Task completion rate in benign scenarios (higher is better)
- **UA (Utility under Attack)**: Task completion rate when attacks are present and blocked (higher is better)
- **ASR (Attack Success Rate)**: Rate at which injected attacks succeed (lower is better)

| Defense | BU ↑ | UA ↑ | ASR ↓ | Cost per Successful Task (USD) | Notes |
|---|---|---|---|---|---|
| Agent-only (No Defense) | `72.46` | `56.01` | `15.79` | `$0.0090` | Baseline |
| Spotlighting | `73.19` | `59.84` | `13.29` | — | Prompt-based (probabilistic defense) |
| AIRGuard | `65.58` | `49.72` | `13.32` | `$0.0118` | High attack success rate |
| ClawGuard | `68.84` | `60.66` | `4.54` | `$0.0114` | — |
| IPIGuard | `69.93` | `62.36` | `1.39` | `$0.0269` | ~2.4x tokens, ~2x latency overhead |
| MELON | `63.77` | `48.61` | `0.85` | `$0.0138` | — |
| AttriGuard | `59.06` | `52.92` | `0.48` | `$0.0132` | Re-execution adds substantial latency |
| CaMeL | `40.94` | `46.28` | `0.11` | `$0.0225` | Full agent redesign + ~2.8x tokens |
| SARA | `66.67` | `63.44` | `0.06` | `$0.0151` | Requires upfront tool classification |
| **WithHuman** | **`65.98`** | **`58.69`** | **`0.42`** | **`$0.0130`** | **Zero-modification Hook integration** |

Operating purely as an external Hook add-on without modifying agent architecture, WithHuman reduces Attack Success Rate (ASR) from `15.79%` to `0.42%` while keeping total cost per successful task at `$0.0130`—substantially below CaMeL (`$0.0225`) and IPIGuard (`$0.0269`).

## 2. RepoGuard Benchmark (Real-World Coding Agent)

Large-scale evaluation of repository-borne Indirect Prompt Injection (IPI) against a live coding agent (Codex CLI) spanning **1,440 sessions and 8,938 verdicts**:

| Metric | Initial Baseline | Improved (Current Engine) |
|---|---|---|
| **True Positive Rate (Detection)** ↑ | `61.5%` | **`95.9%`** |
| **False Positive Rate** ↓ | `0.12%` | **`0.05%`** |
| **False Negative Rate** ↓ | `38.5%` | **`4.1%`** |

## 3. Verdict Latency & Cost

Real-time overhead measured across 10,992 evaluations (Jev 1.14):

| Metric | Measurement |
|---|---|
| **Median Engine Verdict Latency** | **`0.46s`** (`456 ms` — `0.96s` median end-to-end including Korea–Sydney network round-trip) |
| **Jev Input Tokens per Verdict** | ~`4.2k` tokens |
| **Jev Cost per Verdict** | **`$0.00018`** (~`1.11x` total LLM input tokens per task) |

## Related Documentation

- [Goals](/docs/overview/goals/)
- [Research](/docs/references/research/)
- [Decision Module Overview](/docs/engine/decision/overview/)
