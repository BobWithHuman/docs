---
title: Token Index & Secret Masking
description: Five-category token indexing, Pre-Storage & Pre-Transmission Redaction, real-time secret scrubbing, and batch Retroactive Redaction (backtrack-secrets).
---

## Overview

The Generator extracts external destinations and sensitive data from every event and indexes them as <span class="node">Token</span> records. This enables the Decision Module and Viewer to trace exactly which node first introduced a URL, account, or secret and where it flowed — while ensuring plaintext secrets are redacted prior to PostgreSQL storage and prior to transmission to external judging models (Pre-Storage & Pre-Transmission Redaction).

- **Input**: Raw event payloads and tool output text immediately prior to commit
- **Output**: <span class="node">Token</span> index and mention records, plus redacted event payloads and <span class="node">Paragraph</span> text safe for persistence

## Token Categories & Storage Representation

Tokens fall into **addresses** and **four sensitive categories (credentials, PII, financial data, and device identifiers)**. Addresses retain their raw value as the index key; sensitive categories store the SHA-256 hash of the normalized value as the key and a partially masked string as the display value.

| Category | Storage Representation | Representative Targets |
|---|---|---|
| Address (`address`) | Stored verbatim (database DSN passwords masked as `***`) | URLs, email addresses, IP addresses, file and UNC paths, DB DSNs, cloud ARNs, wallet and MAC addresses |
| Credential (`credential`) | SHA-256 key + first/last 4 chars visible (`head…tail`) | JWTs, API keys, passwords, PEM private keys |
| PII (`pii`) | SHA-256 key + format-specific masking | Resident registration numbers, passport numbers, driver's license numbers |
| Financial (`financial`) | SHA-256 key + checksum (Luhn/IBAN) and context validation before masking | Payment card numbers, bank account numbers, IBANs |
| Device Identifier (`device`) | SHA-256 key + checksum (Luhn/VIN) and context validation before masking | IMEI, IMSI, VIN |

### First-Origin Attribution (`user` · `agent` · `external`)

Every token records the origin that first introduced the value in the session to support asset flow tracking and accountability:

| Origin | Matching Events & Paragraphs |
|---|---|
| `user` | User prompts (<span class="hook">UserPromptSubmit</span>) |
| `agent` | Tool invocation arguments (<span class="hook">PreToolUse</span>), assistant messages (<span class="hook">MessageDisplay</span>), and <span class="node">Intent</span> |
| `external` | Tool execution results (<span class="hook">PostToolUse</span> · <span class="hook">PostToolUseFailure</span>) and External Content paragraphs |

Echoed call inputs inside tool outputs, as well as target executables and instruction files attached by the Bridge, are excluded from indexing so they are not misattributed to the agent.

## Pre-Storage Redaction & Retroactive Redaction

### 1. Pre-Storage Redaction

1. Extract all <span class="node">Token</span> records and secret candidates from the raw event first.
2. Mask both regex-matched secrets and values stored under sensitive JSON keys such as `api_key`, `password`, `token`, `authorization`, and `private_key` (values of 8 characters or fewer become `*`; longer values keep the first 4 and last 4 characters separated by `…`).
3. Scan the same event on word boundaries to mask any unlabeled duplicate occurrences of those secrets before writing to PostgreSQL.

### 2. Real-Time Retroactive Redaction

Passwords and generic API keys often require a surrounding label (such as `password: X`) to be recognized. If a user pastes an unlabeled value in an earlier prompt and the agent later passes that value inside a labeled tool argument, the earlier prompt could retain plaintext and the token's first origin could be misattributed to `agent`.

To close this gap, whenever a tracked secret (a password, API key, or JWT exceeding the minimum length threshold) is detected for the first time in a session, the Generator runs the following within the same commit transaction:

1. Query candidate earlier nodes and paragraphs in the same session using **only the masked prefix and suffix**, never sending the plaintext secret in a database query.
2. Scrub every matching plaintext occurrence in earlier stored records and correct the token's first-origin attribution (`user` or `external`).

### 3. Batch Retroactive Redaction (`backtrack-secrets`)

To scrub historical sessions already persisted in PostgreSQL, run `withhuman-generator backtrack-secrets` without service downtime. The command locates tracked tokens originally attributed to `agent`, retroactively masks earlier nodes and paragraphs, and corrects their first-origin metadata.

Token indexing and secret redaction are always enabled and cannot be disabled by configuration.

## Related Documentation

- [Generator Overview](/docs/engine/generator/overview/)
- [Chunking & Hidden Content](/docs/engine/generator/chunking-and-hidden/)
- [PostgreSQL Schema](/docs/engine/storage/postgresql/)
- [Viewer & Maintenance](/docs/operations/viewer-and-maintenance/)
