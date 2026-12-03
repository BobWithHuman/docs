---
title: EDR Integration (Wazuh)
description: 사내 EDR(현재 Wazuh 지원)에서 전체 단말 목록과 프로세스 정보를 가져와 WithHuman 기기 목록과 대조하고, Hook 없이 실행되는 AI 코딩 에이전트를 찾아내는 방법을 안내합니다.
---

<div class="ops-intro not-content">
  <div class="ops-intro-head">
    <span class="qs-pill blue">Enterprise 전용</span>
    <span class="ops-intro-title">왜 EDR 연동이 필요한가요?</span>
  </div>
  <dl class="ops-intro-list">
    <dt>해결하는 문제</dt>
    <dd>WithHuman은 <strong>Hook이 설치된 기기</strong>만 스스로 파악할 수 있습니다. 사내 전체 PC 중 아직 Hook을 안 깐 기기가 몇 대인지, 그 기기에서 누군가 몰래 AI 코딩 에이전트를 쓰고 있는지는 WithHuman 단독으로는 알 수 없습니다.</dd>
    <dt>제공 서비스</dt>
    <dd>사내 전체 단말을 이미 관리 중인 <strong>EDR에서 단말 목록 · 하드웨어 시리얼 · 실행 프로세스 정보를 주기적으로 가져옵니다.</strong> 이를 WithHuman 기기 인벤토리(<code>clients</code>)와 대조해 Viewer에서 ① <strong>Hook 미설치 단말</strong>과 ② <strong>Hook 없이 AI 에이전트가 실행된 시점</strong>을 한눈에 보여줍니다.</dd>
    <dt>지원 EDR 범위</dt>
    <dd>현재는 오픈소스 EDR인 <strong>Wazuh</strong> 연동을 기본 구현했습니다. 내부 저장 테이블(<code>edr_devices</code> · <code>edr_sightings</code>)과 기기 매칭 로직은 특정 벤더에 종속되지 않은 공통 모델로 분리되어 있어, 다른 EDR 연동 어댑터도 같은 구조로 확장할 수 있습니다.</dd>
  </dl>
</div>

## Wazuh 연동 설정

Wazuh 연동은 각 단말마다 따로 설정하는 것이 아니라, **Generator가 중앙 Wazuh 매니저 API(`https://<manager>:55000`)를 직접 조회**하는 방식입니다. 따라서 **OS와 무관하게 서버 배포 설정에 한 번만 추가**하면 됩니다.

📍 사전에 Wazuh 매니저에서 `agent:read`, `syscollector:read` 권한을 가진 읽기 전용 API 계정(기본 `readonly` 역할)을 준비하세요.

### Docker Compose 설정 예제

`.env` 파일에 Wazuh 접속 정보를 추가한 뒤 컨테이너를 재기동합니다.

```dotenv
# .env
WITHHUMAN_WAZUH_URL=https://wazuh.example.com:55000
WITHHUMAN_WAZUH_USER=withhuman
WITHHUMAN_WAZUH_PASSWORD=replace-with-readonly-api-password
# 선택: 동기화 주기(초)와 분당 요청 한도
WITHHUMAN_WAZUH_SYNC_INTERVAL_SECS=120
WITHHUMAN_WAZUH_MAX_REQUESTS_PER_MINUTE=150
```

사내 사설 CA나 자체 서명 인증서를 쓰는 Wazuh 매니저라면, `compose.override.yaml`로 PEM 인증서를 Generator 컨테이너에 마운트하고 `WITHHUMAN_WAZUH_CA_FILE=/etc/withhuman/wazuh/ca.pem`을 함께 지정합니다.

```yaml
# compose.override.yaml (사설 CA / 자체 서명 인증서 사용 시)
services:
  generator:
    volumes:
      - ./wazuh-ca.pem:/etc/withhuman/wazuh/ca.pem:ro
```

설정을 마친 뒤 엔진을 반영하고 Generator 로그에서 동기화가 정상 실행되는지 확인합니다.

```bash
docker compose up --detach --wait
docker compose logs -f generator
```

### Kubernetes (Helm) 설정 예제

클러스터 배포에서는 `deploy/k8s/withhuman/values.yaml`의 `generator.wazuh` 항목을 활성화하고, Kubernetes Secret에 `wazuh-password`(필요 시 `wazuh-ca`) 키를 넣습니다.

```yaml
generator:
  wazuh:
    url: "https://wazuh.example.com:55000"
    user: "withhuman"
    syncIntervalSecs: 120
    maxRequestsPerMinute: 150
    caFromSecret: false    # Secret의 wazuh-ca PEM으로 검증할 때 true
    tlsSkipVerify: false   # caFromSecret과 동시 사용 불가
```

### 환경 변수 전체 목록

| 변수 | 기본값 | 설명 |
|---|---|---|
| `WITHHUMAN_WAZUH_URL` | 비어 있음 (비활성) | Wazuh 서버 API 주소 (`https://<manager>:55000`) |
| `WITHHUMAN_WAZUH_USER` · `WITHHUMAN_WAZUH_PASSWORD` | URL 설정 시 필수 | 읽기 전용 API 사용자 이름 및 비밀번호 |
| `WITHHUMAN_WAZUH_SYNC_INTERVAL_SECS` | `120` | 단말 정보 동기화 주기(초, 최소 60초) |
| `WITHHUMAN_WAZUH_MAX_REQUESTS_PER_MINUTE` | `150` | Wazuh 매니저 요청 속도 제한(기본 한도 300/분; `0`은 무제한) |
| `WITHHUMAN_WAZUH_CA_FILE` | 비어 있음 (공인 CA) | 사설 CA 또는 자체 서명 인증서 PEM 파일 경로(컨테이너 내부 경로) |
| `WITHHUMAN_WAZUH_TLS_SKIP_VERIFY` | `0` | `1` 설정 시 인증서 검증 생략(CA 파일과 동시 사용 불가) |

Generator가 여러 인스턴스로 실행되는 클러스터에서는 한 번에 한 인스턴스만 교대로 동기화를 수행합니다. 동기화가 실패하면 기존 데이터를 유지한 채 다음 주기에 다시 시도합니다.

---

## 가져온 단말 정보 사용

### EDR 단말과 WithHuman 등록 기기(`clients`) 매칭

Generator는 Wazuh에서 가져온 단말 목록을 `edr_devices`에 저장한 뒤, WithHuman에 등록된 `clients`와 같은 기기인지 대조해 `clients.edr_agent_id`와 `clients.edr_status`를 연결합니다.

- **하드웨어 시리얼 우선 일치**: 양쪽 모두 유효한 시리얼이 있으면 시리얼 번호가 일치할 때만 같은 기기로 봅니다. 클라이언트는 메인보드·플랫폼 시리얼(`serial`)과 보조 시리얼(`other_serials`: Windows BIOS, Linux 시스템 시리얼)을 함께 보고하며, 하나라도 일치하면 매칭됩니다. `To Be Filled By O.E.M.` 같은 펌웨어 기본 문자열은 시리얼이 없는 것으로 취급합니다.
- **호스트명 보조 매칭**: 양쪽 중 어느 한쪽의 시리얼이 비어 있을 때만 대소문자와 도메인 접미사를 제거한 호스트명(`Mac-1.local` → `mac-1`)으로 매칭합니다.

### 단말에서 AI 코딩 에이전트 실행 여부 탐지

Wazuh Syscollector가 수집한 프로세스·패키지 목록에서 **6종 에이전트**의 존재 여부를 판별합니다.

- **실행 중인 프로세스 우선**: 각 에이전트의 바이너리 이름(`claude`, `codex`, `cursor-agent`, `agy`, `openclaw` 등), 네이티브 설치 경로, npm 패키지 실행 경로, Cursor 에디터 바이너리를 매칭합니다. 일반 데스크톱 앱(`Claude`, `Claude Helper`)이나 OS 헬퍼(`CursorUIViewService`, `libxcursor`)는 제외합니다.
- **설치 패키지 보조 탐지**: 최근 스캔 시점에 실행 중이지 않더라도 설치된 패키지 목록에 해당 에이전트가 있으면 `edr_devices.agent`에 기록합니다(이 경우 실행 시각 `running_at`은 `NULL`).

---

## 저장 테이블과 OS별 수집 한계

| 테이블 | 담겨 있는 정보와 보관 정책 |
|---|---|
| `edr_devices` | EDR에서 가져온 최신 사내 전체 단말 스냅샷(`agent_id`, `name`, `os`, `status`, `serial`, `agent`, `running_at`, `synced_at`). EDR에서 제거된 단말은 다음 동기화 시 함께 삭제됩니다. |
| `edr_sightings` | AI 코딩 에이전트가 실제로 실행 중이던 프로세스 스캔 이력(`agent_id`, `running_at`, `agent`, `command`). 단말이 EDR에서 빠져도 이력은 남으며 **30일이 지난 기록은 자동 삭제**됩니다. |

Viewer는 `edr_sightings`의 실행 시각과 해당 기기의 Hook 세션 기록을 대조해, **Hook 보호 없이 코딩 에이전트가 실행된 구간**을 보안팀에 표시합니다.

### OS별 커맨드라인 수집 한계

Wazuh Syscollector는 기본 약 1시간 주기의 스냅샷으로 프로세스를 수집하며, OS에 따라 가져올 수 있는 정보 수준이 다릅니다.

| OS | `edr_sightings.command` 수집 범위 | 참고 |
|---|---|---|
| **Linux** | 실행 파일과 인자 전체(최대 1,000자) | `claude -p ...`, `codex exec ...` 등 전체 확인 가능 |
| **Windows** | 실행 파일 경로만 수집 | 인자는 포함되지 않음 |
| **macOS** | 프로세스 이름만 수집 (`command`는 `NULL`) | npm(`node`)으로 실행한 Claude Code · Codex는 실행 스캔에 잡히지 않을 수 있음 |

---

## 다음 문서

- [Device Inventory & Keys](/docs/ko/operations/inventory-and-keys/): WithHuman 클라이언트 자동 등록, 사용자 키, 긴급 기기 정지
- [Viewer & Maintenance](/docs/ko/operations/viewer-and-maintenance/): Viewer 접속과 PostgreSQL 유지보수 명령
- [Configuration](/docs/ko/references/configuration/): 전체 환경 변수 레퍼런스
