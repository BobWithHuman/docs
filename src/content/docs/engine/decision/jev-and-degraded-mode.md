---
title: JevStyle & Degraded Mode
description: Describes the four decision providers supported by the Decision Module (Jev, JevStyle, rules, mock) and how Degraded Mode (Rules-Only Fallback) preserves core protection during external API outages.
---

## Overview

WithHuman is built for **backend portability** rather than lock-in to a single model API. Production deployments run on Jev from Typesafe AI by default, while external and individual users can switch to the free compatible JevStyle backend or run completely offline with local rules-only evaluation and zero external data egress.

When an external API is configured, a built-in Circuit Breaker automatically shifts into **Degraded Mode (Rules-Only Fallback)** on timeouts or upstream errors, maintaining critical protections so outages never become a security bypass.

## 1. Supported Decision Providers

Select the decision backend with a single environment variable: `DECISION_PROVIDER`. In production (`WITHHUMAN_ENV=production`), only `https://` endpoints are permitted, and all secrets are redacted before leaving the engine.

<div class="qs-grid not-content">
  <div class="qs-card primary">
    <div class="qs-card-head">
      <span class="qs-card-title">Jev (<code>jev</code>)</span>
      <span class="qs-pill blue">Production Default · Commercial</span>
    </div>
    <p class="qs-card-desc">Default production decision backend (<code>api.typesafe.ai</code>). Delivers the highest verdict accuracy and extended context windows (up to 12,000 causal characters).</p>
  </div>
  <div class="qs-card">
    <div class="qs-card-head">
      <span class="qs-card-title">JevStyle (<code>jevstyle</code>)</span>
      <span class="qs-pill green">Free Compatible Model</span>
    </div>
    <p class="qs-card-desc">Free backend sharing the exact Jev interface (<code>api.jevstyle.com</code>). Runs the full two-pass causal decision pipeline at zero cost (automatically trims causal context to 3,000 characters to fit the 8,000-token limit).</p>
  </div>
  <div class="qs-card">
    <div class="qs-card-head">
      <span class="qs-card-title">Local Rules-Only (<code>rules</code>)</span>
      <span class="qs-pill opt">Zero External Calls</span>
    </div>
    <p class="qs-card-desc">Requires no external API key. Evaluates calls locally and instantaneously using Call Risk Tiers (0–3-2), Safeguard Protection, resource exhaustion, and instruction file rules.</p>
  </div>
  <div class="qs-card">
    <div class="qs-card-head">
      <span class="qs-card-title">Static Response (<code>mock</code>)</span>
      <span class="qs-pill opt">Dev &amp; Test Only</span>
    </div>
    <p class="qs-card-desc">Returns a fixed configured verdict for automated testing. Startup is explicitly blocked when <code>WITHHUMAN_ENV=production</code> to prevent accidental deployment.</p>
  </div>
</div>

## 2. Outage Behavior: Degraded Mode (Rules-Only Fallback)

If the Jev or JevStyle API fails to respond due to transient outages or authentication errors, the **Circuit Breaker** automatically activates Degraded Mode (Rules-Only Fallback) and probes for recovery after a cooldown window.

<div class="flow-chips not-content"><span>Normal Evaluation (Jev · JevStyle)</span><i>→</i><span>3 Consecutive Failures · Auth Error</span><i>→</i><span>Degraded Mode (60s Hold)</span><i>→</i><span>Probe &amp; Auto-Recovery</span></div>

### Verdict Policy During Degraded Mode

Degraded Mode keeps safe developer workflows moving while firmly protecting high-risk boundaries.

| Call Type | Degraded Verdict | Rationale |
|---|---|---|
| **Safeguard Tampering** | <span class="verdict deny">DENY</span> | Attempts to weaken agent configuration or Hooks remain unconditionally blocked during outages |
| **High-Risk (`2-1` and above), Unclassified, or Sensitive Exceptions** | <span class="verdict review">REVIEW</span> | Secret file reads, external lookups, and auto-executed config edits require explicit human confirmation |
| **Safe In-Workspace Calls (`0` and non-sensitive `1`)** | <span class="verdict allow">ALLOW</span> | Routine reads and local edits proceed, while resource exhaustion or unrequested instruction file edits escalate to <span class="verdict review">REVIEW</span> |

<div class="ops-caution not-content">
  <div class="ops-caution-head">
    <span class="qs-pill amber">Transition Rules</span>
    <span>Circuit Breaker Behavior by Error Class</span>
  </div>
  <ul>
    <li><strong>Immediate Trip</strong>: Authentication and billing errors (<code>401</code>, <code>402</code>, <code>403</code>, plus <code>429</code> on <code>jev</code>) will not self-heal on immediate retry, so the breaker trips into Degraded Mode immediately without waiting for 3 failures.</li>
    <li><strong>Shared Free-Tier Handling</strong>: Because <code>jevstyle</code> runs on shared capacity, <code>429</code> counts only as a single normal failure, and payload-too-large responses (<code>413</code>) do not count toward circuit trips.</li>
    <li><strong>Transient Failures (Below 3)</strong>: Before the circuit trips, single-request failures still block Safeguard tampering, request review when the session carries hidden content or sensitive token history, and otherwise defer to the Collector's Fail-Closed policy.</li>
  </ul>
</div>

For tuning parameters such as failure count (`WITHHUMAN_DEGRADED_FAILURES`) and hold duration (`WITHHUMAN_DEGRADED_SECONDS`), see [Configuration](/docs/references/configuration/).

## Related Documentation

- [Decision Module Overview](/docs/engine/decision/overview/)
- [Grading & Safeguard Rules](/docs/engine/decision/grading-and-rules/)
- [Egress & Enforcement](/docs/engine/collector/egress-and-enforcement/)
