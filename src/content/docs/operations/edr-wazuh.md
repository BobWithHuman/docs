---
title: EDR Integration (Wazuh)
description: Sync corporate endpoint inventories and process snapshots from Wazuh EDR, reconcile them against WithHuman devices, and detect Unprotected Agents (Shadow AI).
---

<div class="ops-intro not-content">
  <div class="ops-intro-head">
    <span class="qs-pill blue">Enterprise Only</span>
    <span class="ops-intro-title">Why Integrate with EDR?</span>
  </div>
  <dl class="ops-intro-list">
    <dt>The Problem</dt>
    <dd>On its own, WithHuman only sees <strong>devices where a Hook is already installed</strong>. It cannot determine how many corporate endpoints lack Hooks altogether, or whether developers are running AI coding agents outside WithHuman's protection.</dd>
    <dt>Capabilities</dt>
    <dd>Periodically pull <strong>endpoint inventories, hardware serials, and running process snapshots from your existing EDR</strong>. Cross-referencing this data against WithHuman's device registry (<code>clients</code>) lets the Viewer highlight both ① <strong>endpoints missing Hooks</strong> and ② <strong>exact intervals when Unprotected Agents (Shadow AI) executed without Hook coverage</strong>.</dd>
    <dt>Supported EDRs</dt>
    <dd>Built-in support currently targets open-source <strong>Wazuh</strong>. Storage tables (<code>edr_devices</code> and <code>edr_sightings</code>) and device matching logic are vendor-agnostic, allowing additional EDR adapters to plug into the same data model.</dd>
  </dl>
</div>

## Configuring Wazuh Integration

Wazuh integration requires zero per-endpoint configuration: the **Generator polls the central Wazuh Manager API (`https://<manager>:55000`) directly**. Configure it once in your server deployment regardless of endpoint operating systems.

📍 Before enabling sync, create a read-only API account on your Wazuh Manager (built-in `readonly` role) with `agent:read` and `syscollector:read` permissions.

### Docker Compose Configuration

Add the Wazuh connection parameters to `.env` and restart the stack:

```dotenv
# .env
WITHHUMAN_WAZUH_URL=https://wazuh.example.com:55000
WITHHUMAN_WAZUH_USER=withhuman
WITHHUMAN_WAZUH_PASSWORD=replace-with-readonly-api-password
# Optional: sync interval (seconds) and rate limit (requests/minute)
WITHHUMAN_WAZUH_SYNC_INTERVAL_SECS=120
WITHHUMAN_WAZUH_MAX_REQUESTS_PER_MINUTE=150
```

If your Wazuh Manager uses an internal CA or self-signed certificate, mount the PEM bundle into the Generator container via `compose.override.yaml` and set `WITHHUMAN_WAZUH_CA_FILE=/etc/withhuman/wazuh/ca.pem`:

```yaml
# compose.override.yaml (for private CA or self-signed certificates)
services:
  generator:
    volumes:
      - ./wazuh-ca.pem:/etc/withhuman/wazuh/ca.pem:ro
```

Apply the configuration and verify synchronization in the Generator logs:

```bash
docker compose up --detach --wait
docker compose logs -f generator
```

### Kubernetes (Helm) Configuration

For cluster deployments, enable `generator.wazuh` in `deploy/k8s/withhuman/values.yaml` and populate the `wazuh-password` (and optionally `wazuh-ca`) keys in your Kubernetes Secret:

```yaml
generator:
  wazuh:
    url: "https://wazuh.example.com:55000"
    user: "withhuman"
    syncIntervalSecs: 120
    maxRequestsPerMinute: 150
    caFromSecret: false    # Set true to verify TLS against wazuh-ca PEM in the Secret
    tlsSkipVerify: false   # Mutually exclusive with caFromSecret
```

### Environment Variable Reference

| Variable | Default | Description |
|---|---|---|
| `WITHHUMAN_WAZUH_URL` | Empty (disabled) | Wazuh Manager API URL (`https://<manager>:55000`) |
| `WITHHUMAN_WAZUH_USER` · `WITHHUMAN_WAZUH_PASSWORD` | Required when URL is set | Read-only Wazuh API credentials |
| `WITHHUMAN_WAZUH_SYNC_INTERVAL_SECS` | `120` | Sync interval in seconds (minimum `60`) |
| `WITHHUMAN_WAZUH_MAX_REQUESTS_PER_MINUTE` | `150` | Request rate limit against the Wazuh Manager (Wazuh default limit is 300/min; `0` disables throttling) |
| `WITHHUMAN_WAZUH_CA_FILE` | Empty (public CAs) | Container path to a private CA or self-signed certificate PEM file |
| `WITHHUMAN_WAZUH_TLS_SKIP_VERIFY` | `0` | Set to `1` to skip TLS verification (cannot be combined with `WITHHUMAN_WAZUH_CA_FILE`) |

In multi-replica Generator clusters, only one instance runs a sync cycle at a time. If a sync fails, existing records are preserved and retried on the next interval.

---

## How Synced Endpoint Data Is Used

### Reconciling EDR Endpoints with WithHuman Clients (`clients`)

The Generator writes the Wazuh endpoint snapshot into `edr_devices`, reconciles each record against WithHuman's `clients` table, and links `clients.edr_agent_id` and `clients.edr_status`.

- **Hardware serial priority**: Whenever both records contain valid serial numbers, they match **only** if a serial matches. Clients report both their motherboard/platform serial (`serial`) and auxiliary serials (`other_serials`: Windows BIOS and Linux system serials); any single match succeeds. Placeholder firmware strings such as `To Be Filled By O.E.M.` are treated as absent.
- **Hostname fallback**: Only when at least one side lacks a valid serial does the engine fall back to comparing normalized hostnames with case and domain suffixes stripped (e.g., `Mac-1.local` → `mac-1`).

### Detecting AI Coding Agents on Endpoints

Process and package inventories collected by Wazuh Syscollector are inspected to detect **6 supported AI coding agents**:

- **Running processes first**: Matches agent binaries (`claude`, `codex`, `cursor-agent`, `agy`, `openclaw`, etc.), native installation paths, npm invocation paths, and Cursor editor binaries. Standard desktop chat apps (`Claude`, `Claude Helper`) and OS helper processes (`CursorUIViewService`, `libxcursor`) are excluded to prevent false positives.
- **Installed packages fallback**: Even if an agent is not running during a scan, detecting it in the installed package list records it in `edr_devices.agent` (with `running_at` left `NULL`).

---

## Storage Tables & Per-OS Collection Limits

| Table | Stored Data & Retention Policy |
|---|---|
| `edr_devices` | Latest fleet-wide endpoint snapshot from EDR (`agent_id`, `name`, `os`, `status`, `serial`, `agent`, `running_at`, `synced_at`). Endpoints removed from EDR are pruned on the next sync. |
| `edr_sightings` | Historical scan records of actively running AI coding agents (`agent_id`, `running_at`, `agent`, `command`). Preserved even if an endpoint leaves EDR; **records older than 30 days are automatically purged**. |

The Viewer correlates `edr_sightings` execution timestamps against each device's Hook session timeline to surface **intervals where an AI coding agent ran without Hook protection (Shadow AI)**.

### Per-OS Command-Line Collection Limits

Wazuh Syscollector collects process snapshots roughly once per hour by default, and command-line visibility varies by operating system:

| OS | `edr_sightings.command` Coverage | Notes |
|---|---|---|
| **Linux** | Full executable path and arguments (up to 1,000 chars) | Captures complete commands such as `claude -p ...` and `codex exec ...` |
| **Windows** | Executable path only | Command-line arguments are not included |
| **macOS** | Process name only (`command` is `NULL`) | Claude Code or Codex launched via npm (`node`) may not appear in running process scans |

---

## Next Steps

- [Device Inventory & Keys](/docs/operations/inventory-and-keys/): Automatic client registration, per-user keys, and Emergency Device Stop
- [Viewer & Maintenance](/docs/operations/viewer-and-maintenance/): Viewer connectivity and PostgreSQL maintenance commands
- [Configuration](/docs/references/configuration/): Complete environment variable reference
