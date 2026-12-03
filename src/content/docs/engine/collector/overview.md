---
title: Overview
description: Role, I/O boundaries, processing pipeline, and core configuration of the Collector service.
---

## Overview

The Collector is the ingress and mediation layer of the WithHuman engine. It receives heterogeneous Hook events from coding agents, **normalizes them into a canonical internal format**, and **captures and anchors the agent's declared user <span class="node">Intent</span> prior to tool execution** before forwarding events to the Generator. Once the Decision Module returns a verdict, the Collector translates that verdict into the response protocol expected by the agent Hook or AgentGateway.

| Boundary | Responsibilities |
|---|---|
| HTTP Ingress | Hook API (`/v1/hooks/*`), device registration (`/v1/clients/register`), Admin API (`/v1/admin/*`), `/healthz`, `/version` |
| gRPC Ingress | `extAuthz` authorization server for AgentGateway |
| Internal Egress | Forwards normalized events to the Generator; delegates cursor recovery, inventory, and key validation |
| State Store | Maintains session ordering, verdict cache, and delivery receipts (Redis or local in-memory fallback) |

## Processing Pipeline

Every incoming request moves through four stages inside the Collector:

| Stage | Responsibility | Reference |
|---|---|---|
| 1. Auth & Device Stop | Validate user API keys and immediately block <span class="hook">PreToolUse</span> calls from revoked keys or stopped devices | [Ingress & Agent Adapters](/docs/engine/collector/ingress-and-adapters/) |
| 2. Adapter Translation | Convert Hooks and tool names from 6 non-Claude Code agents into Claude Code's canonical schema | [Ingress & Agent Adapters](/docs/engine/collector/ingress-and-adapters/) |
| 3. Normalization & Intent Capture | Assign sequence numbers and <span class="node">SubGraph</span> IDs, merge <span class="hook">MessageDisplay</span> chunks, extract the `[의도]` (intent) line, and classify external origins | [Intent Capture](/docs/engine/collector/intent-capture/) |
| 4. Verdict Delivery | Await Decision Module verdicts, populate the verdict cache, and enforce execution mode and Fail-Closed policies | [Egress & Enforcement](/docs/engine/collector/egress-and-enforcement/) |

### End-to-End Request Flow

1. The endpoint Bridge sends a Hook event (such as `POST /v1/hooks/PreToolUse`).
2. Auth middleware verifies the user API key and checks Emergency Device Stop status.
3. The normalizer atomically assigns a session sequence number and <span class="node">SubGraph</span> ID, attaches the turn's <span class="node">Intent</span>, and forwards the event to the Generator.
4. After the Generator commits the graph and returns the Decision Module's verdict, the Collector writes the verdict cache and responds to the Hook according to the active execution mode and failure policy.

## Key Configuration

| Environment Variable | Default | Description |
|---|---|---|
| `COLLECTOR_ADDR` | `0.0.0.0:8080` | HTTP listen address |
| `COLLECTOR_EXT_AUTHZ_ADDR` | `0.0.0.0:9000` | gRPC `extAuthz` listen address |
| `GENERATOR_URL` | `http://generator:8081` | Upstream Generator service URL |
| `WITHHUMAN_MODE` | `enforce` *(Docker Compose default: `shadow`)* | Enforcement mode (`record`, `shadow`, `enforce`) |
| `WITHHUMAN_DECISION_TIMEOUT_MS` | `4200` | Wait budget (ms) for <span class="hook">PreToolUse</span> verdicts |
| `REDIS_URL` | Unset (local memory) | Redis connection URL for shared state |

See [Configuration](/docs/references/configuration/) for the full environment variable reference.

## Related Documentation

- [Ingress & Agent Adapters](/docs/engine/collector/ingress-and-adapters/)
- [Intent Capture](/docs/engine/collector/intent-capture/)
- [Egress & Enforcement](/docs/engine/collector/egress-and-enforcement/)
- [Redis State](/docs/engine/storage/redis/)
- [API Reference](/docs/references/api-reference/)
