---
title: Configuration
description: WithHuman 엔진의 프로필, 집행 모드, 판정 모델(Jev · JevStyle), 저장소, 보안 운영 환경 변수와 기본값을 한눈에 정리합니다.
---

## 핵심 · 프로필 설정

| 변수 | 기본값 | 설명 |
|---|---|---|
| `WITHHUMAN_PROFILE` | `enterprise` | 실행 프로필 (`enterprise` / `personal`) |
| `WITHHUMAN_ENV` | `production` *(개발 `development`)* | `production`에서는 `mock` 프로바이더와 비-HTTPS `JEV_URL` 차단 |
| `WITHHUMAN_MODE` | `enforce` *(Compose 초기 `shadow`)* | 실행 모드 (`record` / `shadow` / `enforce`; Personal은 `enforce` 불가) |
| `WITHHUMAN_ON_FAILURE` | `closed` | 판정 실패·타임아웃 시 동작 (`closed` / `open`) |
| `WITHHUMAN_ASK` | `deny` | <span class="verdict review">REVIEW</span> 판정의 Hook 전달 방식 (`deny` / `ask`) |
| `WITHHUMAN_MCP_ENFORCE` | `extAuthz` *(Compose 기본 `hook`)* | `hook` 지정 시 MCP도 <span class="hook">PreToolUse</span>에서 즉시 적용 |
| `WITHHUMAN_INTERNAL_TOKEN` | 미설정 | 서비스 간 내부 호출 검증 토큰 |

## Collector · 의도 수집 · 캐시

| 변수 | 기본값 | 설명 |
|---|---|---|
| `COLLECTOR_ADDR` / `COLLECTOR_EXT_AUTHZ_ADDR` | `0.0.0.0:8080` / `0.0.0.0:9000` | Collector HTTP 및 gRPC `extAuthz` 바인딩 주소 |
| `GENERATOR_URL` | `http://generator:8081` | Generator 서비스 주소 |
| `WITHHUMAN_INTENT_CAPTURE` | `on` | `[의도]` 작성 지시 주입 및 추출 활성화 (`on` / `off`) |
| `WITHHUMAN_INTENT_WAIT_MS` | `3000` | `enforce` 모드에서 <span class="node">Intent</span> 도착 대기 최대 시간(ms) |
| `WITHHUMAN_DECISION_TIMEOUT_MS` | `4200` | <span class="hook">PreToolUse</span> 판정 왕복 대기 예산(ms) |
| `WITHHUMAN_WATCH_PATHS` | 없음 | <span class="hook">SessionStart</span> 시 클라이언트에 감시 요청할 경로 목록(쉼표 구분) |
| `WITHHUMAN_EXTERNAL_COMMANDS` | 없음 | 외부 출처로 추가 분류할 셸 명령 목록(쉼표 구분) |
| `WITHHUMAN_SESSION_TTL_SECS` | `604800` (7일) | Redis 세션 상태 비활성 만료 시간(초) |
| `WITHHUMAN_VERDICT_TTL_SECS` | `300` | Redis 판정 캐시 만료 시간(초) |
| `WITHHUMAN_VERDICT_CAPACITY` | `10000` | 인메모리 판정 캐시 최대 보관 건수 |

## Decision Module · 판정 모델 (Jev · JevStyle)

| 변수 | 기본값 | 설명 |
|---|---|---|
| `DECISION_ADDR` | `0.0.0.0:8082` | Decision Module HTTP 바인딩 주소 |
| `DECISION_PROVIDER` | `jev` *(개발 `mock`)* | 판정 프로바이더 (`jev`, `jevstyle`, `rules`, `mock`) |
| `JEV_API_KEY` | 필수 (`jev`/`jevstyle`) | Jev 또는 JevStyle 인증 키 |
| `JEV_URL` / `JEV_MODEL` | 프로바이더 프리셋 | 커스텀 프록시 URL 및 모델 이름 |
| `JEV_TIMEOUT_MS` | `3000` | 단일 판정 API 요청 타임아웃(1~10,000ms) |
| `WITHHUMAN_DEVIATION_DENY` / `_REVIEW` | `0.3` / `0.15` | <span class="node">Request</span> 원인 호출의 이탈 점수 차단·검토 기준 |
| `WITHHUMAN_UNTRUSTED_DEVIATION_DENY` / `_REVIEW` | `0.3` / `0.15` | <span class="node">Segment</span>/`none` 원인 호출의 차단·검토 기준 |
| `WITHHUMAN_TRACE_MAX_SEGMENTS` / `_MAX_CAUSES` | `16` / `30` | 1차 추적에 포함하는 최대 도구 결과·원인 후보 수 |
| `WITHHUMAN_TRACE_CAUSE_CHARS` / `_TEXT_CHARS` | `12000` / `1500` | 판정 모델 전송 최대 글자 수 (`jevstyle`은 `3000`/`600`) |
| `WITHHUMAN_TRACE_MAX_INTENTS` | `20` | 1차 질의에 포함하는 최근 턴 <span class="node">Intent</span> 수 |
| `WITHHUMAN_PARENT_MAX_HOPS` | `50` | <span class="node">SubGraph</span> 부모 경로 최대 추적 단계 수 |
| `WITHHUMAN_TOOL_CATEGORIES` | 미설정 | 도구별 카테고리 오버라이드 CSV 경로 (`tool_name,category`) |
| `WITHHUMAN_DEGRADED_FAILURES` / `_SECONDS` | `3` / `60` | 서킷 브레이커 진입 연속 실패 횟수 및 유지 시간(초) |

## Storage (PostgreSQL · Redis) · Personal

| 변수 | 기본값 | 설명 |
|---|---|---|
| `DATABASE_URL` | 필수 | PostgreSQL 16 연결 문자열 |
| `DATABASE_POOL_SIZE` | `16` | 서비스별 PostgreSQL 커넥션 풀 크기 |
| `REDIS_URL` | 미설정 (로컬 메모리) | Collector 공유 상태용 Redis 연결 문자열 |
| `WITHHUMAN_VIEWER_PASSWORD` | 미설정 | 읽기 전용 Viewer 계정(`withhuman_viewer`) 비밀번호 |
| `WITHHUMAN_HOME` / `WITHHUMAN_PG_PASSWORD` | Personal 필수 | `withhuman-local` 내장 PostgreSQL 데이터 폴더 및 비밀번호 |

## 보안 운영 · Wazuh EDR (Enterprise)

| 변수 | 기본값 | 설명 |
|---|---|---|
| `WITHHUMAN_ADMIN_TOKEN` | 미설정 | 관리 · 트리아지 API(`/v1/admin/*`) Bearer 토큰 |
| `WITHHUMAN_REQUIRE_KEY` | `off` | 유효한 사용자 키(`whk_...`)가 없는 Hook 거부 여부 (`on`/`off`) |
| `WITHHUMAN_KEY_CACHE_MS` | `5000` | 키 검증·기기 정지 상태 캐시 유지 시간(ms) |
| `WITHHUMAN_DISTRUSTED_SOURCE_DENY` | `0` | `1` 설정 시 비신뢰 출처 원인 호출을 <span class="verdict review">REVIEW</span> 대신 <span class="verdict deny">DENY</span> |
| `WITHHUMAN_WAZUH_URL` | 미설정 (비활성) | Wazuh 서버 API 주소 (`https://<manager>:55000`) |
| `WITHHUMAN_WAZUH_USER` / `_PASSWORD` | URL 설정 시 필수 | Wazuh 읽기 전용 API 계정(`readonly` 역할) |
| `WITHHUMAN_WAZUH_SYNC_INTERVAL_SECS` | `120` | Wazuh 동기화 주기(초, 최소 60초) |
| `WITHHUMAN_WAZUH_MAX_REQUESTS_PER_MINUTE` | `150` | Wazuh 매니저 요청 속도 제한(`0`은 무제한) |
| `WITHHUMAN_WAZUH_CA_FILE` / `_TLS_SKIP_VERIFY` | 미설정 / `0` | 사설 CA PEM 경로 또는 TLS 검증 생략(동시 사용 불가) |

## 관련 문서

- [Quickstart & Deployment](/docs/ko/getting-started/quickstart/)
- [Architecture at a Glance](/docs/ko/getting-started/architecture/)
- [API Reference](/docs/ko/references/api-reference/)
