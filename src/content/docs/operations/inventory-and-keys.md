---
title: Device Inventory & Keys
description: Manage automatic device inventory registration, per-user API key issuance and revocation, owner assignment, and Emergency Device Stop (Kill Switch).
---

<div class="ops-intro not-content">
  <div class="ops-intro-head">
    <span class="qs-pill blue">Enterprise Only</span>
    <span class="ops-intro-title">Audience &amp; Capabilities</span>
  </div>
  <dl class="ops-intro-list">
    <dt>Audience · Context</dt>
    <dd>Designed for <strong>security teams and IT administrators</strong> who centrally deploy and govern AI coding agents across corporate developer workstations. Disabled in the Personal profile.</dd>
    <dt>Capabilities</dt>
    <dd>Maintain a centralized <strong>asset inventory</strong> of every device and user running protected agents (powering the Viewer's device and user overview), and immediately block tool execution via <strong>user key revocation</strong> and <strong>Emergency Device Stop (Kill Switch)</strong> during offboarding, key compromise, or device loss.</dd>
    <dt>In This Guide</dt>
    <dd>Automatic device registration fields, per-user API key issuance and revocation, asset owner assignment, and Emergency Device Stop procedures. All administrative APIs (<code>/v1/admin/*</code>) require Bearer authentication with <code>WITHHUMAN_ADMIN_TOKEN</code>.</dd>
  </dl>
</div>

## Automatic Device Registration

Running an agent installer script (`setup-project.sh`, `setup-project.ps1`, or `configure.py`) automatically registers the workstation with the engine via `POST /v1/clients/register`. See [Quickstart & Deployment](/docs/getting-started/quickstart/) and [Supported Agents](/docs/getting-started/supported-agents/) for installation details.

| Field | Description |
|---|---|
| `client_id` · `team` | Unique device identifier (`<team>/<uuid>`, persisted at `~/.config/withhuman/client-id`) and team name |
| Host · OS · Account | `hostname`, `os`, `os_user`, installed `agent` and `hook_version`, and project paths (`client_projects`) |
| Hardware Serials | Motherboard/platform serial (`serial`) and auxiliary serials (`other_serials`) — used for [Wazuh EDR](/docs/operations/edr-wazuh/) reconciliation |
| Activity Timestamps | Initial and latest registration timestamps (`registered_at`, `updated_at`) plus Hook observation timestamps (`first_seen`, `last_seen`, updated every 30 seconds) |

If the engine is unreachable during installation, local Hook setup still completes normally; the device record is created automatically as soon as the first Hook event arrives.

---

## User Key Issuance & Revocation

Per-user API keys (`whk_...`) bind every Hook event to an authenticated user identity (email address), enabling immediate revocation of all agent activity during offboarding or account compromise. The engine never stores plaintext keys — only the **SHA-256 hash** is stored in the `api_keys` table, while issuance, revocation, and blocked-call events are audited in `key_events`.

### Issuing and Installing a Key

```bash
# 1. Security team: issue a per-user key (plaintext is returned once in the response)
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"actor": "security@example.com", "note": "MacBook Pro"}' \
  http://127.0.0.1:3000/v1/admin/users/ana@example.com/keys
```

Developers supply the issued key during setup via `WITHHUMAN_KEY=whk_...` (or `configure.py --key whk_...`). The key is stored at `~/.config/withhuman/key` with user-only file permissions.

### Key Enforcement Policy (`WITHHUMAN_REQUIRE_KEY`)

| Setting | Behavior |
|---|---|
| `WITHHUMAN_REQUIRE_KEY=off` *(default)* | Hooks without a valid key are still accepted as unattributed (no user identity) |
| `WITHHUMAN_REQUIRE_KEY=on` | Tool calls without a valid key receive <span class="verdict deny">DENY</span>; all other Hook events are rejected |

To guarantee that key revocation reliably blocks a user, keep `WITHHUMAN_REQUIRE_KEY=on` enabled. When disabled, a user could bypass revocation by deleting their local key file.

### Revoking Keys

```bash
# Revoke a single key
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"actor": "security@example.com", "reason": "key rotated"}' \
  http://127.0.0.1:3000/v1/admin/keys/<key_id>/revoke

# Revoke all keys belonging to a user
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"actor": "security@example.com", "reason": "offboarding"}' \
  http://127.0.0.1:3000/v1/admin/users/ana@example.com/revoke
```

Tool calls carrying a revoked key are blocked across all Collector instances within `WITHHUMAN_KEY_CACHE_MS` (5 seconds by default).

---

## Owner Assignment & Emergency Device Stop (Kill Switch)

The device inventory distinguishes two user associations per workstation:

- **`user_email`**: The owner of the API key most recently presented by the device (updated automatically).
- **`owner_email`**: The asset custodian explicitly assigned by the security team (modifiable only via the Admin API).

Because `client_id` contains a slash (`<team>/<uuid>`), URL-encode `/` as `%2F` when placing it in a URL path.

### Assigning or Clearing a Device Owner

```bash
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"owner": "ana@example.com", "actor": "security@example.com"}' \
  http://127.0.0.1:3000/v1/admin/clients/platform%2F6f1c0d1e-0000-4000-8000-000000000000/owner
```

Send `"owner": null` to clear the owner assignment.

### Activating Emergency Device Stop

When a laptop is lost or suspected of compromise, activating Emergency Device Stop immediately returns <span class="verdict deny">DENY</span> for every <span class="hook">PreToolUse</span> call from that device, **regardless of execution mode (`record`, `shadow`, or `enforce`)**.

```bash
# Stop a device immediately
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"stopped": true, "actor": "security@example.com", "reason": "lost laptop"}' \
  http://127.0.0.1:3000/v1/admin/clients/platform%2F6f1c0d1e-0000-4000-8000-000000000000/stop
```

- Send `"stopped": false` to lift the stop. The count of blocked calls during the stop (`stop_denied_count`) and the timestamp of the last blocked call (`stop_last_denied_at`) are preserved for auditing even after lifting the stop.
- The `reason` field is stored exclusively in the administrative database; the agent and endpoint receive only a fixed block message under the Minimal Disclosure Principle.
- The Collector handling the stop request applies it immediately, and all peer Collector instances enforce it within `WITHHUMAN_KEY_CACHE_MS` (default 5 seconds). Commands that already passed <span class="hook">PreToolUse</span> are not terminated mid-flight, and observational Hook events continue to be recorded for forensics.

<div class="ops-caution not-content">
  <div class="ops-caution-head">
    <span class="qs-pill amber">Scope &amp; Limitations</span>
    <span>Operational Boundaries of Emergency Device Stop</span>
  </div>
  <ul>
    <li><strong>Not an OS lock (MDM)</strong>: Device Stop blocks tool calls matched against the <code>client_id</code> sent by the installed Hook. Removing the local Hook or modifying <code>client_id</code> on the endpoint bypasses device-level stops alone.</li>
    <li><strong>Use key revocation for user-wide containment</strong>: To reliably block all execution by an offboarded employee or compromised account, revoke the user's keys with <code>WITHHUMAN_REQUIRE_KEY=on</code> enabled.</li>
    <li><strong>Standalone MCP path excluded</strong>: Calls routed exclusively through the AgentGateway MCP path without passing through a Hook are not subject to user key checks or Emergency Device Stop.</li>
  </ul>
</div>

---

## Next Steps

- [Triage & Evidence](/docs/operations/triage-and-evidence/): Session triage states, Untrusted Sources registration, and per-call evidence JSON export
- [EDR Integration (Wazuh)](/docs/operations/edr-wazuh/): Wazuh Manager synchronization and Unprotected Agents detection
- [Viewer & Maintenance](/docs/operations/viewer-and-maintenance/): Read-only Viewer access and storage maintenance commands
