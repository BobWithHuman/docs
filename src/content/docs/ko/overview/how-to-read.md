---
title: How to Read
description: 문서 구성, 추천 읽기 순서, 요소별 시각 표기, 판정 값, 용어 기준을 안내합니다.
---

## 문서 구성

| 섹션 | 주요 대상 | 내용 |
|---|---|---|
| Overview | 모든 독자 | 엔진이 해결하려는 문제, 목표와 비목표, 현재 구현 상태, 문서 읽는 법 |
| Getting Started | 처음 보는 개발자·사용자 | 전체 아키텍처, 실행 사례(Walkthrough), 빠른 시작·배포, 7종 지원 에이전트 연결 |
| Security Operations | 보안팀·운영자 | 기기 인벤토리와 사용자 키, 긴급 기기 정지, 트리아지·근거 조회, Wazuh EDR, Viewer 운영 |
| Engine | 엔진 개발자 | 핵심 구현 원칙과 Collector, Generator, Decision Module, Storage(PostgreSQL · Redis) 내부 동작 |
| Reference | 필요할 때 찾아보는 사람 | 환경 변수, API 레퍼런스, 용어 사전(Glossary), 어댑터 규격, 평가·연구·변경 이력 |

### 추천 읽기 순서

- **처음 보는 독자**: [Motivation](/docs/ko/overview/motivation/) → [Architecture at a Glance](/docs/ko/getting-started/architecture/) → [Walkthrough](/docs/ko/getting-started/walkthrough/) → [Quickstart & Deployment](/docs/ko/getting-started/quickstart/)
- **보안팀 · 운영자**: [Goals](/docs/ko/overview/goals/) → [Architecture at a Glance](/docs/ko/getting-started/architecture/) → [Device Inventory & Keys](/docs/ko/operations/inventory-and-keys/) → [Triage & Evidence](/docs/ko/operations/triage-and-evidence/)
- **엔진 개발자**: [Architecture at a Glance](/docs/ko/getting-started/architecture/) → [Engine Overview](/docs/ko/engine/overview/) → 모듈별 상세 문서

## 요소별 시각 표기

문서에서는 코드 변수, Hook 이름, 실행 그래프 노드, 판정 값을 색과 모양으로 구분해 표기합니다. 서비스·제품명(Collector, Generator, Decision Module, PostgreSQL, Redis, AgentGateway, Viewer, JevStyle 등)은 별도 코드 박스 없이 일반 텍스트로 씁니다.

| 구분 | 표기 예시 | 의미 |
|---|---|---|
| 코드 · 변수 · 설정 | `WITHHUMAN_MODE`, `intent::mismatch`, `/v1/hooks/*` | 환경 변수, 설정값, API 경로, 규칙 키, 도구 이름 |
| Hook 이름 | <span class="hook">PreToolUse</span>, <span class="hook">PostToolUse</span>, <span class="hook">UserPromptSubmit</span> | 에이전트가 엔진으로 전달하는 Hook 이벤트 이름 |
| 그래프 노드 · 간선 | <span class="node">SubGraph</span>, <span class="node">Request</span>, <span class="node">Intent</span>, <span class="node">Call</span>, <span class="node">Paragraph</span>, <span class="node">CauseEdge</span> | 실행 그래프를 구성하는 노드와 간선 |
| 판정 값 | <span class="verdict allow">ALLOW</span>, <span class="verdict review">REVIEW</span>, <span class="verdict deny">DENY</span> | Decision Module의 최종 판정 결과 |
| 핵심 강조 · 이동 | <mark>핵심 개념</mark>, **굵게**, → [Grading & Safeguard Rules](/docs/ko/engine/decision/grading-and-rules/) | 문단 핵심 강조 및 상세 페이지 링크 |

## 판정 값

문서와 엔진 코드 모두 동일한 세 가지 판정 값을 사용합니다.

| 판정 값 | 뜻 | 비고 |
|---|---|---|
| <span class="verdict allow">ALLOW</span> | 도구 호출을 통과시킵니다. | 별도 차단 사유 없이 실행을 허용합니다. |
| <span class="verdict review">REVIEW</span> | 사람에게 실행 확인을 요청합니다. | 승인 UI를 지원하지 않는 에이전트(Codex, Cursor, Hermes, Copilot, Antigravity)에서는 안전하게 차단으로 처리합니다. |
| <span class="verdict deny">DENY</span> | 도구 호출을 차단합니다. | 에이전트에는 차단 사실과 최소 안내만 전달하고, 구체적 원인은 Evidence에 남깁니다. |

## 용어 기준

본문은 한국어로 쓰며, 낯선 개념이 처음 나올 때 `한국어(English)` 형태로 한 번 병기합니다. 문서 전체에서 자주 등장하는 핵심 명칭은 아래 기준으로 통일합니다.

| 용어 | 의미 |
|---|---|
| **Decision Module** | 인과 추적과 최종 판정을 담당하는 핵심 판정 서비스 |
| **JevStyle** (기본 운영: **Jev**) | 구조화 질의를 처리하는 판정 보조 모델. 기본 운영에는 Jev를 쓰며, 외부·개인 사용자는 무료 호환 모델인 JevStyle로 동일하게 실행 가능 |
| **AI Gateway** / **AgentGateway** | 일반 개념은 AI Gateway, WithHuman이 연동하는 구현체는 AgentGateway |
| **Hook** / **Bridge** | 연동 지점과 이벤트 개념은 Hook, 단말에서 Hook을 엔진으로 중계하는 클라이언트 스크립트는 Bridge |
| **Viewer** | 실행 그래프, 단말 인벤토리, 트리아지를 조회하는 관리자·사용자 화면 |
| **외부 콘텐츠** | 파일, 웹 페이지, 이슈, 도구 출력, MCP 응답 등 에이전트가 읽는 외부 입력 텍스트 |
| **가역성** | 도구 호출의 결과를 되돌릴 수 있는 정도(호출 등급 0~3-2의 핵심 기준) |
| **다중 턴** | 여러 번의 사용자 요청과 도구 호출을 거쳐 이어지는 대화·인과 흐름 |
| **비신뢰 출처** | 보안팀이 악성 지시가 확인된 경로·URL·도구명을 등록해 후속 호출을 자동 통제하는 대상(`distrusted_sources`) |

전체 용어 정의는 [Glossary](/docs/ko/references/glossary/)를, 문서가 기준으로 삼는 `withhuman-core` 커밋은 [Current Status](/docs/ko/overview/current-status/)를 참고하세요.
