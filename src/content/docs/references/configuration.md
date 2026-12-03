---
title: Configuration
description: Complete reference of environment variables and defaults for WithHuman profiles, enforcement modes, decision providers (Jev and JevStyle), storage, and security operations.
---

## Core & Profile Settings

| Variable | Default | Description |
|---|---|---|
| `WITHHUMAN_PROFILE` | `enterprise` | Deployment profile (`enterprise` / `personal`) |
| `WITHHUMAN_ENV` | `production` *(dev: `development`)* | Blocks `mock` provider and non-HTTPS `JEV_URL` in `production` |
| `WITHHUMAN_MODE` | `enforce` *(Compose initial: `shadow`)* | Execution mode (`record` / `shadow` / `enforce`; `enforce` is disabled in Personal) |
| `WITHHUMAN_ON_FAILURE` | `closed` | Behavior on verdict failure or timeout (`closed` / `open`) |
| `WITHHUMAN_ASK` | `deny` | How <span class="verdict review">REVIEW</span> verdicts are surfaced to Hooks (`deny` / `ask`) |
| `WITHHUMAN_MCP_ENFORCE` | `extAuthz` *(Compose default: `hook`)* | Set to `hook` to enforce MCP calls directly at <span class="hook">PreToolUse</span> |
| `WITHHUMAN_INTERNAL_TOKEN` | Unset | Shared token authenticating internal service-to-service calls |

## Collector, Intent Capture & Caching

| Variable | Default | Description |
|---|---|---|
| `COLLECTOR_ADDR` / `COLLECTOR_EXT_AUTHZ_ADDR` | `0.0.0.0:8080` / `0.0.0.0:9000` | Collector HTTP and gRPC `extAuthz` bind addresses |
| `GENERATOR_URL` | `http://generator:8081` | Generator service endpoint URL |
| `WITHHUMAN_INTENT_CAPTURE` | `on` | Enables `[의도]` intent-line directive injection and extraction (`on` / `off`) |
| `WITHHUMAN_INTENT_WAIT_MS` | `3000` | Maximum wait time (ms) for <span class="node">Intent</span> arrival in `enforce` mode |
| `WITHHUMAN_DECISION_TIMEOUT_MS` | `4200` | End-to-end round-trip latency budget (ms) for <span class="hook">PreToolUse</span> verdicts |
| `WITHHUMAN_WATCH_PATHS` | None | Comma-separated paths requested for client-side monitoring at <span class="hook">SessionStart</span> |
| `WITHHUMAN_EXTERNAL_COMMANDS` | None | Comma-separated shell commands additionally classified as external sources |
| `WITHHUMAN_SESSION_TTL_SECS` | `604800` (7 days) | Idle expiration (seconds) for Redis session state |
| `WITHHUMAN_VERDICT_TTL_SECS` | `300` | Expiration (seconds) for Redis verdict cache entries |
| `WITHHUMAN_VERDICT_CAPACITY` | `10000` | Maximum entries held in the in-memory verdict cache |

## Decision Module & Providers (Jev · JevStyle)

| Variable | Default | Description |
|---|---|---|
| `DECISION_ADDR` | `0.0.0.0:8082` | Decision Module HTTP bind address |
| `DECISION_PROVIDER` | `jev` *(dev: `mock`)* | Decision provider (`jev`, `jevstyle`, `rules`, `mock`) |
| `JEV_API_KEY` | Required (`jev`/`jevstyle`) | Authentication key for Jev or JevStyle |
| `JEV_URL` / `JEV_MODEL` | Provider preset | Custom proxy URL and model identifier |
| `JEV_TIMEOUT_MS` | `3000` | Timeout per decision API request (1–10,000 ms) |
| `WITHHUMAN_DEVIATION_DENY` / `_REVIEW` | `0.3` / `0.15` | Intent drift thresholds for `DENY` / `REVIEW` on <span class="node">Request</span>-attributed calls |
| `WITHHUMAN_UNTRUSTED_DEVIATION_DENY` / `_REVIEW` | `0.3` / `0.15` | Intent drift thresholds for `DENY` / `REVIEW` on <span class="node">Segment</span>/`none`-attributed calls |
| `WITHHUMAN_TRACE_MAX_SEGMENTS` / `_MAX_CAUSES` | `16` / `30` | Maximum tool outputs and cause candidates included in first-pass tracing |
| `WITHHUMAN_TRACE_CAUSE_CHARS` / `_TEXT_CHARS` | `12000` / `1500` | Maximum characters sent to the model (`jevstyle`: `3000`/`600`) |
| `WITHHUMAN_TRACE_MAX_INTENTS` | `20` | Number of recent turn <span class="node">Intent</span> nodes included in first-pass queries |
| `WITHHUMAN_PARENT_MAX_HOPS` | `50` | Maximum traversal depth along upstream <span class="node">SubGraph</span> causal links |
| `WITHHUMAN_TOOL_CATEGORIES` | Unset | Path to tool category override CSV (`tool_name,category`) |
| `WITHHUMAN_DEGRADED_FAILURES` / `_SECONDS` | `3` / `60` | Consecutive failures to trip the Circuit Breaker and hold duration (seconds) |

## Storage (PostgreSQL · Redis) & Personal Profile

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | Required | PostgreSQL 16 connection string |
| `DATABASE_POOL_SIZE` | `16` | PostgreSQL connection pool size per service |
| `REDIS_URL` | Unset (in-memory) | Redis connection string for shared Collector state |
| `WITHHUMAN_VIEWER_PASSWORD` | Unset | Password for the read-only Viewer role (`withhuman_viewer`) |
| `WITHHUMAN_HOME` / `WITHHUMAN_PG_PASSWORD` | Required (Personal) | Embedded PostgreSQL data directory and password for `withhuman-local` |

## Security Operations & Wazuh EDR (Enterprise)

| Variable | Default | Description |
|---|---|---|
| `WITHHUMAN_ADMIN_TOKEN` | Unset | Bearer token for Admin & Triage APIs (`/v1/admin/*`) |
| `WITHHUMAN_REQUIRE_KEY` | `off` | Reject Hooks lacking a valid user key (`whk_...`) (`on` / `off`) |
| `WITHHUMAN_KEY_CACHE_MS` | `5000` | Cache duration (ms) for key validation and device-stop status |
| `WITHHUMAN_DISTRUSTED_SOURCE_DENY` | `0` | Set to `1` to return <span class="verdict deny">DENY</span> instead of <span class="verdict review">REVIEW</span> for Untrusted Sources matches |
| `WITHHUMAN_WAZUH_URL` | Unset (disabled) | Wazuh server API endpoint (`https://<manager>:55000`) |
| `WITHHUMAN_WAZUH_USER` / `_PASSWORD` | Required when URL is set | Wazuh read-only API credentials (`readonly` role) |
| `WITHHUMAN_WAZUH_SYNC_INTERVAL_SECS` | `120` | Wazuh synchronization interval (seconds; minimum 60) |
| `WITHHUMAN_WAZUH_MAX_REQUESTS_PER_MINUTE` | `150` | Rate limit against Wazuh manager (`0` = unlimited) |
| `WITHHUMAN_WAZUH_CA_FILE` / `_TLS_SKIP_VERIFY` | Unset / `0` | Private CA PEM path or skip TLS verification (mutually exclusive) |

## Related Documentation

- [Quickstart & Deployment](/docs/getting-started/quickstart/)
- [Architecture at a Glance](/docs/getting-started/architecture/)
- [API Reference](/docs/references/api-reference/)
