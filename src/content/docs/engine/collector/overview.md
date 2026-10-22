---
title: Overview
description: Collector는 외부로부터 온 데이터를 엔진이 처리할 수 있도록 정규화하여 Generator에 전달합니다. 
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21). 기준 커밋에 없는 동작은 노션 설계(1020ver1)와 API 기본 명세서를 따르고 (예정)으로 표시합니다.
:::

## 정의

Collector는 [I/O](/docs/engine/io/overview/)를 거쳐 수신한 이벤트를 Generator가 노드로 생성할 수 있는 형태로 변환합니다. 처리하는 일은 아래 5가지로 나눌 수 있습니다. 

| 단계 | 처리 내용 | 페이지 | 상태 |
|---|---|---|---|
| 정규화 | 이벤트마다 `client_id`, `order`, `observed_at`을 부여하고, 누락된 값을 보완합니다. | [Normalization](/docs/engine/collector/normalization/) | 구현됨 |
| 시퀀싱 | 이벤트를 Sequence 단위로 묶고, `UserPromptSubmit`의 종류를 판별합니다. | [Sequencing](/docs/engine/collector/sequencing/) | 예정 |
| 청킹 | 외부 콘텐츠를 Paragraph 단위로 분할합니다. | [Chunking](/docs/engine/collector/chunking/) | 예정 |
| 플래그 부여 | Paragraph와 프롬프트에 판정용 플래그를 부여하고, Jev에 배경 질의를 송신합니다. | [Flagging](/docs/engine/collector/flagging/) | 예정 |
| 파일 출처 | 셸 명령을 해석해 파일 내용의 출처를 기록합니다. | [File Provenance](/docs/engine/collector/file-provenance/) | 예정 |

## 처리 흐름

<figure class="flow-figure not-content">
<svg viewBox="0 0 880 255" role="img" aria-labelledby="col-flow-title" xmlns="http://www.w3.org/2000/svg">
<title id="col-flow-title">Hook 이벤트가 Normalization, Sequencing, Chunking, Flagging, File Provenance를 거쳐 Generator로 전달됨. Flagging은 Jev에 배경 질의를 송신하고, Jev의 답은 PATCH로 Generator에 전달됨</title>
<style>
.c-box{fill:var(--sl-color-bg);stroke:var(--sl-color-gray-4);stroke-width:1}
.c-col{fill:var(--sl-color-accent-low);stroke:var(--sl-color-accent);stroke-width:1.5}
.c-step{fill:var(--sl-color-bg);stroke:var(--sl-color-accent);stroke-width:1}
.c-h{fill:var(--sl-color-white);font-size:13px;font-weight:700;text-anchor:middle}
.c-s{fill:var(--sl-color-gray-2);font-size:11px;text-anchor:middle}
.c-t{fill:var(--sl-color-white);font-size:11px}
.c-a{stroke:var(--sl-color-gray-2);stroke-width:1.5;fill:none}
.c-d{stroke:var(--sl-color-gray-3);stroke-width:1.5;fill:none;stroke-dasharray:5 4}
.c-mk{fill:var(--sl-color-gray-2)}
</style>
<defs><marker id="cmk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="c-mk"/></marker></defs>
<rect class="c-box" x="5" y="60" width="80" height="50" rx="8"/>
<text class="c-h" x="45" y="90">Hook</text>
<rect class="c-col" x="105" y="10" width="610" height="150" rx="10"/>
<text class="c-h" x="410" y="30">Collector</text>
<rect class="c-step" x="117" y="55" width="110" height="60" rx="6"/><text class="c-h" x="172" y="90">Normalization</text>
<rect class="c-step" x="237" y="55" width="110" height="60" rx="6"/><text class="c-h" x="292" y="90">Sequencing</text>
<rect class="c-step" x="357" y="55" width="110" height="60" rx="6"/><text class="c-h" x="412" y="90">Chunking</text>
<rect class="c-step" x="477" y="55" width="110" height="60" rx="6"/><text class="c-h" x="532" y="90">Flagging</text>
<rect class="c-step" x="597" y="55" width="110" height="60" rx="6"/><text class="c-h" x="652" y="82">File</text><text class="c-h" x="652" y="98">Provenance</text>
<text class="c-s" x="410" y="140">모든 이벤트 → 정규화·시퀀싱 / 외부 콘텐츠가 있는 이벤트 → 청킹·플래그 부여 / 셸 명령 → 파일 출처</text>
<rect class="c-box" x="775" y="60" width="100" height="50" rx="8"/>
<text class="c-h" x="825" y="90">Generator</text>
<rect class="c-box" x="486" y="200" width="92" height="45" rx="8"/>
<text class="c-h" x="532" y="227">Jev</text>
<line class="c-a" x1="85" y1="85" x2="115" y2="85" marker-end="url(#cmk)"/>
<line class="c-a" x1="227" y1="85" x2="235" y2="85" marker-end="url(#cmk)"/>
<line class="c-a" x1="347" y1="85" x2="355" y2="85" marker-end="url(#cmk)"/>
<line class="c-a" x1="467" y1="85" x2="475" y2="85" marker-end="url(#cmk)"/>
<line class="c-a" x1="587" y1="85" x2="595" y2="85" marker-end="url(#cmk)"/>
<line class="c-a" x1="707" y1="85" x2="773" y2="85" marker-end="url(#cmk)"/>
<text class="c-t" x="745" y="76" text-anchor="middle">/v1/events</text>
<line class="c-d" x1="532" y1="160" x2="532" y2="198" marker-end="url(#cmk)"/>
<text class="c-t" x="522" y="184" text-anchor="end">배경 질의 (응답 대기 없음)</text>
<path class="c-d" d="M578,222 L825,222 L825,112" marker-end="url(#cmk)"/>
<text class="c-t" x="592" y="214">답 → PATCH /v1/sessions/…</text>
</svg>
</figure>

### Jev 배경 질의와 `side_pending`

일부 플래그(지시 문단, 연속 요청)는 Jev에 질의해 정합니다. 이 질의를 배경 질의라고 하며, 처리 순서는 아래와 같습니다.

1. Flagging이 Jev에 질의를 송신합니다.
2. Collector는 Jev의 답을 대기하지 않고 이벤트를 Generator로 바로 전달합니다.
3. 이벤트를 전달하는 시점에 아직 답이 없는 질의는 `side_pending`에 담아 함께 전달합니다. 질의 대상은 문단이면 문단 해시(`hash`), 프롬프트면 프롬프트 순번(`order`)으로 표기합니다.
4. Jev의 답이 도착하면 Collector가 `PATCH`로 Generator에 전달하고, 해당 항목은 `side_pending`에서 제외됩니다.
5. 판정은 `side_pending`에 남은 질의의 답을 정해진 시간 안에서 대기합니다. → [Flagging → 배경 질의 대기](/docs/engine/collector/flagging/#배경-질의-대기)

`hash`와 `order`는 Collector가 직접 계산·부여하는 값입니다. 따라서 Generator가 노드를 생성해 노드 ID를 반환하기 전에도 Jev에 질의할 수 있습니다.

## 대상·입력·출력

| 항목 | 내용 |
|---|---|
| 대상 | 모든 Hook 이벤트. 그중 Paragraph로 분할하는 대상은 [Chunking → 대상](/docs/engine/collector/chunking/#대상) 참고 |
| 입력 | I/O가 전달한 이벤트 ([Event Schema](/docs/engine/io/event-schema/)) |
| 출력 | `POST /v1/events/{event}`: 공통 칸과 `payload`, `chunks`(Paragraph), `flags`, `side_pending` → [Generator](/docs/engine/generator/overview/)<br/>`PATCH /v1/sessions/{session_id}/…`: Jev 배경 질의의 답 (예정) |

## 저장 값

세션별로 아래 값을 메모리에 저장합니다. Collector가 재시작할 경우 초기화됩니다. 

| 값 | 용도 | 상태 |
|---|---|---|
| 다음 `order` | 세션 내부 순번 부여 | 구현됨 |
| 마지막 `cwd`, `prompt_id` | 값이 누락된 이벤트에 보완 → [Normalization](/docs/engine/collector/normalization/#누락-값-보완) | 구현됨 |
| 메시지 조각 | `MessageDisplay`의 `delta`를 `message_id`별로 병합 | 구현됨 |
| `tool_input` | `PreToolUse`의 인자를 `tool_use_id`별로 저장했다가 결과 이벤트에 보완 | 구현됨 |
| `side_pending` | 답이 도착하지 않은 Jev 배경 질의 목록 | 구현됨(필드만 있음). 값 채우기는 예정 |
| 판정 기록 | MCP 도구의 `Check`용 → [Egress](/docs/engine/io/egress/#판정-기록) | 구현됨 |
| 이전 사용자 프롬프트, 사용자 지정 문서, MCP 도구 설명, 종료되지 않은 시퀀스 | 시퀀싱·플래그 부여에 사용 | 예정 |

## 구현 상태

- 구현됨: 정규화, 메시지 조각 병합, `tool_input` 저장, Generator 전달
- 예정: 시퀀싱, 청킹, 플래그 부여(Jev 배경 질의 포함), 파일 출처, Jev 답 전달(`PATCH`)

## 논의사항

단계별 논의사항은 [Known Issues & Open Questions → Collector](/docs/appendix/known-issues/#collector)에 모아 두었습니다.
