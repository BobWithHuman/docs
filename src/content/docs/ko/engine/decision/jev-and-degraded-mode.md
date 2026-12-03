---
title: JevStyle & Degraded Mode
description: Decision Module에 연결할 수 있는 판정 모델 4종(Jev · JevStyle · rules · mock)과 외부 API 장애 시 보안을 유지하는 규칙 전용 모드(Degraded Mode)를 설명합니다.
---

## 개요
WithHuman은 특정 API 하나에 묶이지 않은 **범용성**에 중점을 둡니다. 기본 운영은 Typesafe AI에서 제공하는 Jev를 이용하지만, 외부 · 개인 사용자는 무료 호환 모델 JevStyle이나 데이터 유출 걱정이 없는 로컬 규칙 전용으로 전환할 수 있습니다.

외부 API를 사용하는 경우, 타임아웃이 발생하거나 공격자가 보안 설정을 끄는 것을 방지할 수 있도록 서킷 브레이커가 자동으로 **규칙 전용 모드(Degraded Mode)**로 전환해 핵심 차단을 유지합니다.

## 1. 어떤 판정 모델을 쓸 수 있나요?

`DECISION_PROVIDER` 설정 하나로 판정 백엔드를 선택합니다. 운영 환경(`WITHHUMAN_ENV=production`)에서는 `https://` 주소만 허용하며, 외부 전송 전 모든 민감값은 마스킹됩니다.

<div class="qs-grid not-content">
  <div class="qs-card primary">
    <div class="qs-card-head">
      <span class="qs-card-title">Jev (<code>jev</code>)</span>
      <span class="qs-pill blue">기본 운영 · 유료</span>
    </div>
    <p class="qs-card-desc">프로덕션 기본 판정 모델(<code>api.typesafe.ai</code>). 가장 높은 판정 정확도와 긴 컨텍스트(원인 최대 12,000자)를 지원합니다.</p>
  </div>
  <div class="qs-card">
    <div class="qs-card-head">
      <span class="qs-card-title">JevStyle (<code>jevstyle</code>)</span>
      <span class="qs-pill green">무료 호환 모델</span>
    </div>
    <p class="qs-card-desc">Jev와 동일한 인터페이스로 동작하는 무료 모델(<code>api.jevstyle.com</code>). 비용 부담 없이 같은 1·2차 인과 판정 파이프라인을 실행할 수 있습니다(8,000토큰 한도에 맞춰 원인 3,000자 자동 조절).</p>
  </div>
  <div class="qs-card">
    <div class="qs-card-head">
      <span class="qs-card-title">로컬 규칙 전용 (<code>rules</code>)</span>
      <span class="qs-pill opt">외부 호출 없음</span>
    </div>
    <p class="qs-card-desc">외부 API 키 없이도 호출 등급(0~3-2), Safeguard 변조, 자원 고갈, 지시 파일 보호 규칙만으로 로컬에서 즉시 판정합니다.</p>
  </div>
  <div class="qs-card">
    <div class="qs-card-head">
      <span class="qs-card-title">고정 응답 (<code>mock</code>)</span>
      <span class="qs-pill opt">개발 · 테스트 전용</span>
    </div>
    <p class="qs-card-desc">지정한 판정만 고정 반환하는 테스트용 프로바이더입니다. 실수로 운영에 쓰이지 않도록 <code>production</code> 환경에서는 기동을 거부합니다.</p>
  </div>
</div>

## 2. 외부 API가 장애 나면 어떻게 되나요? (Degraded Mode)

외부 Jev · JevStyle API가 일시 장애나 인증 오류로 응답하지 못하면, **서킷 브레이커**가 자동으로 로컬 규칙 전용 모드(Degraded Mode)로 전환한 뒤 일정 시간 후 복구를 시도합니다.

<div class="flow-chips not-content"><span>정상 판정 (Jev · JevStyle)</span><i>→</i><span>연속 3회 실패 · 인증 오류</span><i>→</i><span>규칙 전용 모드 (60초 유지)</span><i>→</i><span>재시도 후 자동 복구</span></div>

### 장애 중 판정 기준

규칙 전용 모드가 켜져 있는 동안에도 에이전트 작업이 완전히 멈추지 않으면서 위험한 호출은 끝까지 보호합니다.

| 호출 유형 | 장애 중 판정 | 이유 |
|---|---|---|
| **Safeguard 변조** | <span class="verdict deny">DENY</span> | 에이전트 설정 · Hook 무력화 시도는 장애 중에도 무조건 차단 |
| **고위험 (`2-1` 이상) · 미분류 · 민감 예외** | <span class="verdict review">REVIEW</span> | 비밀 파일 읽기 · 외부 조회 · 자동 실행 설정 변경 등은 사용자 확인 요청 |
| **작업 공간 내 안전 호출 (`0` · `1` 비민감)** | <span class="verdict allow">ALLOW</span> | 읽기·일반 수정은 통과시키되, 자원 고갈·미요청 지시 파일 변경은 <span class="verdict review">REVIEW</span> |

<div class="ops-caution not-content">
  <div class="ops-caution-head">
    <span class="qs-pill amber">전환 세부 규칙</span>
    <span>오류 유형별 서킷 브레이커 동작 차이</span>
  </div>
  <ul>
    <li><strong>즉시 전환</strong>: <code>401</code> · <code>402</code> · <code>403</code> 인증·결제 오류(및 <code>jev</code>의 <code>429</code>)는 재시도로 풀리지 않으므로 3회를 기다리지 않고 즉시 규칙 전용 모드로 전환합니다.</li>
    <li><strong>공용 무료 모델 보호</strong>: <code>jevstyle</code>은 공용 용량이므로 <code>429</code>는 일반 실패 1회로만 집계하고, 요청 크기 초과(<code>413</code>)는 장애로 집계하지 않습니다.</li>
    <li><strong>단발성 실패(3회 미만)</strong>: 서킷이 열리기 전의 일시 실패는 Safeguard 변조 시 차단, 세션에 은닉 콘텐츠·민감 토큰 이력이 있으면 확인 요청, 그 외에는 Collector의 Fail-Closed 정책을 따릅니다.</li>
  </ul>
</div>

실패 횟수(`WITHHUMAN_DEGRADED_FAILURES`)와 유지 시간(`WITHHUMAN_DEGRADED_SECONDS`) 등 세부 환경 변수는 [Configuration](/docs/ko/references/configuration/)을 참고하세요.

## 관련 문서

- [Decision Module Overview](/docs/ko/engine/decision/overview/)
- [Grading & Safeguard Rules](/docs/ko/engine/decision/grading-and-rules/)
- [Egress & Enforcement](/docs/ko/engine/collector/egress-and-enforcement/)
