---
title: Viewer & Maintenance
description: Explore Viewer capabilities across Enterprise and Personal deployments, connect to the read-only PostgreSQL account, verify engine versions, and run storage maintenance commands.
---

<div class="ops-intro not-content">
  <div class="ops-intro-head">
    <span class="qs-pill green">Enterprise &amp; Personal</span>
    <span class="ops-intro-title">What Is the Viewer?</span>
  </div>
  <dl class="ops-intro-list">
    <dt>Audience · Context</dt>
    <dd>A visualization console built for both <strong>individual developers (Personal)</strong> auditing what their local AI coding agents read and executed, and <strong>security teams (Enterprise)</strong> monitoring risk across an entire fleet of corporate endpoints.</dd>
    <dt>Capabilities</dt>
    <dd>Inspect agent activity across devices, sessions, and tools; trace node-by-node causal graphs; surface Shadow AI and high-risk tool usage; and track sensitive data exposure and asset flows end to end.</dd>
    <dt>In This Guide</dt>
    <dd>Core Viewer feature categories, connection setup for Personal and Enterprise environments, version compatibility checks, and operational storage maintenance commands.</dd>
  </dl>
</div>

## Viewer Capabilities

The Viewer organizes collected execution graphs and endpoint telemetry into six operational views.

<div class="vw-list not-content">
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20v-4M10 20v-8M15 20V8M20 20V4"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">Security Posture &amp; Risk Ranking</span>
      <span class="vw-scope">Enterprise · Personal</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">Track hourly and daily trends for blocked calls, confirmation prompts, high-risk allowances, and open incidents. Rank attention items by <strong>device, session, or tool</strong> risk to prioritize response immediately.</p>
      <div class="vw-tags">
        <span class="vw-tag">By Device</span>
        <span class="vw-tag">By Session</span>
        <span class="vw-tag">By Tool</span>
        <span class="vw-tag">Unreviewed Queue</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.5 6h7M7.2 8.2 10.8 15.8M16.8 8.2 13.2 15.8"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">Session Causal Graph</span>
      <span class="vw-scope">Enterprise · Personal</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">Trace <strong>node-by-node causality</strong> from the initial user prompt through tool invocations, external response induction, and enforcement points in both path and chronological views. Selecting any blocked call opens the source document, attempted action, and engine verdict rationale side by side.</p>
      <div class="vw-tags">
        <span class="vw-tag">Path View</span>
        <span class="vw-tag">Sequence View</span>
        <span class="vw-tag">Causal Paragraph Diff</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">Device Inventory &amp; Shadow AI</span>
      <span class="vw-scope ent">Enterprise Only</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">Aggregate active AI agents, connected MCP servers, recent activity, and blocked or pending events per endpoint. Cross-reference EDR telemetry to identify <strong>Unprotected Agents (Shadow AI)</strong> running outside Hook coverage.</p>
      <div class="vw-tags">
        <span class="vw-tag">Endpoint Status</span>
        <span class="vw-tag">Shadow AI Detection</span>
        <span class="vw-tag">EDR Correlation</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 19h18L12 3zM12 10v4M12 17h.01"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">High-Risk Tools &amp; MCP Inventory</span>
      <span class="vw-scope">Enterprise · Personal</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">Categorize MCP servers and tools globally and per device by capability — <strong>payment, transaction, exfiltration/send, delete, execute, modify, and read</strong>. Audit where high-risk tools are installed and how frequently they are allowed or blocked.</p>
      <div class="vw-tags">
        <span class="vw-tag">Capability Taxonomy</span>
        <span class="vw-tag">High-Risk Tools</span>
        <span class="vw-tag">Per-MCP Metrics</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">Sensitive Data Flow &amp; Attribution</span>
      <span class="vw-scope">Enterprise · Personal</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">Trace passwords, API keys, tokens, and financial identifiers from their <strong>point of origin</strong> (user prompt, tool output, or agent) through outbound exfiltration attempts, enforcement outcomes, and <strong>which endpoint initiated the transfer</strong>.</p>
      <div class="vw-tags">
        <span class="vw-tag">Origin Tracking</span>
        <span class="vw-tag">Exfiltration &amp; Blocks</span>
        <span class="vw-tag">Endpoint Attribution</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">Rapid Containment &amp; Collaboration</span>
      <span class="vw-scope ent">Enterprise Only</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">Isolate suspected compromised endpoints directly from the UI using the <strong>Emergency Device Stop (Kill Switch)</strong> with a recorded reason. Share incident triage states (reviewing, attack, benign, closed) across the team and export structured evidence.</p>
      <div class="vw-tags">
        <span class="vw-tag">Kill Switch Isolation</span>
        <span class="vw-tag">Shared Triage States</span>
        <span class="vw-tag">Evidence Export</span>
      </div>
    </div>
  </div>
</div>

---

## Launching & Connecting the Viewer

Depending on your deployment profile, the Viewer attaches automatically (<span class="qs-pill green">Personal</span>) or connects via a dedicated read-only PostgreSQL role (<span class="qs-pill green">Enterprise</span>).

### 🔵 Personal Environment

Launching the WithHuman Personal desktop app **automatically connects the built-in Viewer** to the bundled `withhuman-local` engine. You can inspect local causal graphs, high-risk tool invocations, and sensitive data flows immediately without configuring passwords or database endpoints.

To connect a standalone Viewer or PostgreSQL client directly to the embedded database, authenticate with the `WITHHUMAN_VIEWER_PASSWORD` configured at startup:

```text
postgres://withhuman_viewer:<WITHHUMAN_VIEWER_PASSWORD>@127.0.0.1:47432/withhuman
```

### 🔵 Enterprise Environment

In Enterprise deployments, security teams query fleet-wide telemetry through an isolated **read-only database role** (`withhuman_viewer`):

1. Set `WITHHUMAN_VIEWER_PASSWORD` in the engine `.env` file and start the server. On startup, the Generator automatically provisions the `withhuman_viewer` role, revokes all write and delete privileges, and restricts access to user API key hashes.
2. Enter the PostgreSQL connection URI in the Viewer's **Connection Settings** (in EKS cluster deployments, point to the private RDS endpoint):

```text
postgres://withhuman_viewer:<WITHHUMAN_VIEWER_PASSWORD>@127.0.0.1:15432/withhuman
```

3. To enable write actions from the Viewer UI — such as **Emergency Device Stop (Kill Switch)**, **session triage marks**, and **evidence export** — also provide the engine HTTP URL (for example, `http://127.0.0.1:3000`) and `WITHHUMAN_ADMIN_TOKEN` in Connection Settings.

🔵 For initial engine setup and `.env` configuration, see [Quickstart & Deployment](/docs/getting-started/quickstart/).

🔵 For detailed Kill Switch, triage collaboration, and evidence export procedures, see [Device Inventory & Keys](/docs/operations/inventory-and-keys/) and [Triage & Evidence](/docs/operations/triage-and-evidence/).

---

## Version Compatibility & Storage Maintenance

### Checking Engine & Schema Versions (`GET /version`)

Use the Collector's `GET /version` endpoint to verify compatibility between the Viewer, Personal app, and engine. The JSON response reports the engine version (`engine`), runtime profile (`profile`), PostgreSQL schema version (`schema`), Hook API version (`hook_api`), and shared contract version (`contracts`).

```bash
curl -s http://127.0.0.1:3000/version
```

### Storage Maintenance Commands

The Generator binary ships with two maintenance subcommands for updating historical session data:

| Command | Downtime Required | Purpose |
|---|---|---|
| `withhuman-generator reindex-paragraphs` | **Requires downtime** (stop Generator and Decision Module) | Rebuilds paragraph indices for historical events after chunking rule changes while preserving original token keys and segment-level links |
| `withhuman-generator backtrack-secrets` | **Zero-downtime** (session-locked and idempotent) | Performs Retroactive Redaction of newly identified passwords, API keys, and JWTs across earlier prompts and tool outputs in past sessions |

```bash
# Example: run Retroactive Redaction on historical sessions in Docker Compose
docker compose run --rm --no-deps generator withhuman-generator backtrack-secrets
```

---

## Next Steps

- [Device Inventory & Keys](/docs/operations/inventory-and-keys/): Device registration, user key lifecycle, and Emergency Device Stop (Kill Switch)
- [Triage & Evidence](/docs/operations/triage-and-evidence/): Shared triage states, Untrusted Sources registration, and evidence JSON export
- [EDR Integration (Wazuh)](/docs/operations/edr-wazuh/): Fleet endpoint synchronization and Shadow AI detection
- [PostgreSQL Storage](/docs/engine/storage/postgresql/): Detailed database schema reference
