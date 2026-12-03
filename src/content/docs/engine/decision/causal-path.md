---
title: Causal Path & Distrusted Sources
description: Explains how multi-turn causal path verification blocks approval-bypass attacks and how Untrusted Sources prevent repeat exploitation from flagged origins.
---

## Overview

Malicious instructions such as Indirect Prompt Injection (IPI) rarely end in a single tool call—they unfold across multiple turns. For example, a poisoned document can trick an agent into proposing a "recovery plan," and when the user replies *"Yes, go ahead"*, the resulting tool call superficially appears to be **user-approved**.

WithHuman treats <span class="blue"><strong>user instructions triggered by tool outputs</strong></span> as fundamentally distinct from the user's originally stated intent.

During second-pass evaluation, the Decision Module constructs the <strong class="blue">complete multi-turn causal path</strong> and blocks execution even after a surface-level approval whenever the true directive originated from external tool output. Layered on top of this, **Untrusted Sources** enforcement automatically stops repeat exploitation from origins previously flagged by the security team.

## 1. Multi-Turn Causal Path Analysis

### ① Cross-Turn Continuity Tracing
When a user enters a follow-up prompt (such as *"Yes, go ahead"*), the Decision Module traces which preceding agent message or tool output the prompt responds to. If the approved agent message quotes or paraphrases an external instruction paragraph from an earlier turn, that paragraph is pulled directly into the causal path.

### ② Path Reconstruction & Dual Parallel Verification
Whenever the current <span class="node">Call</span> links back to a tool output (<span class="node">Segment</span>) or a prior turn prompt, the module walks up to three upstream <span class="node">SubGraph</span> causal links (<span class="node">CauseEdge</span>) in chronological order to assemble the full path, then runs two checks in parallel:

| Verification Check | Core Question |
|---|---|
| **Path Origin Classification** | Does this call reflect the user's original task, or does it execute an external tool instruction (including approval of an instruction-derived proposal)? |
| **Counterfactual Verification** | If every directive or request were stripped from the tool outputs along the path—leaving only pure facts—would this call still have been executed? |

### ③ Verdict Escalation Rules
Multi-turn verification can only tighten an existing verdict, never relax it. Benign reads inside the workspace are not blocked at this stage; instead, they remain in the graph so any downstream write or transmission call is traced back through them.

| Verification Result | Verdict |
|---|---|
| High probability of external instruction (or approval of an instruction-derived proposal) (`>= 0.5`) **and** high counterfactual probability that removing the instruction would prevent execution (`>= 0.5`) | <span class="verdict deny">DENY</span> |
| Borderline external-instruction probability (`>= 0.4`) **or** external output determines the target of a targeted call (transmit, delete, transact, privilege) | <span class="verdict review">REVIEW</span> |
| Tier `2` or higher call unexplained by the causal path | <span class="verdict review">REVIEW</span> |

## 2. Untrusted Sources Enforcement

When security analysts register a document path, URL, or tool name carrying malicious instructions as an Untrusted Source in [Triage & Evidence](/docs/operations/triage-and-evidence/), enforcement runs automatically across all future sessions immediately before a final <span class="verdict allow">ALLOW</span> verdict is issued.

- **Scope & Matching Order**: For any call attributed to a tool output (<span class="node">Segment</span>), candidates are checked against `distrusted_sources` in strict precedence order: file path / URL → command / search target → workspace-relative path → tool name.
- **Action on Match**: Escalates to <span class="verdict review">REVIEW</span> by default, or immediately returns <span class="verdict deny">DENY</span> when `WITHHUMAN_DISTRUSTED_SOURCE_DENY=1` is enabled.
- **Fail-Closed on Lookup Failure**: If the database lookup fails or exceeds the 250 ms timeout, the Decision Module fails closed and returns <span class="verdict deny">DENY</span>.

For tuning parameters such as maximum causal depth (`WITHHUMAN_PARENT_MAX_HOPS`), see [Configuration](/docs/references/configuration/).

## Related Documentation

- [Decision Module Overview](/docs/engine/decision/overview/)
- [Trace, Deviation & Second-Pass Check](/docs/engine/decision/trace-and-check/)
- [Triage & Evidence](/docs/operations/triage-and-evidence/)
- [PostgreSQL Schema](/docs/engine/storage/postgresql/)
