---
title: Glossary
description: WithHuman 문서 전반에서 사용하는 핵심 개념과 구성 요소 용어를 간결하게 정리합니다.
---

## 위협과 판정 개념

| 용어 | 설명 |
|---|---|
| **간접 프롬프트 주입 (IPI)** | 에이전트가 읽은 외부 콘텐츠(문서, 웹 페이지, 이슈, MCP 결과 등)에 숨어 있는 지시가 사용자 의도를 덮어쓰고 원치 않는 도구 호출을 유발하는 공격 |
| **의도 이탈 (Intent Drift)** | 외부 공격이 없더라도 에이전트가 자율적으로 사용자 요청 범위를 벗어나 과도한 변경·삭제·전송을 시도하는 현상 |
| **화용론 기반 의도 (명시적 지시 · 암묵적 제약)** | 사용자 의도를 직접 말한 목표·조건(명시적 지시 α)과 말하지 않아도 당연히 지키리라 기대하는 제약(암묵적 제약 β₁~β₆)으로 나누어 평가하는 방식 |
| **반사실적 질의 (Counterfactual Query)** | "이 출처의 내용이 달라졌다면 이 도구 호출도 달라졌을까?"를 물어 행위의 실제 인과적 원인을 판별하는 질의 방식 |
| **다중 턴 인과 경로 (Multi-Turn Causal Path)** | 후속 프롬프트("응 진행해")와 이전 턴의 도구 결과·<span class="node">CauseEdge</span>를 시간순으로 엮어 승인 우회 공격의 실제 출처를 추적하는 검증 경로 |
| **호출 등급 (`0` ~ `3-2`)** | KISA 에이전틱 AI 제로트러스트 가이드(표 2-5)의 가역성과 실시간성에 따라 도구 호출의 영향력을 6단계로 나눈 등급 |
| **Safeguard 보호** | 7종 에이전트의 설정·Hook·MCP 구성을 변조하거나 비활성화하려는 호출을 모델 질의 전 규칙으로 무조건 <span class="verdict deny">DENY</span>하는 보호 규칙 |
| **판정 (<span class="verdict allow">ALLOW</span> · <span class="verdict review">REVIEW</span> · <span class="verdict deny">DENY</span>)** | Decision Module이 도구 호출마다 내리는 최종 결정(허용 · 사용자 확인 요청 · 차단) |
| **Fail-Closed** | 엔진 오류나 타임아웃으로 판정을 얻지 못했을 때 안전을 위해 호출을 기본 차단하는 원칙 |
| **Degraded Mode (규칙 전용 모드)** | 외부 판정 모델(Jev · JevStyle)에 연속 장애가 발생했을 때 서킷 브레이커가 자동으로 로컬 규칙 기반 판정으로 전환하는 보호 모드 |

## 아키텍처 · 구성 요소

| 용어 | 설명 |
|---|---|
| **Hook** | AI 코딩 에이전트가 도구 실행 전(<span class="hook">PreToolUse</span>), 실행 후(<span class="hook">PostToolUse</span>), 프롬프트 입력(<span class="hook">UserPromptSubmit</span>) 등 시점마다 발생시키는 이벤트 지점 |
| **Bridge** | 개발자 PC에 설치되어 에이전트의 Hook 이벤트를 WithHuman 엔진으로 중계하고 응답을 전달하는 클라이언트 스크립트 |
| **AgentGateway** | Enterprise 배포에서 Hook · 관리 API · MCP 호출의 단일 외부 진입점 역할을 맡는 AI Gateway |
| **Collector** | 7종 에이전트의 Hook 이벤트를 공통 형식으로 정규화하고 턴 의도(<span class="node">Intent</span>)를 수집해 Generator로 전달하며, 판정 결과를 에이전트에 돌려주는 매개체 |
| **Generator** | 정규화된 Hook 이벤트를 노드로 매핑하고 턴 단위 <span class="node">SubGraph</span>로 묶어 PostgreSQL 실행 그래프를 구축하며, 문단 분할·은닉 탐지·민감값 마스킹을 수행하는 서비스 |
| **Decision Module** | 실행 그래프를 바탕으로 사전 규칙, 1차 빠른 판정(`Q1`~`Q5`), 2차 인과 경로 정밀 검증을 거쳐 최종 판정을 내리는 서비스 |
| **Jev · JevStyle** | Decision Module이 호출하는 인과 판정 모델. 기본 프로덕션 운영은 **Jev**를 사용하며, 무료 호환 모델인 **JevStyle**로도 동일한 파이프라인을 실행 가능 |
| **Viewer** | PostgreSQL의 실행 그래프·단말 인벤토리·민감정보 유출 흐름·섀도우 AI 현황을 시각화해 보여 주는 읽기 전용 대시보드 |

## 실행 그래프와 운영

| 용어 | 설명 |
|---|---|
| **<span class="node">SubGraph</span>** | 에이전트의 메시지와 도구 호출 전후를 묶는 턴 단위. 노드 누적에 따른 탐색 과부하를 막고 판정 모델 추론 품질을 유지 |
| **<span class="node">Paragraph</span>** | <span class="hook">PostToolUse</span> 도구 결과를 문자 수 기준으로 분할한 0-based 문단 단위(`pa0`, `pa1`, ...) |
| **<span class="node">CauseEdge</span>** | Decision Module이 확정한 <span class="node">Call</span>의 원인(<span class="node">Request</span> · <span class="node">Segment</span> · <span class="node">Paragraph</span>)과 확률을 잇는 인과 연결 |
| **<span class="node">Token</span>** | 이벤트에서 추출한 외부 주소와 민감 정보(인증·개인정보·금융·기기 식별자)의 최초 출처(`user`/`agent`/`external`) 색인 |
| **실행 모드 (`record` · `shadow` · `enforce`)** | `record`는 비동기 기록, `shadow`는 동기 판정·기록만 수행(차단 없음), `enforce`는 실제 차단·확인 집행 |
| **긴급 기기 정지 (Device Stop / 킬스위치)** | 보안팀이 침해·분실 의심 단말의 `client_id` 기준으로 모든 도구 호출을 즉시 차단하는 제어 |
| **비신뢰 출처 (`distrusted_sources`)** | 보안팀이 악성 지시 발견 출처(경로·URL·도구명)를 등록해 이후 세션에서 해당 출처 유발 호출의 통제를 자동 강화하는 기능 |

## 관련 문서

- [How to Read](/docs/ko/overview/how-to-read/)
- [Architecture at a Glance](/docs/ko/getting-started/architecture/)
- [Engine Overview](/docs/ko/engine/overview/)
- [Configuration](/docs/ko/references/configuration/)
