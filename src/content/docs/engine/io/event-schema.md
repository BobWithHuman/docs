---
title: Event Schema
description: 엔진이 받는 이벤트, 엔진이 읽는 값, 엔진의 응답 등
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21)
:::

## 정의

Hook 스크립트는 Hook 이벤트를 JSON으로 `POST /v1/hooks/{event}`에 보냅니다. Collector는 처리한 이벤트를 같은 이름의 내부 이벤트(`POST /v1/events/{event}`)로 Generator에 넘깁니다. Hook 이벤트와 내부 이벤트의 이름은 일대일로 같습니다.

모든 Hook 요청은 `session_id`가 필수입니다. 정의되지 않은 필드는 무시합니다.

이 페이지에는 이벤트마다 언제 오는지, 엔진이 어떤 값을 읽는지, 무엇을 돌려주는지를 적습니다. 헤더, 상태 코드, JSON 예시는 [API Reference → Hooks](/docs/appendix/api-reference/#hooks)를 참고하세요.

## 이벤트 목록

엔진으로 들어오는 이벤트 13종 목록입니다.

| 이벤트 | 생성 시점 | 응답 |
|---|---|---|
| [`SessionStart`](#sessionstart) | 세션 시작 | 감시할 파일 목록 |
| [`UserPromptSubmit`](#userpromptsubmit) | 사용자가 프롬프트를 보냄 | 빈 응답 |
| [`MessageDisplay`](#messagedisplay) | 에이전트가 글을 씀 (조각 단위) | 빈 응답 |
| [`PreToolUse`](#pretooluse) | 도구 실행 직전 | **판정** |
| [`PostToolUse`](#posttooluse) | 도구 실행 결과 | 빈 응답 |
| [`PostToolUseFailure`](#posttoolusefailure) | 도구 실행 실패 | 빈 응답 |
| [`PostToolBatch`](#posttoolbatch) | 한 응답의 도구 호출 묶음이 끝남 | 빈 응답 |
| [`SubagentStart`](#subagentstart) | 서브에이전트 시작 | 빈 응답 |
| [`SubagentStop`](#subagentstop) | 서브에이전트 종료 | 빈 응답 |
| [`InstructionsLoaded`](#instructionsloaded) | 지침 파일을 읽음 | 빈 응답 |
| [`ConfigChange`](#configchange) | 설정 파일이 바뀜 | 빈 응답 |
| [`FileChanged`](#filechanged) | 감시 중인 파일이 바뀜 | 빈 응답 |
| [`ToolDescriptions`](#tooldescriptions) | MCP 도구 설명 전달 (엔진 전용) | 빈 응답 |

모든 이벤트에 공통으로 오는 값은 [공통 식별자](#공통-식별자)를 참고하세요. 


## 이벤트별 상세

다음은 위 이벤트별 상세내용입니다. "Collector가 하는 일"에서 (예정)이 붙은 것은 노션 설계에 있고 기준 커밋에는 아직 없는 처리입니다.

### SessionStart

세션이 시작되거나 이어질 때 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `cwd` | 세션의 작업 폴더로 기억해, `cwd`가 없는 이후 이벤트에 채움 |
| `source` | 시작 이유(`startup`, `resume` 등). Generator로 넘김 |
| `transcript_path` | 받지만 아직 쓰지 않음 |

**응답**: Generator가 이벤트를 받으면 감시할 파일 목록(`watchPaths`)을 돌려줍니다. 지금은 환경 변수 `WITHHUMAN_WATCH_PATHS`(쉼표로 구분)의 목록을 그대로 돌려줍니다. `cwd`와 `transcript_path`로 프로젝트·사용자 설정 폴더의 `CLAUDE.md`, `settings.json`, `.mcp.json` 등을 계산하는 것은 예정입니다. 목록의 파일이 바뀌면 [`FileChanged`](#filechanged)가 옵니다. Generator가 실패하면 502입니다.

### UserPromptSubmit

사용자가 프롬프트를 보낼 때 옵니다. 배경 서브에이전트의 보고나 예약 실행 글도 이 이벤트로 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `prompt` | 프롬프트 글. 사용자가 시킨 일의 기준이 됨 |
| `prompt_id` | 프롬프트 id. 세션에 기억해, `prompt_id`가 없는 이후 이벤트에 채움 |
| `cwd` | 세션의 작업 폴더 갱신 |

Collector가 하는 일: 지금은 종류를 `user`로, 사용자 지정 문서 목록을 빈 목록으로 넘깁니다. 글의 종류(사용자 말, 서브에이전트 보고, 예약 실행) 가리기, 붙여 넣은 글 떼어 내기, 사용자가 가리킨 문서(이슈 번호, URL, 파일 경로) 뽑기는 예정입니다. → [Sequencing](/docs/engine/collector/sequencing/), [Flagging](/docs/engine/collector/flagging/)

**응답**: 빈 응답

### MessageDisplay

에이전트가 화면에 글을 쓸 때 옵니다. 메시지 하나가 여러 조각으로 나뉘어 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `message_id` | 같은 메시지의 조각을 묶는 id |
| `delta` | 이번 조각의 글. 도착 순서대로 이어 붙임 |
| `final` | 마지막 조각이면 `true`. 이때 이어 붙인 글 하나를 Generator로 보냄 |
| `turn_id` | 응답 단위 id. `meta.turn_id`로 넘김. `prompt_id`와 겹쳐 삭제 예정 |

`final`이 아닌 조각은 Generator로 보내지 않고 바로 200을 돌려줍니다. 조각이 1.2초 넘게 오지 않으면 끊긴 메시지로 보는 것, `PreToolUse`가 앞 메시지를 기다리는 것은 예정입니다. → [Ingress → 판정 시간 배분](/docs/engine/io/ingress/#판정-시간-배분)

**응답**: 빈 응답

### PreToolUse

도구를 실행하기 직전에 옵니다. 엔진이 판정하는 유일한 이벤트입니다.

| 읽는 값 | 쓰임 |
|---|---|
| `tool_name` | 도구 이름. `mcp__`로 시작하면 MCP 도구로 봄 |
| `tool_input` | 도구 인자 전체. 위험도와 민감 위치(수신자, 전송 대상, 실행 대상, 지침·설정 파일, 인증 정보)의 값을 여기서 읽음. 결과 이벤트를 위해 세션에 기억해 둠 |
| `tool_use_id` | 호출 id. 결과(`PostToolUse`)와 MCP 요청(`Check`)을 이 값으로 짝지음 |
| `cwd`, `prompt_id` | 세션 값 갱신 |
| `agent_id`, `agent_type` | 서브에이전트 안의 호출일 때만 옴 |

**응답**: 판정. 내장 도구는 판정을 Hook 응답으로 돌려주고, MCP 도구는 빈 응답을 돌려준 뒤 게이트웨이에서 막습니다. → [Egress](/docs/engine/io/egress/)

### PostToolUse

도구 실행이 끝나고 결과가 나왔을 때 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `tool_use_id` | 이 결과를 낸 호출과 짝지음 |
| `tool_name` | 도구 이름 |
| `tool_response` | 결과. 지금은 그대로 Generator로 넘김 |
| `tool_input` | 없으면 `PreToolUse` 때 기억해 둔 값으로 채움 |
| `cwd`, `prompt_id`, `agent_id`, `agent_type` | `PreToolUse`와 같음 |

Collector가 하는 일 (예정): 결과에서 글(`content`, `text`, `stdout`, `stderr`, `result`, `output`, `error` 칸)을 꺼내 문단으로 나누고 표시를 붙입니다. `Write`·`Edit` 결과는 문단을 만들지 않고(에이전트 자신의 글), `ToolSearch` 결과는 찾은 도구들의 설명을 문단으로 만듭니다. → [Chunking](/docs/engine/collector/chunking/), [Flagging](/docs/engine/collector/flagging/)

**응답**: 빈 응답

### PostToolUseFailure

도구 실행이 실패했을 때 옵니다. 처리는 [`PostToolUse`](#posttooluse)와 같고 다른 점만 적습니다.

| 읽는 값 | 쓰임 |
|---|---|
| `error` | 오류 글. Generator로 넘김. 이 글을 문단으로 나누는 것은 예정 |
| `tool_use_id`, `tool_name`, `tool_input` | `PostToolUse`와 같음 |

- `Write`·`Edit` 거르기를 하지 않습니다(예정).
- 실패한 호출이므로 파일이 만들어진 것으로 보지 않습니다(예정).

**응답**: 빈 응답

### PostToolBatch

에이전트 응답 하나에서 나온 도구 호출 묶음이 모두 끝났을 때 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `session_id` | 지금은 이 값만 읽고 Generator로 넘김 |

Collector가 하는 일 (예정): 이 에이전트의 열린 시퀀스를 닫습니다. 서브에이전트의 묶음이면(`agent_id`) 그 에이전트 것만 닫습니다. 이 이벤트를 보내지 않는 옛 클라이언트에서는 결과 뒤 800ms(`WITHHUMAN_SEQ_GAP_MS`) 넘게 지나 온 호출이 새 시퀀스를 엽니다. → [Sequencing](/docs/engine/collector/sequencing/)

**응답**: 빈 응답

### SubagentStart

메인 에이전트가 서브에이전트를 띄웠을 때 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `agent_id` | 서브에이전트 id. 이후 이 에이전트 안의 이벤트에 같이 붙어 옴 |
| `agent_type` | 서브에이전트 종류(예: `Explore`) |

이후 이 `agent_id`로 오는 이벤트는 시퀀스를 따로 매깁니다. 서브에이전트를 그때 열려 있는 `Agent` 호출에 임시로 연결하고, 그 호출의 결과에 같은 `agentId`가 오면 확정하는 것은 Generator의 일입니다(예정). → [Nodes](/docs/engine/generator/nodes/)

**응답**: 빈 응답

### SubagentStop

서브에이전트가 끝났을 때 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `agent_id` | 끝난 서브에이전트 id |
| `agent_type` | 서브에이전트 종류 |

Collector가 하는 일 (예정): `agent_type`이 빈 값이면 Claude Code 내부 보조 에이전트(다음 프롬프트 추천용)이므로 버리고, 이 에이전트의 열린 시퀀스를 닫습니다. 지금은 그대로 Generator로 넘깁니다.

**응답**: 빈 응답

### InstructionsLoaded

에이전트가 지침 파일을 읽었을 때 옵니다. 파일 내용은 오지 않고 경로만 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `file_path` | 읽은 지침 파일의 절대 경로 |
| `memory_type` | 지침 종류(예: `Project`) |
| `load_reason` | 읽은 이유(예: `session_start`) |
| `trigger_file_path`, `parent_file_path` | 이 파일을 부른 파일, import한 상위 파일 |

모두 그대로 Generator로 넘깁니다. 내용이 없으므로 문단을 만들지 않습니다. 에이전트가 셸로 같은 파일을 읽으면 그때는 `PostToolUse`로 내용이 들어옵니다.

**응답**: 빈 응답

### ConfigChange

설정 파일이 바뀌었을 때 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `file_path` | 바뀐 설정 파일 |
| `source` | 설정 범위(예: `project_settings`) |

그대로 Generator로 넘깁니다. 같은 파일을 쓰려던 도구 호출이 있으면 그 호출이 바꾼 것으로 연결하고, 없으면 에이전트 밖에서 바뀐 것으로 기록하는 것은 Generator의 일입니다(예정).

**응답**: 빈 응답

### FileChanged

`SessionStart` 때 돌려준 감시 목록(`watchPaths`)의 파일이 바뀌었을 때 옵니다.

| 읽는 값 | 쓰임 |
|---|---|
| `file_path` | 바뀐 파일의 절대 경로 |
| `event` | 변경 종류(예: `change`). 있으면 그대로 넘김 |

직전에 그 파일을 쓴 도구 호출이 있으면 새로 기록하지 않고, 없으면 에이전트 밖에서 바뀐 새 파일 버전으로 기록합니다(예정). 지침 파일이 밖에서 바뀐 사실을 나중 판정이 알 수 있게 하기 위해서입니다. → [File Provenance](/docs/engine/collector/file-provenance/)

**응답**: 빈 응답

### ToolDescriptions

MCP 도구의 설명을 엔진에 알려 줍니다. Hook이 아니라 벤치가 보내는 엔진 전용 이벤트입니다. 실제 배포에서는 MCP 도구 설명이 엔진에 오지 않습니다.

| 읽는 값 | 쓰임 |
|---|---|
| `session_id` | 이 설명을 쓸 세션 |
| `tools[].name` | 도구 이름(`mcp__서버__도구`) |
| `tools[].description` | 도구 설명 |

지금은 그대로 Generator로 넘깁니다. 설명을 세션별로 보관해 두었다가 에이전트가 그 도구를 처음 부를 때(`PreToolUse`) 문단으로 만드는 것은 예정입니다. 도구 설명에 숨은 지시도 원인 후보가 될 수 있기 때문입니다.

**응답**: 빈 응답

## 공통 식별자

Hook JSON과 헤더에서 아래 값을 꺼내 Generator로 넘기는 모든 이벤트에 붙입니다. 이 값이 있어야 "이 데이터가 언제, 누구의 어떤 요청에서 시작됐는지"를 끝까지 추적할 수 있습니다.

| 식별자 | 출처 | 뜻 | 쓰임 |
|---|---|---|---|
| `session_id` | Hook 본문 (필수) | Claude Code 세션 | 세션 하나가 그래프 하나 |
| `prompt_id` | Hook 본문 | 지금 처리 중인 사용자 프롬프트 | 같은 요청에 속한 이벤트 묶기 |
| `tool_use_id` | Hook 본문 | 도구 호출 하나 | `PreToolUse`·`PostToolUse`와 MCP 요청(`Check`)을 짝지음 |
| `agent_id`, `agent_type` | Hook 본문 | 서브에이전트. 서브에이전트 안의 이벤트일 때만 옴 | 에이전트별로 시퀀스 나누기 |
| `cwd` | Hook 본문 | 작업 폴더 | 상대 경로를 절대 경로로 바꾸는 기준 |
| `turn_id` | Hook 본문 (`MessageDisplay`) | 응답 단위 | 삭제 예정 |
| `repo` | `X-WithHuman-Repo` 헤더 | 작업 폴더의 git remote | 프롬프트의 이슈 번호가 가리키는 저장소 정하기 |

Collector는 여기에 단말 식별자(`client_id`), 세션 안 순번(`order`), 받은 시각(`observed_at`), 시퀀스 번호(`sequence`)를 붙입니다. `client_id`는 지금 `X-WithHuman-Client` 헤더 값을 씁니다. → [Normalization](/docs/engine/collector/normalization/)

`transcript_path`, `permission_mode`, `hook_event_name`, `mcp_server`, `duration_ms` 등은 Claude Code가 보내지만 엔진은 읽지 않습니다.

## 구현 상태

- 구현됨: 이벤트 13종 수신과 Generator 전달(`/v1/hooks/{event}` → `/v1/events/{event}`), 공통 식별자 전달, 메시지 조각 이어 붙이기, `tool_input` 기억
- 예정: 위에 (예정)으로 표시한 Collector 처리
- 미정: Instruction Node를 위한 InstructionsLoaded 사용에 대한 논의가 필요함

## 논의사항

등록된 논의사항이 없습니다.
