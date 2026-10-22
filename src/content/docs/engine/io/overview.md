---
title: Overview
description: I/O는 엔진과 바깥이 만나는 경계입니다. 이벤트가 어떻게 들어오고, 판정이 어떻게 나가는지 다룹니다.
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21)
:::

## 정의

I/O는 엔진이 바깥과 데이터를 주고받는 부분입니다. 에이전트의 프롬프트, 메시지, 도구 호출, 도구 결과가 이벤트로 들어오고, 도구 실행 직전에는 엔진의 판정이 나갑니다.

| 질문 | 페이지 |
|---|---|
| 엔진에 이벤트가 어떤 경로로 들어오는가 | [Ingress](/docs/engine/io/ingress/) |
| 엔진은 어떤 이벤트를 받는가 | [Event Schema](/docs/engine/io/event-schema/) |
| 엔진은 에이전트에게 판정을 어떻게 돌려주는가 | [Egress](/docs/engine/io/egress/) |
| 엔진의 판정 강도를 어떻게 설정하는가 | [Modes](/docs/engine/io/modes/) |

요청·응답의 필드 형식은 [API Reference](/docs/appendix/api-reference/)에 있습니다. 에이전트나 게이트웨이 쪽에서 할 설정은 [Integrations](/docs/appendix/integrations/agent-hook/)에 있습니다.

## 제약 조건(fail-open)

Hook은 5초 안에 답이 없으면 기본적으로 호출을 통과시키도록 합니다. 보안 검사로 인해 에이전트 작업이 중단되면 안되기에, 들어오는 이벤트를 받고, 분류하고, 판정을 돌려주는 모든 과정이 5초 안에 끝나도록 설정하였습니다. Collector는 Generator의 답을 최대 4200ms(`WITHHUMAN_DECISION_TIMEOUT_MS`) 기다립니다. 시간 배분은 [Ingress](/docs/engine/io/ingress/#판정-시간-배분)를 보세요.

## 대상·입력·출력

| 항목 | 내용 |
|---|---|
| 대상 | Hook 이벤트, AI Gateway를 지나는 MCP 요청 |
| 입력 | Hook JSON (`POST /v1/hooks/{event}`), MCP 허용 여부 질의 (gRPC `Check`, 예정) |
| 출력 | Generator로 보내는 이벤트(`POST /v1/events/{event}`), Hook 응답, `Check` 허용·거부(예정) |

## 도구별 경로 한눈에 보기

| 도구 종류 | 들어오는 길 | 판정 시점 | 막는 곳 |
|---|---|---|---|
| 내장 도구 (Bash, Read, Write 등) | Hook → AI Gateway → Collector | `PreToolUse` | Hook 응답 |
| MCP 도구 | Hook → AI Gateway → Collector | `PreToolUse` | AI Gateway가 MCP 요청을 넘기기 전에 `Check`로 확인 (예정) |

판정은 `PreToolUse` 때 진행합니다. MCP 도구의 경우, 판정을 저장해 두었다가 에이전트의 실제 MCP 요청이 게이트웨이를 지날 때 꺼내 보고 막습니다. 상세한 사항은 [Egress → MCP 도구](/docs/engine/io/egress/#mcp-도구)를 참고하세요.

## 구현 상태

- 구현됨: Collector의 Hook 수신(`/v1/hooks/*` 13종), Generator 전달(`/v1/events/*`), Hook 응답 집행, 판정 기록 저장
- 예정: gRPC `Check` 서버, AI Gateway 경유 구성, 모드에 따른 응답(`record`·`shadow`에서 막지 않기)
- 미정: 실패·타임아웃·재시도·중복 요청 처리 정책 <span data-status="io-failure-policy"></span>

## 관련 설정

`WITHHUMAN_MODE`, `WITHHUMAN_ASK`, `WITHHUMAN_MCP_ENFORCE`, `WITHHUMAN_ON_FAILURE`, `WITHHUMAN_DECISION_TIMEOUT_MS`, `WITHHUMAN_VERDICT_CAPACITY`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.

## 논의사항

[Known Issues & Open Questions → I/O](/docs/appendix/known-issues/#io)
