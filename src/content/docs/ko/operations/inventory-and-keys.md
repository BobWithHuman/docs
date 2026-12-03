---
title: Device Inventory & Keys
description: 기기 인벤토리 등록, 사용자별 API 키 발급·폐기, 소유자 지정, 긴급 기기 정지 운영 방법을 안내합니다.
---

<div class="ops-intro not-content">
  <div class="ops-intro-head">
    <span class="qs-pill blue">Enterprise 전용</span>
    <span class="ops-intro-title">이 문서의 대상과 제공 서비스</span>
  </div>
  <dl class="ops-intro-list">
    <dt>대상 · 상황</dt>
    <dd>사내 여러 개발자 PC에 AI 코딩 에이전트를 배포해 중앙 관리하는 <strong>보안팀 · IT 관리자</strong>를 위한 문서입니다. Personal 프로필에서는 비활성화됩니다.</dd>
    <dt>제공 서비스</dt>
    <dd>조직 내 어떤 기기와 사용자가 에이전트를 쓰는지 <strong>자산 인벤토리</strong>로 파악하고(Viewer의 기기 · 사용자 현황 화면의 기반 데이터), 퇴사 · 키 유출 · 노트북 분실 시 <strong>사용자 키 폐기</strong>와 <strong>긴급 기기 정지(</strong>로 도구 호출을 즉시 차단합니다.</dd>
    <dt>주요 내용</dt>
    <dd>기기 자동 등록 항목, 사용자 키 발급 · 폐기, 기기 소유자 지정과 긴급 기기 정지(Device Stop) 방법을 안내합니다. 모든 관리 API(<code>/v1/admin/*</code>)는 <code>WITHHUMAN_ADMIN_TOKEN</code> Bearer 인증이 필요합니다.</dd>
  </dl>
</div>

## 기기 인벤토리 자동 등록

에이전트 설치 스크립트(`setup-project.sh` · `setup-project.ps1` · `configure.py`)를 실행하면 클라이언트가 엔진의 `POST /v1/clients/register`로 기기 정보를 자동 등록합니다. 설치 스크립트 실행 방법은 [Quickstart & Deployment](/docs/ko/getting-started/quickstart/)와 [Supported Agents](/docs/ko/getting-started/supported-agents/)를 참고하세요.

| 등록 항목 | 설명 |
|---|---|
| `client_id` · `team` | 기기 고유 식별자(`<team>/<uuid>`, `~/.config/withhuman/client-id` 저장)와 팀 이름 |
| 호스트 · OS · 계정 | `hostname`, `os`, `os_user`, 설치된 `agent` · `hook_version`, 프로젝트 경로(`client_projects`) |
| 하드웨어 시리얼 | 메인보드·플랫폼 시리얼(`serial`) 및 보조 시리얼(`other_serials`) — [Wazuh EDR](/docs/ko/operations/edr-wazuh/) 매칭에 사용 |
| 활동 시각 | 최초·최근 등록 시각(`registered_at`, `updated_at`) 및 최근 Hook 수신 시각(`first_seen`, `last_seen`, 30초 단위 갱신) |

설치 시점에 엔진에 연결할 수 없어도 로컬 Hook 설치는 정상 완료되며, 이후 Hook 이벤트가 도달하면 기기 레코드가 자동 생성됩니다.

---

## 사용자 키 발급 · 폐기

사용자 키(`whk_...`)는 각 Hook을 실제 사용자(이메일)에 연결하며, 퇴사·계정 침해 시 해당 사용자의 모든 에이전트 호출을 차단할 때 사용합니다. 엔진은 키 원문을 보관하지 않고 **SHA-256 해시**만 `api_keys` 테이블에 저장하며, 발급·폐기·차단 이력은 `key_events`에 감사 로그로 남깁니다.

### 키 발급 및 클라이언트 적용

```bash
# 1. 보안팀: 사용자 키 발급 (응답의 키 원문은 최초 1회만 표시)
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"actor": "security@example.com", "note": "MacBook Pro"}' \
  http://127.0.0.1:3000/v1/admin/users/ana@example.com/keys
```

개발자는 발급받은 키를 `WITHHUMAN_KEY=whk_...`(또는 `configure.py --key whk_...`)로 전달해 설치합니다. 키는 사용자 전용 권한으로 `~/.config/withhuman/key`에 저장됩니다.

### 키 강제 정책 (`WITHHUMAN_REQUIRE_KEY`)

| 설정 | 동작 |
|---|---|
| `WITHHUMAN_REQUIRE_KEY=off` *(기본)* | 유효한 키가 없는 Hook도 사용자 미지정 상태로 수신 |
| `WITHHUMAN_REQUIRE_KEY=on` | 유효한 키가 없는 Hook은 도구 호출 <span class="verdict deny">DENY</span> 및 기타 이벤트 거부 |

키 폐기로 사용자를 확실히 차단하려면 `WITHHUMAN_REQUIRE_KEY=on`을 켜 두어야 합니다(꺼 두면 사용자가 로컬 키를 지워 우회할 수 있습니다).

### 키 폐기

```bash
# 단일 키 폐기
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"actor": "security@example.com", "reason": "key rotated"}' \
  http://127.0.0.1:3000/v1/admin/keys/<key_id>/revoke

# 특정 사용자의 모든 키 일괄 폐기
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"actor": "security@example.com", "reason": "offboarding"}' \
  http://127.0.0.1:3000/v1/admin/users/ana@example.com/revoke
```

폐기된 키로 들어오는 도구 호출은 `WITHHUMAN_KEY_CACHE_MS`(기본 5초) 이내에 모든 Collector 인스턴스에서 즉시 차단됩니다.

---

## 기기 소유자 지정과 긴급 기기 정지 (Device Stop)

인벤토리는 기기마다 두 명의 사용자를 구분해 기록합니다.
- **`user_email`**: 해당 기기가 마지막으로 제시한 API 키의 소유자(자동 갱신)
- **`owner_email`**: 보안팀이 명시적으로 지정한 기기 자산 담당자(관리 API로만 변경)

`client_id`에는 슬래시(`<team>/<uuid>`)가 포함되므로 URL 경로에 넣을 때 `/`를 `%2F`로 인코딩해야 합니다.

### 기기 소유자 지정 · 해제

```bash
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"owner": "ana@example.com", "actor": "security@example.com"}' \
  http://127.0.0.1:3000/v1/admin/clients/platform%2F6f1c0d1e-0000-4000-8000-000000000000/owner
```

`"owner": null`을 보내면 소유자 지정을 해제합니다.

### 긴급 기기 정지

노트북 분실이나 침해가 의심될 때 해당 기기의 모든 <span class="hook">PreToolUse</span> 도구 호출을 **모드(`record` · `shadow` · `enforce`)와 무관하게** 즉시 <span class="verdict deny">DENY</span>합니다.

```bash
# 기기 정지
curl -X POST \
  -H "Authorization: Bearer $WITHHUMAN_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"stopped": true, "actor": "security@example.com", "reason": "lost laptop"}' \
  http://127.0.0.1:3000/v1/admin/clients/platform%2F6f1c0d1e-0000-4000-8000-000000000000/stop
```

- 정지 해제 시 `"stopped": false`를 전송합니다. 정지 중 거부된 호출 횟수(`stop_denied_count`)와 마지막 거부 시각(`stop_last_denied_at`)은 해제 후에도 감사 기록으로 남습니다.
- 정지 사유(`reason`)는 관리자 DB에만 기록되며, 에이전트나 단말에는 고정된 차단 메시지만 반환합니다.
- 정지 요청을 받은 Collector는 즉시 반영하고, 다른 Collector 인스턴스는 `WITHHUMAN_KEY_CACHE_MS`(기본 5초) 내에 반영합니다. 이미 <span class="hook">PreToolUse</span>를 통과해 실행 중인 명령은 중단하지 않으며, 다른 관찰용 Hook 이벤트는 계속 기록됩니다.

<div class="ops-caution not-content">
  <div class="ops-caution-head">
    <span class="qs-pill amber">적용 범위와 한계</span>
    <span>기기 정지 운영 시 반드시 확인할 사항</span>
  </div>
  <ul>
    <li><strong>OS 잠금(MDM)이 아닙니다</strong>: 설치된 Hook이 전송하는 <code>client_id</code>를 기준으로 도구 호출을 차단합니다. 단말에서 Hook을 제거하거나 <code>client_id</code>를 변경하면 기기 정지만으로는 막을 수 없습니다.</li>
    <li><strong>사용자 단위 차단은 키 폐기로 수행하세요</strong>: 퇴사자나 침해 계정의 모든 실행을 확실히 막으려면 <code>WITHHUMAN_REQUIRE_KEY=on</code>을 활성화한 상태에서 해당 사용자의 키를 폐기해야 합니다.</li>
    <li><strong>MCP 단독 경로 제외</strong>: Hook을 거치지 않고 AgentGateway MCP 경로만 단독 통과하는 호출에는 사용자 키 검증과 기기 정지가 적용되지 않습니다.</li>
  </ul>
</div>

---

## 다음 문서

- [Triage & Evidence](/docs/ko/operations/triage-and-evidence/): 세션 분류, 비신뢰 출처 등록, 호출별 근거 JSON 조회
- [EDR Integration (Wazuh)](/docs/ko/operations/edr-wazuh/): Wazuh 매니저 동기화와 미보호 에이전트 탐지
- [Viewer & Maintenance](/docs/ko/operations/viewer-and-maintenance/): 읽기 전용 Viewer 접속과 유지보수 명령
