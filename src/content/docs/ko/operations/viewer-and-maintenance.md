---
title: Viewer & Maintenance
description: Enterprise와 Personal 환경 모두에서 에이전트 실행 이력과 인과 그래프를 시각화하는 Viewer의 주요 기능, 실행·연결 방법, 저장소 유지보수 명령을 안내합니다.
---

<div class="ops-intro not-content">
  <div class="ops-intro-head">
    <span class="qs-pill green">Enterprise · Personal 공통</span>
    <span class="ops-intro-title">Viewer는 무엇을 하는 도구인가요?</span>
  </div>
  <dl class="ops-intro-list">
    <dt>대상 · 상황</dt>
    <dd>AI 코딩 에이전트가 실제로 무엇을 읽고 어떤 도구를 호출했는지 화면으로 확인하려는 <strong>개인 개발자(Personal)</strong>와 사내 전체 단말의 위험 현황을 관제하는 <strong>보안팀(Enterprise)</strong> 모두를 위한 시각화 도구입니다.</dd>
    <dt>제공 서비스</dt>
    <dd>사내망과 내 PC에서 일어나는 에이전트 활동을 단말 · 세션 · 도구 단위로 한눈에 보여주고, 노드 흐름에 따른 인과관계, 섀도우 AI와 위험 도구 현황, 민감정보 유출 경로와 자산 흐름을 추적할 수 있게 합니다.</dd>
    <dt>주요 내용</dt>
    <dd>Viewer가 제공하는 기능 카테고리, Personal · Enterprise별 Viewer 실행 및 연결 방법, 저장소 버전 확인과 운영 유지보수 명령을 안내합니다.</dd>
  </dl>
</div>

## Viewer에서 제공하는 기능

Viewer는 수집된 실행 그래프와 단말 정보를 6가지 운영 카테고리로 정리해 보여줍니다.

<div class="vw-list not-content">
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20v-4M10 20v-8M15 20V8M20 20V4"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">보안 현황 · 위험 순위</span>
      <span class="vw-scope">Enterprise · Personal</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">시간대별 차단 · 사용자 확인 · 고위험 허용 추이와 미처리 사건 목록을 보여줍니다. 확인이 필요한 대상을 <strong>단말별 · 세션별 · 도구별</strong> 위험 순위로 정렬해 우선 대응할 사건을 바로 찾을 수 있습니다.</p>
      <div class="vw-tags">
        <span class="vw-tag">단말별</span>
        <span class="vw-tag">세션별</span>
        <span class="vw-tag">도구별</span>
        <span class="vw-tag">미처리 사건 정렬</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.5 6h7M7.2 8.2 10.8 15.8M16.8 8.2 13.2 15.8"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">세션 인과 그래프</span>
      <span class="vw-scope">Enterprise · Personal</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">세션 시작점(사용자 요청)부터 도구 호출, 외부 응답 유도, 차단 지점까지 <strong>노드 흐름에 따른 인과관계</strong>를 경로 뷰와 순서 뷰로 추적합니다. 차단된 호출을 누르면 읽은 문서, 하려던 행동, 엔진 판정 근거가 함께 열립니다.</p>
      <div class="vw-tags">
        <span class="vw-tag">경로 뷰</span>
        <span class="vw-tag">순서 뷰</span>
        <span class="vw-tag">원인 문단 대조</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">단말 인벤토리 · 섀도우 AI</span>
      <span class="vw-scope ent">Enterprise 전용</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">단말별로 사용 중인 AI 에이전트, 연결된 MCP 서버, 최근 작업과 차단 · 처리 대기 건수를 집계합니다. EDR 단말 정보와 대조해 Hook 보호 없이 실행 중인 <strong>섀도우 AI 사용 건수</strong>를 식별합니다.</p>
      <div class="vw-tags">
        <span class="vw-tag">단말 현황</span>
        <span class="vw-tag">섀도우 AI 식별</span>
        <span class="vw-tag">EDR 연계</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 19h18L12 3zM12 10v4M12 17h.01"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">위험 도구 · MCP 현황</span>
      <span class="vw-scope">Enterprise · Personal</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">전체 및 단말별 MCP 서버와 도구를 <strong>결제 · 거래 · 전송 · 삭제 · 실행 · 변경 · 읽기</strong> 특성별로 분류해 사용량을 보여줍니다. 잠재적 위험 도구가 어느 단말에 설치돼 있고 얼마나 허용 · 차단되었는지 관리합니다.</p>
      <div class="vw-tags">
        <span class="vw-tag">도구 특성 분류</span>
        <span class="vw-tag">잠재 위험 도구</span>
        <span class="vw-tag">MCP 서버별 집계</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">민감정보 유출 · 자산 흐름</span>
      <span class="vw-scope">Enterprise · Personal</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">비밀번호 · API 키 · 토큰 · 금융정보가 <strong>어디서 유입되었는지</strong>(사용자 프롬프트 · 도구 결과 · 에이전트)부터 외부 반출 시도 · 차단 여부, <strong>어느 단말에서 나갔는지</strong>까지 자산 흐름과 책임 소재를 추적합니다.</p>
      <div class="vw-tags">
        <span class="vw-tag">유입 경로</span>
        <span class="vw-tag">반출 · 차단 추적</span>
        <span class="vw-tag">반출 단말 · 책임 소재</span>
      </div>
    </div>
  </div>
  <div class="vw-row">
    <span class="vw-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
    </span>
    <div class="vw-meta">
      <span class="vw-title">즉시 대처 · 팀 협업</span>
      <span class="vw-scope ent">Enterprise 전용</span>
    </div>
    <div class="vw-body">
      <p class="vw-desc">침해가 의심되는 단말은 화면의 <strong>킬스위치(단말 멈춤)</strong>로 사유를 기록하고 모든 도구 호출을 즉시 격리합니다. 사건별 검토 상태(확인 중 · 공격 확인 · 오탐 · 종결)를 팀과 공유하고 근거 데이터를 내보냅니다.</p>
      <div class="vw-tags">
        <span class="vw-tag">킬스위치 격리</span>
        <span class="vw-tag">검토 상태 공유</span>
        <span class="vw-tag">근거 내보내기</span>
      </div>
    </div>
  </div>
</div>

---

## Viewer 실행 및 연결 방법

Viewer는 사용하는 프로필에 따라 자동으로 붙거나 <span class="qs-pill green">Personal</span>, 읽기 전용 PostgreSQL 계정으로 연결해 사용합니다 <span class="qs-pill green">Enterprise</span>.

### 🔵 Personal 환경

WithHuman Personal 데스크톱 앱을 실행하면 내장 `withhuman-local` 엔진과 **내장 Viewer가 자동으로 연결**됩니다. 별도 비밀번호 입력이나 DB 설정 없이 내 PC에서 실행된 세션의 인과 그래프, 위험 도구 호출, 민감정보 흐름을 바로 확인할 수 있습니다.

별도 Viewer나 PostgreSQL 클라이언트에서 내장 저장소에 직접 접속하려면 실행 시 설정한 `WITHHUMAN_VIEWER_PASSWORD`로 아래 주소에 연결합니다.

```text
postgres://withhuman_viewer:<WITHHUMAN_VIEWER_PASSWORD>@127.0.0.1:47432/withhuman
```

### 🔵 Enterprise 환경

Enterprise에서는 보안팀이 엔진과 분리된 **읽기 전용 계정**(`withhuman_viewer`)으로 PostgreSQL에 접속해 전체 단말의 보안 현황을 조회합니다.

1. 엔진 `.env`에 `WITHHUMAN_VIEWER_PASSWORD`를 설정하고 서버를 실행합니다. Generator가 기동 시 읽기 전용 계정(`withhuman_viewer`)을 자동 생성하며, 조회 권한 외의 쓰기·삭제 권한은 모두 회수하고 사용자 API 키 해시도 제외합니다.
2. Viewer 앱의 **연결 설정**에 아래 PostgreSQL 연결 주소를 입력합니다(EKS 클러스터 환경에서는 RDS 프라이빗 엔드포인트 주소를 사용합니다).

```text
postgres://withhuman_viewer:<WITHHUMAN_VIEWER_PASSWORD>@127.0.0.1:15432/withhuman
```

3. Viewer 화면에서 **킬스위치(단말 멈춤)**, **세션 검토 상태 저장**, **근거 내보내기** 같은 쓰기 작업을 함께 쓰려면, 연결 설정에 엔진 주소(예: `http://127.0.0.1:3000`)와 `WITHHUMAN_ADMIN_TOKEN`을 추가로 입력합니다.

🔵 엔진 초기 실행과 `.env` 설정 방법은 다음을 참고하세요. → [Quickstart & Deployment](/docs/ko/getting-started/quickstart/)

🔵 킬스위치 · 검토 상태 공유 · 근거 내보내기의 세부 절차는 다음을 참고하세요.  →[Device Inventory & Keys](/docs/ko/operations/inventory-and-keys/) & [Triage & Evidence](/docs/ko/operations/triage-and-evidence/)

---

## 버전 호환성 확인과 운영 유지보수

### 엔진 · 스키마 버전 확인 (`GET /version`)

Viewer와 Personal 앱이 연결된 엔진의 호환 버전을 확인할 때는 Collector의 `GET /version`을 사용합니다. 응답에는 엔진 버전(`engine`), 실행 프로필(`profile`), PostgreSQL 스키마 버전(`schema`), Hook API 버전(`hook_api`), 공유 계약 버전(`contracts`)이 포함됩니다.

```bash
curl -s http://127.0.0.1:3000/version
```

### 저장소 유지보수 명령

Generator 바이너리는 과거 세션 데이터를 재정비하기 위한 두 가지 유지보수 명령을 제공합니다.

| 명령 | 서비스 중단 여부 | 용도 |
|---|---|---|
| `withhuman-generator reindex-paragraphs` | **중단 필요** (Generator · Decision Module 정지) | 문단 분할 규칙 변경 시 과거 이벤트의 문단 색인을 재구축(원본 토큰 키와 결과 단위 링크는 유지) |
| `withhuman-generator backtrack-secrets` | **무중단 가능** (세션 잠금 · 반복 실행 안전) | 과거 세션에서 뒤늦게 식별된 비밀번호 · API 키 · JWT를 이전 프롬프트와 도구 결과까지 소급 마스킹 |

```bash
# 예: Docker Compose 환경에서 과거 세션 시크릿 소급 마스킹 실행
docker compose run --rm --no-deps generator withhuman-generator backtrack-secrets
```

---

## 다음 문서

- [Device Inventory & Keys](/docs/ko/operations/inventory-and-keys/): 기기 등록, 사용자 키 발급·폐기, 킬스위치(기기 정지)
- [Triage & Evidence](/docs/ko/operations/triage-and-evidence/): 세션 검토 상태 공유, 악성 출처 등록, 근거 JSON 내보내기
- [EDR Integration (Wazuh)](/docs/ko/operations/edr-wazuh/): 사내 전체 단말 동기화와 섀도우 AI 탐지
- [PostgreSQL Storage](/docs/ko/engine/storage/postgresql/): 저장소 스키마 상세 구조
