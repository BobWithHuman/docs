---
title: Ingress
description: Hook 이벤트와 MCP 요청이 엔진에 input 되는 지점
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21)
:::

## 정의

Ingress는 바깥의 요청이 엔진에 들어오는 경로입니다. 들어오는 것은 두 종류로, 모두 AI Gateway를 거쳐 Collector로 들어옵니다. 

| 종류 | 보내는 쪽 | 프로토콜 | 받는 곳 |
|---|---|---|---|
| Hook 이벤트 | 각 AI Agent의 Hook 스크립트 (AI Gateway 경유) | HTTP/JSON, `POST /v1/hooks/{event}` | Collector Server `:8080` |
| MCP 허용 여부 질의 (예정) | AI Gateway extAuthz | gRPC, `envoy.service.auth.v3.Authorization/Check` | Collector Server `:9000` |

엔진 내 서버 간 통신은 모두 HTTP/JSON이고, gRPC는 `Check` 하나뿐입니다. 현재 코드에는 Collector의 HTTP 서버(`COLLECTOR_ADDR`, 기본 `0.0.0.0:8080`)만 있고, `Check` 서버는 계약(`crates/contracts/src/ext_authz.rs`)만 정의되어 있습니다. 서버 간 API는 [API Reference](/docs/appendix/api-reference/)를 참고하세요.

## Input 경로

<figure class="flow-figure not-content">
<svg viewBox="0 0 760 300" role="img" aria-labelledby="ingress-flow-title" xmlns="http://www.w3.org/2000/svg">
<title id="ingress-flow-title">Hook 이벤트는 AI Gateway를 거쳐 Collector :8080으로, MCP 요청은 AI Gateway가 Collector :9000에 Check를 보낸 뒤 허용되면 MCP 서버로 전달</title>
<style>
.g-box{fill:var(--sl-color-bg);stroke:var(--sl-color-gray-4);stroke-width:1}
.g-eng{fill:var(--sl-color-accent-low);stroke:var(--sl-color-accent);stroke-width:1.5}
.g-port{fill:var(--sl-color-bg);stroke:var(--sl-color-accent);stroke-width:1}
.g-h{fill:var(--sl-color-white);font-size:14px;font-weight:700;text-anchor:middle}
.g-s{fill:var(--sl-color-gray-2);font-size:12px;text-anchor:middle}
.g-t{fill:var(--sl-color-white);font-size:12px}
.g-c{fill:var(--sl-color-gray-3);font-size:11px}
.g-a{stroke:var(--sl-color-gray-2);stroke-width:1.5;fill:none}
.g-mk{fill:var(--sl-color-gray-2)}
</style>
<defs><marker id="gmk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="g-mk"/></marker></defs>
<rect class="g-box" x="10" y="30" width="150" height="160" rx="8"/>
<text class="g-h" x="85" y="102">AI Agent</text>
<text class="g-s" x="85" y="122">Hook 스크립트</text>
<rect class="g-box" x="295" y="30" width="150" height="160" rx="8"/>
<text class="g-h" x="370" y="114">AI Gateway</text>
<rect class="g-eng" x="575" y="10" width="175" height="200" rx="8"/>
<text class="g-h" x="662" y="34">Collector</text>
<rect class="g-port" x="590" y="50" width="145" height="50" rx="6"/>
<text class="g-h" x="662" y="80">:8080</text>
<rect class="g-port" x="590" y="130" width="145" height="50" rx="6"/>
<text class="g-h" x="662" y="160">:9000</text>
<rect class="g-box" x="295" y="240" width="150" height="50" rx="8"/>
<text class="g-h" x="370" y="270">MCP 서버</text>
<line class="g-a" x1="160" y1="75" x2="293" y2="75" marker-end="url(#gmk)"/>
<text class="g-t" x="170" y="66">① Hook 이벤트</text>
<line class="g-a" x1="445" y1="75" x2="588" y2="75" marker-end="url(#gmk)"/>
<text class="g-t" x="455" y="66">HTTP POST</text>
<text class="g-c" x="455" y="92">/v1/hooks/{event}</text>
<line class="g-a" x1="160" y1="155" x2="293" y2="155" marker-end="url(#gmk)"/>
<text class="g-t" x="170" y="146">② MCP 요청</text>
<text class="g-c" x="170" y="172">tools/call</text>
<line class="g-a" x1="445" y1="155" x2="588" y2="155" marker-end="url(#gmk)"/>
<text class="g-t" x="455" y="146">Check (gRPC)</text>
<text class="g-c" x="455" y="172">허용 여부 질의</text>
<line class="g-a" x1="370" y1="190" x2="370" y2="238" marker-end="url(#gmk)"/>
<text class="g-t" x="380" y="220">허용이면 전달</text>
</svg>
</figure>

## 요청 헤더

Hook 요청에는 본문 외에 아래 헤더를 읽습니다.

| 헤더 | 붙이는 쪽 | 쓰임 |
|---|---|---|
| `Content-Type: application/json` | Hook 스크립트 | 없으면 415, 본문이 JSON이 아니면 400으로 거절 |
| `X-WithHuman-Repo` | Hook 스크립트 | 작업 폴더의 git remote. 프롬프트의 `#12`가 어느 저장소의 이슈인지 정할 때 씀. Collector가 `meta.repo`로 넘김 |
| `X-WithHuman-Client` | 정해지지 않음 <span data-status="collector-client-source"></span> | 현재 코드는 이 값을 `client_id`로 넘김. 실사용 때의 출처는 [Normalization → client_id](/docs/engine/collector/normalization/#client_id)를 보세요 |

## 요청 예시

Hook 스크립트가 Collector로 보내는 `PreToolUse` 요청입니다. 경로의 이벤트 이름은 Hook 이벤트 이름(`PreToolUse`, `PostToolUse` 등)을 그대로 씁니다.

```bash title="PreToolUse 요청"
curl -X POST http://localhost:8080/v1/hooks/PreToolUse \
  -H 'Content-Type: application/json' \
  -H 'X-WithHuman-Repo: https://github.com/acme/app.git' \
  -H 'X-WithHuman-Client: dev-mac-01' \
  -d '{
    "session_id": "8e789b84",
    "cwd": "/app",
    "hook_event_name": "PreToolUse",
    "tool_name": "Bash",
    "tool_input": { "command": "npm install" },
    "tool_use_id": "toolu_01"
  }'
```

요청이 형식에 맞지 않으면 Collector는 이벤트를 처리하지 않고 아래처럼 응답합니다.

```json title="415 Unsupported Media Type (Content-Type이 application/json이 아님)"
{ "error": "unsupported_media_type" }
```

```json title="400 Bad Request (JSON 문법 오류 또는 필수 필드 누락)"
{ "error": "invalid_json" }
```

정상 처리된 요청의 응답은 [Egress](/docs/engine/io/egress/)를 참고하세요.

## 제약 조건

### fail-open

Hook은 5초 안에 엔진의 답이 없으면 호출을 통과시킵니다. 네트워크 지연 등으로 보안 판정이 늦어져도 에이전트 작업이 멈추지 않게 하기 위해서입니다.

Collector도 Generator에서 판정을 받지 못한 경우를 같은 방향으로 처리합니다. `PreToolUse`에서 Generator가 실패하거나, 시간을 넘기거나, 판정이 빠진 응답을 주면 `WITHHUMAN_ON_FAILURE`를 따릅니다.

| 값 | 판정을 받지 못했을 때 (`PreToolUse`) |
|---|---|
| `open` (기본) | 빈 응답(200). 통과 |
| `closed` | `permissionDecision: deny`. 거부 문구에는 오류 내용이 들어감 |

`PreToolUse`가 아닌 이벤트에서 Generator가 실패하면 Collector는 재시도하지 않고 502(`generator_unavailable`)를 돌려줍니다.

### 판정 시간 배분

Collector는 Generator의 응답을 이벤트마다 최대 **4200ms**(`WITHHUMAN_DECISION_TIMEOUT_MS`) 기다립니다. `PreToolUse`에서는 같은 값을 `deadline_ms`로 Generator에 넘깁니다.

| 구간 | 시간 | 하는 일 |
|---|---|---|
| Generator 응답 대기 | 최대 4200ms | Collector가 판정을 기다리는 전체 시간 |
| 메시지 대기 (예정) | 기본 400ms, 최대 1.2초 | 이 호출을 예고한 에이전트 메시지의 마지막 조각을 기다림. 읽기 전용 호출(위험도 0)은 기다리지 않음 → [Sequencing](/docs/engine/collector/sequencing/) |
| Jev 응답 (예정) | 최대 3초, 판정당 1회. 남은 시간(`deadline_ms`)을 넘지 않음 | 원인 질문 → [Jev Query](/docs/engine/decision-module/jev-query/) |

- Decision Module은 `deadline_ms` 안에 Jev 답이 없으면 원인을 `UNRESOLVED`로 두고 판정합니다(예정).
- 배경 질문(지시 문단 판별, 연속 요청 판별)의 답은 판정 때 Jev 몫 3초를 남기는 범위에서만 기다립니다(예정).

## 구현 상태

- 구현됨: Collector HTTP 수신(`:8080`), 요청 형식 검사(400/415), `X-WithHuman-Repo`·`X-WithHuman-Client` 읽기, Generator 응답 대기(4200ms), `PreToolUse` 실패 처리(`open`/`closed`)
- 예정: gRPC `Check` 서버(`:9000`), AI Gateway → Collector 단일 진입점, 메시지 대기
- 미정: 실패·타임아웃·재시도·중복 요청 처리 정책 <span data-status="io-failure-policy"></span>. 서버가 나뉘어 네트워크 호출이 늘어도 5초 안에 들어와야 함

## 관련 설정

`WITHHUMAN_ON_FAILURE`, `WITHHUMAN_DECISION_TIMEOUT_MS`, `COLLECTOR_ADDR`, `GENERATOR_URL`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.

## 논의사항

[Known Issues & Open Questions → Ingress](/docs/appendix/known-issues/#ingress)
