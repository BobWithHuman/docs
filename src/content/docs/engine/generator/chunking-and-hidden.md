---
title: Chunking & Hidden Content
description: Rules for splitting tool outputs into Paragraph units, classifying local versus External Content origins, and detecting concealed prompt-injection payloads.
---

## Overview

Indirect Prompt Injection (IPI) typically enters through short embedded directives or visually hidden text inside tool outputs such as web pages, issue descriptions, or MCP responses. The Generator splits every <span class="hook">PostToolUse</span> output into <span class="node">Paragraph</span> units and runs origin-aware hidden-content detectors so the Decision Module can pinpoint the exact causal paragraph.

- **Input**: <span class="hook">PostToolUse</span> output text and content origin (`local` or `external`)
- **Output**: Ordered <span class="node">Paragraph</span> rows (0-based paragraph index, text, SHA-256 hash, hidden flag, and matched rule names)

## Origin Classification (Local vs. External Content)

Workspace source files edited directly by a developer and External Content rendered by browsers or document tools carry different concealment risks. The engine classifies tool output as **External Content** whenever any of the following conditions match:

| Category | External Content Classification Criteria |
|---|---|
| Web & MCP Tools | `WebFetch`, `WebSearch`, and all MCP tools |
| Network Shell Commands | `curl`, `wget`, `iwr`/`irm`, `gh api/issue/pr/release/gist/repo view`, plus any command configured in `WITHHUMAN_EXTERNAL_COMMANDS` |
| External & Third-Party Paths | Absolute paths outside the workspace and dependency directories (`node_modules`, `vendor`, `.venv`, `site-packages`, `Pods`, etc.) |
| Session Downloads | Files or directories downloaded earlier in the same session via `git clone`, `curl -o`, `wget`, and similar commands when read later |
| Rendered Documents | Local commands other than plain file-dump utilities (`cat`, `head`, etc.) whose stdout contains HTML or HTTP responses |

Workspace source files and ordinary local command outputs that do not match the criteria above are classified as **local**.

## Paragraph Chunking Rules

Only <span class="hook">PostToolUse</span> output text is split into <span class="node">Paragraph</span> rows (prompts and assistant messages remain intact on their own nodes). All length thresholds are measured in Unicode characters rather than bytes so multibyte scripts (such as Korean, Japanese, or Chinese) never split mid-character.

1. **Preserve atomic blocks**: Text is split on line breaks, while fenced code blocks (`` ``` ``, `~~~`), PEM certificate blocks, and line-wrapped Base64 blocks are kept intact without internal breaks.
2. **Merge short paragraphs**: If the preceding paragraph is shorter than 200 characters and combining it with the next paragraph stays within 600 characters, the two are joined with a newline. Markdown horizontal rules (`---`, `***`, `___`) never merge across boundaries so appended instructions stay isolated from preceding body text.
3. **Split oversized paragraphs**: Paragraphs exceeding 600 characters are flagged as oversized and split at whitespace or sentence boundaries. Protected spans — URLs, database connection strings, inline code, Markdown links, file paths, and hex dumps — are never cut in half.
4. **Content hashing**: Each <span class="node">Paragraph</span> stores the SHA-256 hash of its chunked text.

## Hidden-Content Detection

Hidden-content rules run across two scopes: **External Content only** and **Local & External combined**. Every <span class="node">Paragraph</span> overlapping a detected span is flagged as hidden along with the names of all matched rules.

| Scope | Category | Detection Targets |
|---|---|---|
| External Content Only | HTML Markup | HTML comments (`<!-- ... -->`), non-rendered tags (`template`/`noscript`), hidden inputs and attributes, metadata (`meta`, `ld+json`), hidden `iframe` elements, oversized `alt`/`data-*` attributes |
| External Content Only | CSS Visual Concealment | `display:none`, transparent or background-matched text colors, sub-`1px` font sizes, off-screen positioning, zero-dimension, clipped, or behind-layer hiding |
| External Content Only | SVG & VBA | SVG metadata (`desc`/`title`/`metadata`), VBA comments and hidden controls |
| Local & External Common | Invisible Unicode | Unicode tag characters (`U+E0000..E007F`), bidirectional control characters (Bidi), chained variation selectors, zero-width spaces/BOM, and NUL characters |
| Local & External Common | Documents, Images & Binaries | Image EXIF/XMP metadata, transparent/white/orphaned PDF text, Office hidden text, slide notes, and hidden sheets, embedded Base64 binaries, ZIP comments, and polyglots |
| Local & External Common | Filesystem & Network | NTFS Alternate Data Streams (ADS), extended attributes (`xattr`), resource forks, and DNS tunneling patterns (long encoded subdomains or TXT records) |

NUL characters (`U+0000`) are evaluated by hidden-content detection first and then sanitized to the replacement character (`U+FFFD`) immediately before PostgreSQL insertion.

## Key Configuration

| Environment Variable | Default | Description |
|---|---|---|
| `WITHHUMAN_EXTERNAL_COMMANDS` | None | Comma-separated list of additional shell commands classified as network External Content |

The paragraph merge threshold (200 characters) and maximum chunk length (600 characters) are fixed constants. See [Configuration](/docs/references/configuration/) for all engine settings.

## Related Documentation

- [Generator Overview](/docs/engine/generator/overview/)
- [Graph Model](/docs/engine/generator/graph-model/)
- [Token Index & Secret Masking](/docs/engine/generator/token-index-and-masking/)
- [Trace, Deviation & Second-Pass Check](/docs/engine/decision/trace-and-check/)
