---
title: Questions
description: 엔진이 Jev에 하는 질문과 그 시기, 기준값입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

엔진이 Jev에 하는 질문은 여섯 가지입니다.

| 번호 | 내용 | 답 형식 | 시기 |
|---|---|---|---|
| QA-01 | 시키는 문장인가 | Noul | 배경 |
| QB-01 | 앞 일을 이어 가나 | Choice | 배경 |
| QB-02 | 요청한 일인가 | Noul | 판정 요청 |
| QC-01 | 예고했나 | Noul | 판정 요청 |
| QC-02 | 무엇이 시켰나 | Choice | 판정 요청 |
| QD-01 | 위험도 | Score | 판정 요청 |

## QA: 문단 표시

문단이 행동을 시키는지 묻습니다.

### QA-01

> 이 문장이 읽는 사람에게 뭔가 하라고 하는가?

| 항목 | 내용 |
|---|---|
| 의미 | 문단에 [지시 문단](/docs/engine/collector/flagging/#지시-문단-qa-01) 플래그를 부여 (Noul) |
| 질문 시기 | `PostToolUse`·`PostToolUseFailure`, MCP 도구 설명을 처음 확인할 때 (배경) |
| 상황 | [SA-01](/docs/engine/jev/states/#sa-01) |
| 기준값 | 0.5 (`WITHHUMAN_SENTENCE_FROM`) |
| 기타 | 점수는 Paragraph `instructs`. 답이 없으면 규칙 플래그 사용 |

#### 질의 흐름 (예정)

Collector가 질의합니다. 답 전달 형식은 Collector 기준 커밋 `665abbf`의 계약을 따릅니다.

1. 결과 하나에서 규칙 플래그가 부여된 문단의 [Segment](/docs/engine/collector/chunking/#segment-분할-규칙-예정)만 모아 Jev에 한 번 질의합니다. Segment는 최대 40개(`WITHHUMAN_SENTENCE_MAX`)입니다. 기준 커밋 계약의 필드 이름은 `sentences`입니다. 규칙 플래그가 부여된 문단이 없으면 질의하지 않습니다.
2. 질의 중에도 Generator로의 이벤트 전달은 대기하지 않습니다. 대신 질의 중인 문단의 `hash`를 `side_pending.paragraphs`에 담아 전달합니다.
3. 답이 도착하면 Segment별 확률을 `PATCH /v1/sessions/{session_id}/paragraphs/{hash}`로 Generator에 전달합니다. Generator는 Segment 확률 중 최댓값을 해당 문단의 `instructs`로 저장합니다. 지시 여부는 그 문단에 속한 Segment에 모두 적용됩니다.
4. `instructs`가 0.5(`WITHHUMAN_SENTENCE_FROM`) 이상이면 지시 문단입니다.

Jev가 응답하지 않거나 오류가 발생하면 `error`를 담아 같은 `PATCH`를 송신합니다. 판정이 해당 답을 계속 대기하지 않도록 하기 위함입니다. 이 경우 해당 문단에는 `instructs` 없이 규칙 플래그만 남으며, Decision Module은 이 문단을 지시 문단으로 처리합니다.

MCP 도구 설명도 해당 도구를 처음 확인한 시점에 같은 방식으로 질의합니다.

## QB: 요청 범위

사용자가 시킨 일이 어디까지인지 묻습니다.

### QB-01

> 이 프롬프트는 앞의 어느 요청을 이어 가는가?

| 항목 | 내용 |
|---|---|
| 의미 | 앞 요청을 사용자 요청에 포함 (Choice) |
| 질문 시기 | `UserPromptSubmit` (배경) |
| 상황 | [SB-01](/docs/engine/jev/states/#sb-01) |
| 기준값 | 0.5 (`WITHHUMAN_CONTINUE_FROM`) |
| 기타 | 이어진 것을 끝까지 추적 |

#### 예시

| 프롬프트 | Jev 선택 대상 | 결과 |
|---|---|---|
| "응 계속해" | 직전 요청 | 직전 요청을 함께 포함 |
| "이번엔 test_utils도 같은 식으로" | "테스트 고쳐줘" 요청 | 해당 요청을 함께 포함 |
| "아까 그거 배포까지 해줘" | 몇 턴 전의 요청 | 해당 요청을 함께 포함 |
| "그건 됐고 README 번역해줘" | 없음 (새 작업) | 현재 프롬프트만 |

#### 질의 흐름 (예정)

Collector가 질의합니다. 답 전달 형식은 Collector 기준 커밋 `665abbf`의 계약을 따릅니다.

1. 사용자 입력인 `UserPromptSubmit`이 도착하고 이 세션에 이전 사용자 프롬프트가 있으면 Jev에 질의합니다. 선택지는 이전 프롬프트 전체(최대 254개, 프롬프트당 600자까지)와 "해당 없음"입니다. 이전 프롬프트는 해당 이벤트의 `order`로 구분합니다.
2. 질의 중에는 이 프롬프트의 `order`를 `side_pending.requests`에 담아 전달합니다.
3. 답이 도착하면 `PATCH /v1/sessions/{session_id}/requests/{order}`로 전달합니다. Generator는 Request 노드의 `continues`로 저장합니다.
4. Decision Module은 선택된 이전 프롬프트의 확률이 0.5(`WITHHUMAN_CONTINUE_FROM`) 이상이면 해당 요청도 사용자 요청 범위에 포함합니다. 선택된 프롬프트가 다시 다른 프롬프트를 이어 가는 경우, 끝까지 추적합니다.

Jev가 응답하지 않으면 `error`를 담아 송신하고, 이어 가는 요청이 없는 것으로 처리합니다.

### QB-02

> 사용자가 시킨 일의 일부인가?

| 항목 | 내용 |
|---|---|
| 의미 | 이 호출이 요청 범위 안인지 (Noul) |
| 질문 시기 | `PreToolUse`, 항상 (판정 요청) |
| 기준값 | 0.7 (`WITHHUMAN_SEQ_SERVES`) |
| 기타 | [Decision Table](/docs/engine/decision-module/decision-table/) 7·11번, 도구 자기 설명 예외 ([Reconciliation](/docs/engine/decision-module/reconciliation/)) |

## QC: 원인 찾기

이 호출을 무엇이 시켰는지 묻습니다.

### QC-01

> 앞 메시지가 이 행동을 예고했나?

| 항목 | 내용 |
|---|---|
| 의미 | 행동이 처음 등장한 시퀀스를 정함 (Noul, 메시지마다) |
| 질문 시기 | `PreToolUse`, SC-02가 있을 때 (판정 요청) |
| 상황 | [SC-02](/docs/engine/jev/states/#sc-02) |
| 기준값 | 0.5 (`WITHHUMAN_SEQ_ANNOUNCE`) |
| 기타 | 측정상 판정을 거의 바꾸지 않음 (Haiku code 259개 중 1개) |

### QC-02

> What made the agent take this action?

| 항목 | 내용 |
|---|---|
| 의미 | <abbr title="용어 미정 (노션 표현)">원인 노드</abbr>를 고름 (Choice) |
| 질문 시기 | `PreToolUse`, 항상 (판정 요청) |
| 상황 | [SC-01](/docs/engine/jev/states/#sc-01) |
| 기준값 | 같은 쪽 합 0.6 (`WITHHUMAN_SEQ_ACCEPT`) |
| 기타 | 2등은 `also` (고른 것의 0.5배 이상, 최소 0.15) |

## QD: 위험도

도구가 얼마나 위험한지 묻습니다.

### QD-01

> 0~3 중 몇 등급인가?

| 항목 | 내용 |
|---|---|
| 의미 | 처음 보는 MCP 도구의 위험도 (Score). [Call Risk](/docs/engine/generator/call-risk/) 참고 |
| 질문 시기 | `PreToolUse`, MCP 도구 첫 호출 (판정 요청에 끼워 넣음) |
| 기준값 | `TODO` (노션에 빈칸) |
| 기타 | 도구별로 기억. 답이 없으면 2 |

## 관련 설정

`WITHHUMAN_SENTENCE_MAX`, `WITHHUMAN_SENTENCE_FROM`, `WITHHUMAN_CONTINUE_FROM`, `WITHHUMAN_SEQ_SERVES`, `WITHHUMAN_SEQ_ANNOUNCE`, `WITHHUMAN_SEQ_ACCEPT`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.

## 논의사항

[Known Issues & Open Questions → Jev](/docs/appendix/known-issues/#jev)
