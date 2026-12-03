---
title: API Reference
description: Collector, Generator, Decision Module이 제공하는 HTTP 및 gRPC 엔드포인트 요약과 OpenAPI 문서 안내입니다.
---

## OpenAPI (Swagger UI)

전체 요청·응답 JSON 스키마는 실행 중인 Collector의 **`/swagger-ui`**(OpenAPI 3.1)에서 바로 조회하고 테스트할 수 있습니다.

- Enterprise 내부 Collector: `http://127.0.0.1:8080/swagger-ui`
- Personal(`withhuman-local`): `http://127.0.0.1:47380/swagger-ui`

## 주요 엔드포인트 요약

### 외부 진입 (AgentGateway `:3000` → Collector `:8080`)

| 메서드 · 경로 | 인증 | 용도 |
|---|---|---|
| `POST /v1/hooks/{Event}` | 사용자 키 *(선택/필수)* | Claude Code 표준 Hook 수신 |
| `POST /v1/hooks/{agent}/{event}` | 사용자 키 *(선택/필수)* | 비-Claude Code 6종(`codex` · `cursor` · `hermes` · `openclaw` · `copilot` · `antigravity`) Hook 수신 |
| `POST /v1/clients/register` | 없음 | 설치 스크립트 실행 시 기기 인벤토리 · 시리얼 자동 등록 |
| `GET /healthz` | 없음 | 서비스 생존 확인 |
| `GET /version` | 없음 | 엔진 · 프로필 · 스키마 · Hook API · 계약 버전 조회 |

### 보안 운영 관리 API (`Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN`)

| 메서드 · 경로 | 용도 |
|---|---|
| `GET /v1/admin/clients` · `DELETE /v1/admin/clients/{client_id}` | 등록 기기 목록 조회 및 삭제 (`client_id`의 `/`는 `%2F` 인코딩) |
| `POST /v1/admin/clients/{client_id}/owner` | 기기 자산 소유자 지정 또는 해제 |
| `POST /v1/admin/clients/{client_id}/stop` | 긴급 기기 정지(킬스위치) 설정 또는 해제 |
| `POST /v1/admin/users/{email}/keys` | 사용자 API 키(`whk_...`) 발급 |
| `POST /v1/admin/keys/{key_id}/revoke` · `/v1/admin/users/{email}/revoke` | 단일 키 또는 사용자 전체 키 폐기 |
| `POST /v1/admin/sessions/{session_id}/mark` · `/v1/admin/sessions/mark` | 세션별 조사 상태 기록 (단건 · 최대 1,000건 일괄) |
| `POST /v1/admin/sources/distrust` | 악성 문서 경로 · URL · 도구명의 비신뢰 출처 등록 또는 해제 |
| `GET /v1/admin/sessions/{session_id}/calls/{seq}/evidence` | 호출별 차단 근거 JSON(`withhuman.evidence/v1`) 조회 |

### 내부 서비스 · AI Gateway 연동

| 서비스 · 프로토콜 | 경로 | 용도 |
|---|---|---|
| Collector (`:9000`, gRPC) | Envoy `extAuthz` `Check` | AgentGateway를 통과하는 MCP `tools/call` 판정 캐시 검증 |
| Generator (`:8081`, HTTP) | `POST /v1/events/{Event}` | Collector 정규화 이벤트의 실행 그래프 커밋 |
| Generator (`:8081`, HTTP) | `GET /v1/sessions/{id}/cursor` | Collector 재시작·만료 시 세션 순번 커서 복구 |
| Decision Module (`:8082`, HTTP) | `POST /v1/decide` | <span class="hook">PreToolUse</span> 커밋 직후 1차·2차 인과 판정 실행 |

내부 서비스 경로는 `WITHHUMAN_INTERNAL_TOKEN` 설정 시 `x-withhuman-internal` 헤더 검증이 적용됩니다.

## 관련 문서

- [Architecture at a Glance](/docs/ko/getting-started/architecture/)
- [Device Inventory & Keys](/docs/ko/operations/inventory-and-keys/)
- [Triage & Evidence](/docs/ko/operations/triage-and-evidence/)
- [Configuration](/docs/ko/references/configuration/)
