---
title: Normalization
description: Hook에서 들어오지 않은 정보를 AI Gateway 등으로 받아 모든 이벤트에 부여하는 과정
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21). 기준 커밋에 없는 동작은 노션 설계(1020ver1)와 API 기본 명세서를 따르고 (예정)으로 표시합니다.
:::

## 정의

Normalization은 이벤트마다 값을 부여하는 단계로, Hook이 보내 주지 않는 값을 엔진이 만들어서, 이후 모든 단계가 같은 값으로 이벤트를 구분할 수 있도록 합니다.

Hook 본문으로 들어오는 식별자(`session_id`, `prompt_id`, `tool_use_id`, `agent_id`, `cwd`)는 [Event Schema → 공통 식별자](/docs/engine/io/event-schema/#공통-식별자)에 기재되어있습니다.

## 대상·입력·출력

| 항목 | 내용 |
|---|---|
| 대상 | 모든 Hook 이벤트 |
| 입력 | I/O가 전달한 이벤트 |
| 출력 | 아래 값을 부여한 이벤트 → Generator (`POST /v1/events/{event}`) |

## 부여하는 값

| 값 | 의미 | 용도 |
|---|---|---|
| `client_id` | 사용자 단말 식별자 | 사용자 단말마다 그래프를 제공하기 위함 |
| `order` | 세션 내부 이벤트 순번(1부터 표기, 빈 번호 없음) | Generator의 처리 순서를 표기. 같은 `order`가 다시 오면 최초 응답을 반환(중복 요청 처리, 명세 초안) |
| `observed_at` | Collector가 Hook 이벤트를 받은 시각(ms, Unix epoch) | 이벤트 시각 기록 |
| `sequence` | 시퀀스 번호 | 원인 탐색의 시간 단위 → [Sequencing](/docs/engine/collector/sequencing/) |

### order

- Generator로 송신하는 이벤트에만 번호를 부여합니다.
  - `final`이 아닌 `MessageDisplay` 조각은 Generator로 송신하지 않으므로 번호를 부여하지 않습니다.
- 번호는 세션마다 따로 부여합니다. 

## 누락 값 보완

Hook 이벤트 중에는 일부 값이 포함되지 않은 이벤트가 있습니다. Collector는 앞선 이벤트에서 받은 값을 저장해 두었다가, 값이 누락된 이벤트에 채워서 Generator로 전달합니다.

### cwd, prompt_id

`cwd`와 `prompt_id`는 일부 Hook 이벤트에만 포함됩니다.

1. 아래 이벤트가 값을 포함하고 있으면, Collector는 세션별로 최신 값을 저장합니다.
2. 값이 포함되지 않은 이벤트가 오면, 저장된 최신 값을 그 이벤트의 `meta`에 채웁니다.

| 값 | 값이 포함되는 이벤트 |
|---|---|
| `cwd` | `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `PostToolUseFailure` |
| `prompt_id` | `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `PostToolUseFailure` |

예: `UserPromptSubmit`에서 `cwd: /repo`를 받은 뒤 `cwd`가 없는 `PostToolBatch`가 오면, `PostToolBatch`의 `meta.cwd`에 `/repo`를 채웁니다.

### tool_input

도구 호출 인자(`tool_input`)는 실행 전 이벤트(`PreToolUse`)에는 항상 포함되지만, 실행 후 이벤트(`PostToolUse`, `PostToolUseFailure`)에는 누락될 수 있습니다. 두 이벤트는 같은 `tool_use_id`로 연결됩니다.

1. `PreToolUse`가 오면 `tool_input`을 `tool_use_id`별로 저장합니다.
2. 같은 `tool_use_id`의 `PostToolUse` 또는 `PostToolUseFailure`에 `tool_input`이 없으면, 저장된 값을 채웁니다.
3. 채운 뒤 저장된 값을 삭제합니다.

Hook 본문의 식별자와 위 값은 `meta`와 공통 필드로 묶여 Generator에 전달됩니다. 형식은 [API Reference → Events](/docs/appendix/api-reference/#events)를 참고하세요. 

## client_id

`client_id`는 Hook 본문에 포함되지 않으므로, Collector가 단말 식별 정보를 확인해 부여합니다. 아래는 환경별 `client_id`의 출처입니다. 

| 환경 | `client_id`의 출처 |
|---|---|
| 기업 실사용 | 사내 단말 식별 솔루션과 연계 <span data-status="collector-client-source"></span> |
| B2C (로컬 설치) | 필요 없음. |
| 실험 | 인증 토큰으로 식별(보류). 아래 절차를 따르거나, MAC 주소 등 단말 고유 값이 있다고 가정 |
| 현재 코드 | 요청 헤더 `X-WithHuman-Client`의 값을 그대로 사용. 헤더가 없으면 빈 값 |

### 실험 환경의 토큰 절차 (보류) <span data-hold></span>

1. 인증 서버가 단말마다 토큰을 발급합니다.
2. 토큰은 Auth DB와 단말에 함께 저장합니다.
3. 엔진 서버는 요청에 포함된 토큰의 서명을 인증 서버의 공개키로 검증하고, Auth DB의 값과 대조해 `client_id`를 결정합니다.

`client_id`와 `user_id`는 같은 값입니다. 저장 위치는 [Auth DB](/docs/engine/storage/auth-db/)를 참고하세요.

## 구현 상태

- 구현됨: `order`, `observed_at`, `cwd`·`prompt_id`·`tool_input` 누락 값 보완, `client_id`(헤더 값)
- 예정: `sequence`를 시퀀스 번호로 부여 → [Sequencing](/docs/engine/collector/sequencing/#현재-코드의-sequence)
- 보류: 실험 환경의 토큰 절차
- 미정: 연계할 사내 단말 식별 솔루션과 연계 방식 <span data-status="collector-client-source"></span>

## 논의사항

[Known Issues & Open Questions → Normalization](/docs/appendix/known-issues/#normalization)
