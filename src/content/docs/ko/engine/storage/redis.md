---
title: Redis State
description: Collector가 세션 순서, 판정 캐시, 재전송 영수증을 공유하기 위해 사용하는 Redis 구조와 장애 격리 원칙을 설명합니다.
---

## 개요

Redis 7.4는 Collector 다중 인스턴스 환경에서 **실시간 세션 순서, <span class="node">SubGraph</span> 상태, AgentGateway `extAuthz`용 판정 캐시, 재전송 영수증**을 공유하는 단기 상태 저장소입니다. Generator와 Decision Module은 Redis에 연결하지 않으며, `REDIS_URL`이 비어 있으면 같은 인터페이스의 로컬 인메모리 저장소로 자동 동작합니다.

## 저장 데이터 요약

한 세션의 키는 모두 세션 ID 해시 태그로 묶여 단일 원자적 스크립트로 갱신됩니다.

| 용도 | 만료(TTL) | 저장 내용 |
|---|---|---|
| 세션 상태 · <span class="node">SubGraph</span> | 비활성 7일 (활동 시 연장) | 다음 순번, 현재 작업 경로, 턴 <span class="node">Intent</span>, 메인 · 서브에이전트 <span class="node">SubGraph</span> 레인 |
| 도구 입력 · 메시지 버퍼 · 다운로드 경로 | 세션 TTL과 동일 | 마스킹된 임시 도구 입력, 스트리밍 메시지 조각, 세션 내 외부 다운로드 경로 |
| 판정 캐시 | 기본 300초 (`WITHHUMAN_VERDICT_TTL_SECS`) | 판정 결과, 도구 이름, 정규화 인자 SHA-256 해시(인자 원문 미저장) |
| 배달 영수증 | 만료 없음 | 재전송을 지원하는 어댑터(`codex` · `copilot` · `antigravity`)의 중복 적용 방지 응답 |

## 운영 · 장애 원칙

- **판정 캐시 재사용**: AgentGateway나 클라이언트가 동일 MCP 호출에 대해 인가를 재시도할 수 있으므로, 조회 시 캐시를 지우지 않고 짧은 TTL과 도구명·인자 해시 일치 검증으로 재사용 범위를 제한합니다.
- **헬스체크 격리**: Collector의 `/healthz`는 Redis를 검사하지 않습니다. Redis 일시 장애 시 레플리카가 로드밸런서에서 빠져 `WITHHUMAN_ON_FAILURE` 정책을 적용하지 못하는 상황을 막기 위해서이며, 대신 개별 요청에서 장애를 감지해 Fail-Closed로 대응합니다.
- **세션 커서 자동 복구**: Redis 만료나 재시작으로 세션 키가 비어 있으면 Generator의 마지막 커밋 커서를 조회해 자동으로 이어서 순번을 부여합니다.

관련 환경 변수는 [Configuration](/docs/ko/references/configuration/)을 참고하세요.

## 관련 문서

- [PostgreSQL Schema](/docs/ko/engine/storage/postgresql/)
- [Egress & Enforcement](/docs/ko/engine/collector/egress-and-enforcement/)
- [Ingress & Agent Adapters](/docs/ko/engine/collector/ingress-and-adapters/)
