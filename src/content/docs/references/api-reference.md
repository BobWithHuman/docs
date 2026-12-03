---
title: API Reference
description: Summary of HTTP and gRPC endpoints exposed by the Collector, Generator, and Decision Module, plus interactive OpenAPI documentation locations.
---

## OpenAPI (Swagger UI)

Full request and response JSON schemas can be browsed and tested live via **`/swagger-ui`** (OpenAPI 3.1) on any running Collector instance:

- Enterprise internal Collector: `http://127.0.0.1:8080/swagger-ui`
- Personal (`withhuman-local`): `http://127.0.0.1:47380/swagger-ui`

## Endpoint Summary

### External Ingress (AgentGateway `:3000` → Collector `:8080`)

| Method & Path | Authentication | Purpose |
|---|---|---|
| `POST /v1/hooks/{Event}` | User key *(optional/required)* | Ingests standard Claude Code Hooks |
| `POST /v1/hooks/{agent}/{event}` | User key *(optional/required)* | Ingests Hooks from the 6 non-Claude Code agents (`codex`, `cursor`, `hermes`, `openclaw`, `copilot`, `antigravity`) |
| `POST /v1/clients/register` | None | Automatically registers device inventory and hardware serial during installer execution |
| `GET /healthz` | None | Service liveness check |
| `GET /version` | None | Returns engine, profile, schema, Hook API, and contract versions |

### Security Operations Admin API (`Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN`)

| Method & Path | Purpose |
|---|---|
| `GET /v1/admin/clients` · `DELETE /v1/admin/clients/{client_id}` | List or remove registered endpoints (URL-encode `/` in `client_id` as `%2F`) |
| `POST /v1/admin/clients/{client_id}/owner` | Assign or clear a device asset owner |
| `POST /v1/admin/clients/{client_id}/stop` | Enable or lift emergency device halt (kill switch) |
| `POST /v1/admin/users/{email}/keys` | Issue a user API key (`whk_...`) |
| `POST /v1/admin/keys/{key_id}/revoke` · `/v1/admin/users/{email}/revoke` | Revoke a single key or all keys belonging to a user |
| `POST /v1/admin/sessions/{session_id}/mark` · `/v1/admin/sessions/mark` | Record session triage status (single or bulk up to 1,000 sessions) |
| `POST /v1/admin/sources/distrust` | Register or remove a malicious file path, URL, or tool name in Untrusted Sources |
| `GET /v1/admin/sessions/{session_id}/calls/{seq}/evidence` | Retrieve per-call verdict evidence JSON (`withhuman.evidence/v1`) |

### Internal Services & AI Gateway Integration

| Service & Protocol | Path | Purpose |
|---|---|---|
| Collector (`:9000`, gRPC) | Envoy `extAuthz` `Check` | Validates cached verdicts for MCP `tools/call` traffic routed through AgentGateway |
| Generator (`:8081`, HTTP) | `POST /v1/events/{Event}` | Commits normalized Collector events to the execution graph |
| Generator (`:8081`, HTTP) | `GET /v1/sessions/{id}/cursor` | Recovers the last committed sequence cursor after Collector restart or cache eviction |
| Decision Module (`:8082`, HTTP) | `POST /v1/decide` | Runs first-pass and second-pass causal evaluation immediately after <span class="hook">PreToolUse</span> commit |

When `WITHHUMAN_INTERNAL_TOKEN` is configured, all internal service routes enforce header validation on `x-withhuman-internal`.

## Related Documentation

- [Architecture at a Glance](/docs/getting-started/architecture/)
- [Device Inventory & Keys](/docs/operations/inventory-and-keys/)
- [Triage & Evidence](/docs/operations/triage-and-evidence/)
- [Configuration](/docs/references/configuration/)
