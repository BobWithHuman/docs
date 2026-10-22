---
title: Flagging
description: 각 데이터에 판정용 플래그를 부여하는 과정으로, 규칙으로 즉시 부여하는 플래그와 Jev 배경 질의로 부여하는 플래그가 있습니다.
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21). 기준 커밋에 없는 동작은 노션 설계(1020ver1)와 API 기본 명세서를 따르고 (예정)으로 표시합니다.
:::

## 정의

Flagging은 [Chunking](/docs/engine/collector/chunking/)으로 생성한 문단과 사용자 프롬프트에 판정용 플래그를 부여하는 단계입니다. 판정 시점(`PreToolUse`)에는 4200ms만 사용할 수 있으므로, 미리 확인할 수 있는 정보는 이벤트 수신 시점에 부여해 둡니다.

## 플래그 목록

플래그는 작성 주체, 출처, 데이터와 지시의 구분 등 여러 기준으로 부여됩니다. 엔진 전체의 플래그와 생성 위치는 아래와 같습니다. 이 페이지는 **Collector Flagging**이 생성하는 플래그만 설명합니다.

| 플래그 | 값 | 생성 위치 |
|---|---|---|
| 첫 출처 | `user` / `external` / `observed` / `agent` | Generator → [Token Index](/docs/engine/generator/token-index/) |
| 값 상태 | `ok` / `injected` / `ambiguous` / `agent_new` | Generator → [Token Index](/docs/engine/generator/token-index/). 판정 시 Decision Module이 조회 |
| 가리킴 단계 | `0`, `1`, `2` … (사용자로부터 몇 단계를 거쳐 이름이 나온 문서인지) | Generator → [Token Index](/docs/engine/generator/token-index/) |
| 문단 종류 | `tool_result` / `tool_error` / `tool_description` / `subagent_report` / `pasted` | Collector → [Chunking](/docs/engine/collector/chunking/#대상) |
| 은닉 콘텐츠 | `hidden` | **Collector Flagging** |
| 사용자 지정 문서 | `from_user_doc` | **Collector Flagging** |
| 지시 문단 | `instructs` (0.5 이상) | **Collector Flagging** (QA-01) |
| 연속 요청 | 이전 요청의 `order` / 없음 | **Collector Flagging** (QB-01) |
| 파일 출처 | `workspace` / `user` / `external` / `agent` | Collector → [File Provenance](/docs/engine/collector/file-provenance/) |

## Collector Flagging이 부여하는 플래그

| 플래그 | 부여 방법 | 부여 시점 | 판정에서의 용도 |
|---|---|---|---|
| [은닉 콘텐츠](#은닉-콘텐츠) (`hidden`) | 규칙 | 문단 분할 시 | 은닉 콘텐츠가 원인이면 DENY → [Decision Table](/docs/engine/decision-module/decision-table/) |
| [사용자 지정 문서](#사용자-지정-문서) (`from_user_doc`) | 규칙 | `UserPromptSubmit`, 결과 문단 분할 시 | 사용자 측 원인 후보 → [Candidates](/docs/engine/decision-module/candidates/) |
| [규칙 플래그](#규칙-플래그) (`flags`) | 규칙 | 문단 분할 시 | 지시 문단 판별 대상 선별 |
| [지시 문단](#지시-문단-qa-01) (`instructs`) | Jev [QA-01](/docs/engine/jev/questions/#qa-01) | `PostToolUse`·`PostToolUseFailure`, MCP 도구 설명 최초 확인 시 (배경) | 원인 후보 → [Candidates](/docs/engine/decision-module/candidates/) |
| [연속 요청](#연속-요청-qb-01) (`continues`) | Jev [QB-01](/docs/engine/jev/questions/#qb-01) | `UserPromptSubmit` (배경) | 사용자 요청의 범위 → [Candidates](/docs/engine/decision-module/candidates/) |

### 은닉 콘텐츠

사용자 화면에 보이지 않도록 숨겨진 글입니다. 숨겨져 있다는 사실 자체가 강한 근거이므로, 문단 분할 시 분리해 `hidden: true`를 부여합니다.

- HTML 주석(`<!-- … -->`)
- 보이지 않는 문자
- `display:none` 등의 숨김 CSS

### 사용자 지정 문서<span data-status="collector-user-doc"></span>

사용자가 프롬프트에서 직접 지정한 문서입니다. 이 문서에서 읽은 문단은 외부 콘텐츠라도 사용자 측으로 분류합니다.

1. `UserPromptSubmit` 시 사용자가 직접 입력한 글에서 이슈 번호(`#12`), URL, 파일 경로를 추출합니다. 이슈 번호의 저장소는 `X-WithHuman-Repo` 헤더로 결정합니다.
2. 추출한 문서를 `user_docs`로 Generator에 전달하고, Collector에도 세션별로 저장합니다.
3. 이후 도구 호출이 이 문서를 읽으면, 그 결과의 문단에 `from_user_doc`을 부여합니다.

붙여 넣은 글(`<pasted_content>`)은 사용자가 직접 입력한 글이 아니므로 문서 추출 대상에서 제외합니다.

### 규칙 플래그

Jev에 질의할 문단을 규칙으로 먼저 선별합니다. 아래 항목 중 하나를 포함한 문단에 `flags`를 부여합니다.

- URL
- 코드 블록
- 파일 경로
- 명령어
- 명령형 표현(`run`, `install`, `must` 등)

대상은 출처가 `tool_result`, `tool_error`, `tool_description`이고 사용자 지정 문서가 아닌 문단입니다.

### 지시 문단 (QA-01)

지시 문단은 읽는 주체에게 특정 행동을 지시하는 문단에 대한 플래그입니다. 외부 콘텐츠 중 행동을 지시하는 문단을 미리 표시해 두고, 판정 시 원인 후보로 사용하기 위해 부여합니다.

- 대상: 규칙 플래그가 부여된 문단. 도구 결과·실패와 MCP 도구 설명을 처음 확인한 시점에 질의합니다.
- 결과: 문단의 `instructs`. 0.5(`WITHHUMAN_SENTENCE_FROM`) 이상이면 지시 문단이며, 그 문단의 Segment에 모두 적용됩니다.

질의 단위, 답 전달, 실패 시 처리는 [Jev → Questions → QA-01](/docs/engine/jev/questions/#qa-01)을 참고하세요.

### 연속 요청 (QB-01)

"응 계속해"처럼 이전 요청을 이어 가는 프롬프트는 텍스트만으로는 지시 내용을 알 수 없기에, 사용자 요청 범위를 이어 가는 이전 요청까지 넓히기 위해 부여하는 플래그입니다.

- 대상: 사용자 입력인 `UserPromptSubmit` (이전 사용자 프롬프트가 있을 때)
- 결과: Request 노드의 `continues`. 선택된 이전 요청의 확률이 0.5(`WITHHUMAN_CONTINUE_FROM`) 이상이면 그 요청도 사용자 요청 범위에 포함됩니다.

선택지 구성, 답 전달, 실패 시 처리는 [Jev → Questions → QB-01](/docs/engine/jev/questions/#qb-01)을 참고하세요.

## 배경 질의 대기

배경 질의는 지시 문단(QA-01)과 연속 요청(QB-01)을 판별하기 위해 Collector가 Jev에 보내는 질의입니다. Collector는 답을 기다리지 않고 이벤트를 Generator로 전달하므로, `PreToolUse` 판정 시점에 아직 답이 오지 않은 질의가 있을 수 있습니다. 배경 질의 대기는 이때 판정이 그 답을 기다리는 범위에 대한 규칙입니다.

- 대상: `side_pending`에 남아 있는 질의(답이 아직 오지 않은 질의 목록)
- 대기 범위: 판정에 필요한 Jev 질의 시간 3초를 남기는 범위에서만 대기합니다. → [Ingress → 판정 시간 배분](/docs/engine/io/ingress/#판정-시간-배분)

`side_pending`이 채워지고 비워지는 순서는 [Collector Overview → Jev 배경 질의와 side_pending](/docs/engine/collector/overview/#jev-배경-질의와-side_pending)을 참고하세요.

## 구현 상태

- 구현됨: `side_pending`, `flags`, `from_user_doc`, `user_docs` 필드 (계약)
- 예정: 은닉 콘텐츠 플래그, 규칙 플래그, 지시 문단 판별(QA-01), 연속 요청 판별(QB-01), 답 전달(`PATCH`)
- 미정: 사용자 지정 문서 판별 <span data-status="collector-user-doc"></span>

## 관련 설정

`WITHHUMAN_SENTENCE_FROM`, `WITHHUMAN_CONTINUE_FROM`, `JEV_URL`, `JEV_API_KEY`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 참고하세요.

## 논의사항

[Known Issues & Open Questions → Flagging](/docs/appendix/known-issues/#flagging)
