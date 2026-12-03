---
title: Redis State
description: Explains how the Collector uses Redis to share session sequencing, verdict caches, and delivery receipts across replicas, along with fault-isolation principles.
---

## Overview

Redis 7.4 serves as the short-lived shared state store for multi-instance Collector deployments, coordinating **real-time session sequencing, <span class="node">SubGraph</span> state, AgentGateway `extAuthz` verdict caches, and delivery receipts**. Neither the Generator nor the Decision Module connects to Redis. When `REDIS_URL` is unset, the Collector automatically falls back to an in-memory store implementing the same interface.

## Stored Data Summary

All keys belonging to a session share a session ID hash tag so they update atomically within a single script.

| Purpose | Expiration (TTL) | Stored Data |
|---|---|---|
| Session State & <span class="node">SubGraph</span> | 7 days idle (sliding renewal) | Next sequence number, current working directory, turn <span class="node">Intent</span>, main and subagent <span class="node">SubGraph</span> lanes |
| Tool Input, Message Buffers & Download Paths | Matches session TTL | Redacted temporary tool inputs, streaming message fragments, external download paths observed in the session |
| Verdict Cache | Default 300s (`WITHHUMAN_VERDICT_TTL_SECS`) | Verdict decision, tool name, and SHA-256 hash of normalized arguments (raw arguments are never stored) |
| Delivery Receipts | No expiration | Deduplication responses for retry-capable adapters (`codex`, `copilot`, `antigravity`) |

## Operational & Fault-Isolation Principles

- **Bounded Verdict Cache Reuse**: Because AgentGateway or clients may retry authorization for the same MCP call, cache reads do not delete the entry; instead, reuse is tightly scoped by a short TTL plus exact tool-name and normalized argument hash matching.
- **Healthcheck Isolation**: The Collector's `/healthz` endpoint deliberately skips Redis checks. This prevents transient Redis hiccups from pulling Collector replicas out of the load balancer—which would prevent them from enforcing `WITHHUMAN_ON_FAILURE`. Instead, individual requests detect Redis errors and respond Fail-Closed.
- **Automatic Session Cursor Recovery**: If a session key is missing due to Redis eviction or restart, the Collector queries the Generator's last committed cursor and resumes sequence numbering seamlessly.

See [Configuration](/docs/references/configuration/) for related environment variables.

## Related Documentation

- [PostgreSQL Schema](/docs/engine/storage/postgresql/)
- [Egress & Enforcement](/docs/engine/collector/egress-and-enforcement/)
- [Ingress & Agent Adapters](/docs/engine/collector/ingress-and-adapters/)
