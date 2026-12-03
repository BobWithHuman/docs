---
title: Overview
description: Collector 서비스의 역할, 입출력 경계, 내부 처리 단계와 주요 설정을 요약합니다.
---

## 개요

Collector는 에이전트에서 발생하는 다양한 Hook 이벤트를 받아 **공통 형식으로 정규화**하고, **도구 실행 전에 에이전트가 선언한 사용자 의도(<span class="node">Intent</span>)를 수집·고정**해 Generator로 넘기는 진입점입니다. 이후 Decision Module이 확정한 판정 결과를 에이전트(Hook)나 AgentGateway가 이해하는 응답으로 번역해 전달하는 매개체 역할을 맡습니다.

| 항목 | 내용 |
|---|---|
| HTTP 수신 | Hook API(`/v1/hooks/*`), 기기 등록(`/v1/clients/register`), 관리 API(`/v1/admin/*`), `/healthz`, `/version` |
| gRPC 수신 | AgentGateway용 `extAuthz` 인가 서버 |
| 내부 출력 | Generator로 정규화 이벤트 전송, 커서 · 인벤토리 · 키 검증 위임 |
| 상태 저장 | 세션 순서 · 판정 캐시 · 배달 영수증 유지 (Redis 또는 로컬 메모리) |

## 핵심 동작

Collector의 요청 처리는 네 단계로 나뉩니다.

| 단계 | 역할 | 상세 문서 |
|---|---|---|
| 1. 인증 · 기기 정지 | 사용자 키 검증, 폐기 키 · 정지 기기의 <span class="hook">PreToolUse</span> 즉시 차단 | [Ingress & Agent Adapters](/docs/ko/engine/collector/ingress-and-adapters/) |
| 2. 어댑터 변환 | 비-Claude Code 에이전트 6종의 Hook과 도구 이름을 Claude Code 형식으로 변환 | [Ingress & Agent Adapters](/docs/ko/engine/collector/ingress-and-adapters/) |
| 3. 정규화 · 의도 수집 | 순번 · <span class="node">SubGraph</span> 부여, <span class="hook">MessageDisplay</span> 병합, `[의도]` 추출, 외부 출처 표기 | [Intent Capture](/docs/ko/engine/collector/intent-capture/) |
| 4. 판정 전달 | Decision Module 판정 결과 대기, 판정 캐시 저장, 실행 모드별 응답과 Fail-Closed 전달 | [Egress & Enforcement](/docs/ko/engine/collector/egress-and-enforcement/) |

### 처리 흐름

1. 단말의 Bridge가 Hook 이벤트(`POST /v1/hooks/PreToolUse` 등)를 보냅니다.
2. 인증 단계에서 사용자 키와 기기 정지 여부를 확인합니다.
3. 정규화기가 세션 순번과 <span class="node">SubGraph</span>를 원자적으로 부여하고, 턴의 <span class="node">Intent</span>를 실어 Generator로 전송합니다.
4. Generator가 그래프를 커밋하고 Decision Module 판정 결과를 돌려주면, Collector는 판정 캐시에 기록한 뒤 실행 모드와 정책에 따라 Hook 응답을 반환합니다.

## 주요 설정

| 환경 변수 | 기본값 | 설명 |
|---|---|---|
| `COLLECTOR_ADDR` | `0.0.0.0:8080` | HTTP 서버 바인딩 주소 |
| `COLLECTOR_EXT_AUTHZ_ADDR` | `0.0.0.0:9000` | gRPC `extAuthz` 바인딩 주소 |
| `GENERATOR_URL` | `http://generator:8081` | Generator 서비스 주소 |
| `WITHHUMAN_MODE` | `enforce` *(Compose 초기 설정 `shadow`)* | 집행 모드 (`record`, `shadow`, `enforce`) |
| `WITHHUMAN_DECISION_TIMEOUT_MS` | `4200` | <span class="hook">PreToolUse</span> 판정 대기 예산(ms) |
| `REDIS_URL` | 미설정 (로컬 메모리) | 공유 상태용 Redis 주소 |

전체 환경 변수는 [Configuration](/docs/ko/references/configuration/)을 참고하세요.

## 관련 문서

- [Ingress & Agent Adapters](/docs/ko/engine/collector/ingress-and-adapters/)
- [Intent Capture](/docs/ko/engine/collector/intent-capture/)
- [Egress & Enforcement](/docs/ko/engine/collector/egress-and-enforcement/)
- [Redis State](/docs/ko/engine/storage/redis/)
- [API Reference](/docs/ko/references/api-reference/)
