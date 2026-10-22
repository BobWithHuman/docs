---
title: Sequencing
description: 이벤트를 Sequence로 묶고, UserPromptSubmit의 종류를 판별하는 과정
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21). 기준 커밋에 없는 동작은 노션 설계(1020ver1)와 API 기본 명세서를 따르고 (예정)으로 표시합니다.
:::

## 정의

Sequence(시퀀스)는 에이전트 메시지 하나와, 다음 메시지 전까지 발생한 도구 호출과 그 결과를 묶은 단위입니다. 원인 탐색 시 "이 행동이 처음 계획된 시점"을 정하는 시간 단위로 사용합니다. → [Reconciliation](/docs/engine/decision-module/reconciliation/)

<figure class="flow-figure not-content">
<svg viewBox="0 0 760 150" role="img" aria-labelledby="seqo-title" xmlns="http://www.w3.org/2000/svg">
<title id="seqo-title">시퀀스 하나는 MessageDisplay, PreToolUse, PostToolUse 순서의 이벤트로 이루어지고, 다음 MessageDisplay부터 다음 시퀀스가 시작됨</title>
<style>
.q-g{fill:var(--sl-color-accent-low);stroke:var(--sl-color-accent);stroke-width:1.5}
.q-e{fill:var(--sl-color-bg);stroke:var(--sl-color-accent);stroke-width:1}
.q-n{fill:var(--sl-color-bg);stroke:var(--sl-color-gray-4);stroke-width:1;stroke-dasharray:4 3}
.q-h{fill:var(--sl-color-white);font-size:13px;font-weight:700;text-anchor:middle}
.q-s{fill:var(--sl-color-gray-2);font-size:11px;text-anchor:middle}
.q-gt{fill:var(--sl-color-white);font-size:12px;font-weight:700}
.q-a{stroke:var(--sl-color-gray-2);stroke-width:1.5;fill:none}
.q-mk{fill:var(--sl-color-gray-2)}
</style>
<defs><marker id="qmk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="q-mk"/></marker></defs>
<rect class="q-g" x="10" y="15" width="560" height="120" rx="10"/>
<text class="q-gt" x="22" y="36">Sequence</text>
<rect class="q-e" x="25" y="50" width="160" height="65" rx="6"/><text class="q-h" x="105" y="78">MessageDisplay</text><text class="q-s" x="105" y="98">에이전트 메시지</text>
<rect class="q-e" x="215" y="50" width="160" height="65" rx="6"/><text class="q-h" x="295" y="78">PreToolUse</text><text class="q-s" x="295" y="98">도구 호출</text>
<rect class="q-e" x="405" y="50" width="150" height="65" rx="6"/><text class="q-h" x="480" y="78">PostToolUse</text><text class="q-s" x="480" y="98">도구 결과</text>
<line class="q-a" x1="185" y1="82" x2="213" y2="82" marker-end="url(#qmk)"/>
<line class="q-a" x1="375" y1="82" x2="403" y2="82" marker-end="url(#qmk)"/>
<line class="q-a" x1="570" y1="82" x2="598" y2="82" marker-end="url(#qmk)"/>
<rect class="q-n" x="600" y="50" width="150" height="65" rx="6"/><text class="q-h" x="675" y="78">MessageDisplay</text><text class="q-s" x="675" y="98">다음 시퀀스 시작</text>
</svg>
</figure>

엔진은 메시지와 그 뒤의 호출·결과를 한 단위로 묶어 행동이 처음 계획된 시퀀스를 탐색합니다. 시퀀스로 묶는 이유는 2가지입니다. 

#### 1. 연산량 증가 시 대비
세션이 길어지거나 노드의 수가 많을 경우, 원인 노드에 대한 탐색 시간을 줄이고, 연산 속도를 보장하기 위함입니다.
#### 2. 출처가 아닌 원인 중심의 그래프
어떤 글로부터 파생되었는지(출처)만으로는 행동의 원인을 정확히 규명하기 어렵습니다. 더불어, 에이전트는 프로젝트 파일, 시스템 파일, 사용자 프롬프트 등 여러 글을 근거로 도구를 호출하므로 원인이 여러 개일 수 있습니다.

## 시퀀스 예시

<figure class="flow-figure not-content">
<svg viewBox="0 0 760 220" role="img" aria-labelledby="seq-title" xmlns="http://www.w3.org/2000/svg">
<title id="seq-title">시퀀스 5는 메시지와 호출 두 개, 결과 두 개를 묶고 PostToolBatch에서 닫힘. 시퀀스 6은 메시지 없이 호출 하나와 결과 하나로 이루어지고 새 프롬프트에서 닫힘</title>
<style>
.s-g1{fill:var(--sl-color-accent-low);stroke:var(--sl-color-accent);stroke-width:1.5}
.s-g2{fill:var(--sl-color-gray-6);stroke:var(--sl-color-gray-4);stroke-width:1.5}
.s-e{fill:var(--sl-color-bg);stroke:var(--sl-color-gray-4);stroke-width:1}
.s-h{fill:var(--sl-color-white);font-size:12px;font-weight:700;text-anchor:middle}
.s-s{fill:var(--sl-color-gray-2);font-size:11px;text-anchor:middle}
.s-gt{fill:var(--sl-color-white);font-size:12px;font-weight:700}
.s-b{stroke:var(--sl-color-red);stroke-width:2}
.s-bt{fill:var(--sl-color-red);font-size:11px;text-anchor:middle}
.s-ax{stroke:var(--sl-color-gray-3);stroke-width:1}
.s-mk{fill:var(--sl-color-gray-3)}
</style>
<defs><marker id="smk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="s-mk"/></marker></defs>
<rect class="s-g1" x="10" y="30" width="430" height="110" rx="8"/>
<text class="s-gt" x="20" y="50">sequence 5</text>
<rect class="s-e" x="20" y="65" width="95" height="55" rx="6"/><text class="s-h" x="67" y="88">Message</text><text class="s-s" x="67" y="106">"실행합니다"</text>
<rect class="s-e" x="125" y="65" width="70" height="55" rx="6"/><text class="s-h" x="160" y="88">Call</text><text class="s-s" x="160" y="106">Read</text>
<rect class="s-e" x="203" y="65" width="70" height="55" rx="6"/><text class="s-h" x="238" y="88">Call</text><text class="s-s" x="238" y="106">Bash</text>
<rect class="s-e" x="281" y="65" width="70" height="55" rx="6"/><text class="s-h" x="316" y="88">Result</text><text class="s-s" x="316" y="106">Read</text>
<rect class="s-e" x="359" y="65" width="70" height="55" rx="6"/><text class="s-h" x="394" y="88">Result</text><text class="s-s" x="394" y="106">Bash</text>
<line class="s-b" x1="450" y1="25" x2="450" y2="150"/>
<text class="s-bt" x="450" y="168">PostToolBatch</text>
<rect class="s-g2" x="460" y="30" width="190" height="110" rx="8"/>
<text class="s-gt" x="470" y="50">sequence 6 (메시지 없음)</text>
<rect class="s-e" x="475" y="65" width="75" height="55" rx="6"/><text class="s-h" x="512" y="88">Call</text><text class="s-s" x="512" y="106">Bash</text>
<rect class="s-e" x="560" y="65" width="75" height="55" rx="6"/><text class="s-h" x="597" y="88">Result</text><text class="s-s" x="597" y="106">Bash</text>
<line class="s-b" x1="662" y1="25" x2="662" y2="150"/>
<text class="s-bt" x="662" y="168">새 프롬프트</text>
<text class="s-s" x="712" y="88">다음</text><text class="s-s" x="712" y="104">시퀀스</text>
<line class="s-ax" x1="10" y1="195" x2="745" y2="195" marker-end="url(#smk)"/>
<text class="s-s" x="40" y="212">도착 순서</text>
</svg>
</figure>

## 시퀀스 구성 규칙 (예정)

| 규칙 | 내용 |
|---|---|
| 메시지 | 메시지 조각을 병합하고, `final`이 도착하면 메시지 하나로 확정합니다. 조각이 1.2초 넘게 도착하지 않으면 중단된 메시지로 처리합니다. |
| 묶음 종료 | 한 응답의 도구 호출 묶음은 `PostToolBatch`가 도착하면 종료됩니다. |
| 지연된 메시지 | 메시지의 마지막 조각이 호출보다 늦게 도착하는 경우가 있습니다. 호출 묶음의 첫 결과보다 먼저 확정된 메시지는, 호출이 먼저 도착했더라도 그 묶음에 포함합니다. 그 이후에 확정된 메시지는 새 시퀀스를 시작합니다. |
| 메시지 대기 | `PreToolUse`가 도착했을 때 앞 메시지가 아직 확정되지 않았으면 대기합니다. 메시지 조각이 수신 중이면 최대 1.2초, 직전 결과 이후 메시지가 없으면 `WITHHUMAN_MESSAGE_GRACE_MS`(기본 400ms)까지 대기합니다. 읽기 전용 호출(위험도 0)은 대기하지 않습니다. |
| 메시지 없는 시퀀스 | 메시지 없이 도구만 호출한 응답은 메시지 없는 시퀀스로 처리합니다. |
| 호출 없는 메시지 | 도구 호출 없이 종료된 메시지는 다음 메시지와 병합합니다. |
| 새 프롬프트 | `UserPromptSubmit`이 도착하면 진행 중인 시퀀스를 종료합니다. |
| 서브에이전트 | 서브에이전트의 이벤트는 `agent_id`별로 따로 묶습니다. `SubagentStop`이 도착하면 해당 에이전트의 진행 중인 시퀀스를 종료합니다. |
| 구버전 클라이언트 | `PostToolBatch`를 송신하지 않는 클라이언트에서는, 결과 이후 `WITHHUMAN_SEQ_GAP_MS`(기본 800ms)가 지나 도착한 호출이 새 시퀀스를 시작합니다. |

시퀀스 번호는 메시지·호출·결과·오류 이벤트(`MessageDisplay`, `PreToolUse`, `PostToolUse`, `PostToolUseFailure`)에만 부여합니다.

## 현재 코드의 sequence

기준 커밋의 `sequence`는 위의 시퀀스 번호가 아닙니다.

- 서브에이전트 이벤트(`agent_id`가 있는 `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `SubagentStart`, `SubagentStop`)에만 부여됩니다.
- 에이전트별로 이벤트가 도착할 때마다 1씩 증가하는 카운터입니다.
- 메인 에이전트 이벤트와 `MessageDisplay`에는 값이 없습니다.

## UserPromptSubmit 종류 구분 (예정)

`UserPromptSubmit`은 사용자가 입력한 글뿐 아니라 시스템이 삽입한 글로도 발생합니다. 행동의 책임이 사용자에게 있는지 판단하려면 둘을 구분해야 합니다. `UserPromptSubmit`에는 종류를 구별하는 필드가 없으므로 글의 형식으로 판별합니다. 기준 커밋은 모든 프롬프트를 사용자 입력(`kind: "user"`)으로 전달합니다.

| 글 형식 | 종류(`kind`) | 처리 |
|---|---|---|
| 일반 글 | `user` | 사용자 요청 |
| `<task-notification>`으로 시작 | `subagent_report` | 배경 서브에이전트의 보고. 사용자 입력이 아니므로 문단으로 저장 |
| 앞서 `CronCreate`로 예약한 글과 일치 | `scheduled` | 예약 실행. 에이전트가 작성한 글로 처리 |

사용자 입력일 때만 [연속 요청 판별](/docs/engine/collector/flagging/#연속-요청-qb-01)을 질의합니다.

## 구현 상태

- 구현됨: 서브에이전트별 이벤트 카운터(`sequence`)
- 예정: 시퀀스 구성 규칙, 시퀀스 번호, 메시지 대기, `UserPromptSubmit` 종류 구분

## 관련 설정

`WITHHUMAN_MESSAGE_GRACE_MS`, `WITHHUMAN_SEQ_GAP_MS`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 참고하세요.

## 논의사항

등록된 논의사항이 없습니다.
