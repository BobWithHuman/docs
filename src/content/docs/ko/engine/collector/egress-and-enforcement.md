---
title: Egress & Enforcement
description: 정규화 이벤트를 Generator에 전달한 뒤, Decision Module이 내린 판정을 에이전트 Hook이나 AgentGateway로 번역·전달하는 매개체 역할을 설명합니다.
---

## 개요

도구 호출을 허용할지 차단할지 **판정하는 주체는 Decision Module**입니다. Collector의 Egress 단계는 정규화한 이벤트를 **Generator로 넘기고**, Decision Module이 확정한 판정(<span class="verdict allow">ALLOW</span> · <span class="verdict review">REVIEW</span> · <span class="verdict deny">DENY</span>)을 받아 **실행 모드와 장애 정책에 맞춰 에이전트(Hook)나 AgentGateway에 최종 전달하는 매개체** 역할을 맡습니다.

- **입력**: Generator를 거쳐 돌아온 Decision Module의 판정 결과, AgentGateway의 MCP 인가 요청
- **출력**: 에이전트 Hook 응답, 판정 캐시 기록, AgentGateway 허용·차단 응답

## 실행 모드별 전달 방식

Collector는 설정된 실행 모드(`WITHHUMAN_MODE`)에 따라 판정 결과를 에이전트에 어떻게 전달할지 결정합니다.

| 모드 | 판정 실행 방식 | 에이전트 전달 동작 |
|---|---|---|
| `record` | 백그라운드 비동기 기록 | 차단하지 않고 항상 통과 |
| `shadow` | 동기 판정 후 그래프·캐시에만 기록 | 판정 결과로 차단하지 않고 통과 (관찰용) |
| `enforce` | 동기 판정 후 즉시 반영 | <span class="verdict deny">DENY</span> · <span class="verdict review">REVIEW</span> 결과를 차단 또는 확인 요청으로 전달 |

## 판정 응답 변환과 캐시

### Hook 응답 변환 (`enforce` 모드)

- <span class="verdict allow">ALLOW</span>: 도구 실행을 그대로 허용합니다.
- <span class="verdict deny">DENY</span>: 차단 응답과 함께 최소 안내 사유만 돌려줍니다(내부 판정 근거는 노출하지 않음).
- <span class="verdict review">REVIEW</span>: 사용자 확인 UI를 지원하는 에이전트(Claude Code · OpenClaw)에서 확인 요청 옵션이 켜져 있으면 확인 팝업을 띄우고, 지원하지 않으면 차단으로 전달합니다.

### 판정 캐시

유효한 판정을 받으면 호출 식별자 기준으로 **판정 결과 · 도구 이름 · 정규화 인자의 SHA-256 해시**를 판정 캐시에 기록합니다. 민감값 유출을 막기 위해 인자 원문은 캐시에 저장하지 않으며, 이 캐시는 아래 AgentGateway MCP 검증에서 재사용됩니다.

## MCP 호출 전달 경로 (Hook vs AgentGateway)

MCP 도구 호출은 배포 구성과 에이전트에 따라 판정이 적용되는 지점이 달라집니다.

| 적용 지점 | 대상 | 동작 방식 |
|---|---|---|
| **<span class="hook">PreToolUse</span> Hook** *(기본)* | 대부분의 에이전트 · Hook 집행 설정 시 | Hook 응답으로 차단·확인 결과를 즉시 전달 |
| **AgentGateway (`extAuthz`)** | AgentGateway 뒤에 MCP 서버를 배치한 Enterprise 환경 | Hook 단계에서는 판정을 캐시에만 저장하고 통과시킨 뒤, 실제 MCP 호출이 AgentGateway를 지날 때 캐시와 대조해 통과·차단 |

AgentGateway를 통한 검증에서는 요청의 호출 식별자로 판정 캐시를 조회한 뒤, **도구 이름과 인자 해시가 캐시된 값과 정확히 일치하는지** 확인합니다. 캐시가 없거나 값이 다르면 Fail-Closed 원칙에 따라 즉시 차단하며, 재시도 요청을 허용하기 위해 조회 시 캐시를 지우지 않고 짧은 TTL로 만료시킵니다.

## 판정 실패 시 동작 (Fail-Closed)

타임아웃이나 내부 오류로 Decision Module의 판정을 받지 못하면 실패 정책(`WITHHUMAN_ON_FAILURE`)에 따라 응답합니다.

- **차단 우선 (`closed`, 기본값)**: 판정이 없는 호출은 원칙적으로 <span class="verdict deny">DENY</span>로 전달합니다. 단, 확인 UI를 지원하는 에이전트에서는 호출 등급이 `2` 이상인 호출에 한해 사용자에게 직접 확인을 요청할 수 있습니다.
- **통과 우선 (`open`)**: 판정을 받지 못하면 통과시킵니다. 다만 이미 <span class="verdict deny">DENY</span> 판정을 받은 뒤 캐시 저장만 실패한 경우에는 차단을 유지합니다.

## 주요 설정

| 환경 변수 | 기본값 | 설명 |
|---|---|---|
| `WITHHUMAN_MODE` | `enforce` *(Compose 초기 설정 `shadow`)* | 실행 모드 (`record` / `shadow` / `enforce`) |
| `WITHHUMAN_ON_FAILURE` | `closed` | 판정 실패 시 동작 (`closed` / `open`) |
| `WITHHUMAN_ASK` | `deny` | <span class="verdict review">REVIEW</span> 판정의 Hook 전달 방식 (`deny` / `ask`) |
| `WITHHUMAN_MCP_ENFORCE` | `extAuthz` *(Compose 기본 `hook`)* | `hook` 지정 시 MCP도 Hook에서 즉시 적용 |

판정 대기 시간과 캐시 만료(TTL) 등 세부 설정은 [Configuration](/docs/ko/references/configuration/)을 참고하세요.

## 관련 문서

- [Collector Overview](/docs/ko/engine/collector/overview/)
- [Quickstart & Deployment](/docs/ko/getting-started/quickstart/)
- [Redis State](/docs/ko/engine/storage/redis/)
- [Grading & Safeguard Rules](/docs/ko/engine/decision/grading-and-rules/)
