---
title: Goals
description: WithHuman 엔진이 달성하려는 목표, 대상, 그리고 다루지 않는 범위를 정리합니다.
---

## Goals

### 1. 의도 이탈 탐지와 차단 (Intent Deviation)

사용자의 요청과 다르게 행동하는 에이전트를 실행 직전에 잡습니다. 외부 콘텐츠에 심긴 지시뿐 아니라 에이전트가 자율적으로 요청 범위를 벗어나는 경우도 함께 다룹니다. → [Motivation](/docs/ko/overview/motivation/#무엇이-문제인가요)

| 원인 | 목표하는 대응 |
|---|---|
| 외부 콘텐츠의 지시 | 에이전트가 읽은 문서·웹·도구 결과의 지시에 따라 사용자가 시키지 않은 행동을 하려 할 때, 그 원인을 추적해 차단하거나 확인을 요청합니다. |
| 에이전트의 자율적 이탈 | 요청과 무관한 파일 수정, 되돌리기 어려운 파괴적 명령, 사전에 승인되지 않은 외부 전송이나 설정 변경처럼 사용자 의도를 넘어선 행동을 판별해 통제합니다. |

### 2. 실시간 사전 판정과 Fail-Closed (Real-Time Decision & Fail-Closed)

사고가 난 뒤에 로그를 분석하는 사후 탐지가 아니라, 에이전트가 도구를 실행하기 직전(<span class="hook">PreToolUse</span>)에 개입해 실행 여부를 결정합니다.

- **작업 흐름을 해치지 않는 실시간 판정**: 에이전트의 도구 실행을 가로채 짧은 시간 안에 <span class="verdict allow">ALLOW</span> · <span class="verdict review">REVIEW</span> · <span class="verdict deny">DENY</span>를 반환해, 정상적인 개발 흐름을 끊지 않으면서 위험한 호출만 사전에 막습니다.
- **장애 시에도 안전한 Fail-Closed**: 엔진에 연결할 수 없거나 시간 안에 판정을 마치지 못한 경우 호출을 무작정 통과시키지 않습니다.
- **보조 모델 장애 시 연속성**: 판정 보조 모델에 연속 장애가 발생해도 시스템을 멈추거나 통제를 풀지 않고, 호출 등급과 규칙 중심의 안전 모드로 전환해 최소 보호를 유지합니다.

### 3. 등급 기반 차등 통제 (Graded Control & Evidence-Based DENY)

모든 도구 호출을 똑같이 막거나 매번 사용자에게 묻지 않고, 도구의 실시간성과 가역성에 따라 통제 강도를 달리합니다.

- <span class="verdict allow">ALLOW</span>: 정상적인 읽기·탐색이나 사용자 요청과 부합하는 안전한 작업은 방해 없이 통과시킵니다.
- <span class="verdict review">REVIEW</span>: 되돌리기 어렵거나 확신이 경계에 있는 호출만 사람에게 확인을 요청해 승인 피로를 줄입니다. 확인 UI를 지원하지 않는 에이전트에서는 안전하게 차단으로 처리합니다.
- <span class="verdict deny">DENY</span>: 에이전트 자체 보호 설정·Hook을 바꾸려는 시도나, 외부 콘텐츠의 지시·의도 이탈 근거가 명확한 호출은 즉시 차단합니다.
- **최소 정보 노출**: 차단 시 에이전트에는 차단 사실과 최소한의 안내만 전달하고, 구체적인 원인 문단이나 보안팀 사유는 노출하지 않아 우회 시도를 막습니다.

### 4. 실용적인 연산·토큰 비용 (Low Compute & Token Cost)

행동의 인과 구조를 규명하되, 기존 인과 추적 연구보다 지연 시간과 토큰 소비를 실무에서 쓸 수 있는 수준으로 낮춥니다. → [Research](/docs/ko/references/research/)

- 보호 설정 위반이나 호출 등급 분류처럼 규칙으로 끝낼 수 있는 단계는 **판정 보조 모델** 호출 없이 처리합니다.
- 판정 보조 모델([JevStyle](/docs/ko/engine/decision/jev-and-degraded-mode/))에는 턴의 <span class="node">Intent</span>와 후보 문단을 구조화된 질의로 전달해, **정상 호출은 빠르게 통과**시키고 의심스러운 호출에 한해서만 추가 확인을 거칩니다.
- 에이전트 LLM을 다시 실행하거나 입력을 변형해 반복 실행하는 방식, **반사실 재실행을 쓰지 않아 연산 부담이 낮습니다**.
- 현재 기본 운영에는 Jev를 사용하지만, 외부·개인 사용자는 무료 호환 모델인 **JevStyle**로 동일한 판정 구조를 **시험·운영할 수 있습니다**.

기존 연구와의 정량 비교 지표와 판정 지연·비용 측정 결과는 Evaluation 문서에서 확인할 수 있습니다. → [Evaluation](/docs/ko/references/evaluation/)

### 5. 비전문가와 보안팀을 위한 가시성 (Visibility & Evidence)

보안 비전문가와 보안팀 모두 에이전트의 행동과 그 원인을 한눈에 확인할 수 있게 합니다.

- 세션의 요청·의도·도구 호출·결과·원인 연결을 영속 실행 그래프로 기록해, **<span class="blue">"</span>이 호출이 어느 문서의 어느 문단 때문에 나왔는지<span class="blue">"</span>** 추적할 수 있게 합니다. → [Architecture at a Glance](/docs/ko/getting-started/architecture/)
- 판정마다 호출 정보, 결과, 원인 문단과 근거를 구조화된 기록으로 남겨 비전문가도 맥락을 이해할 수 있습니다.
- 보안팀은 전용 Viewer로 세션 그래프를 조회하고, 위험 세션 분류와 비신뢰 출처 등록으로 후속 호출을 즉시 통제할 수 있습니다. → [Triage & Evidence](/docs/ko/operations/triage-and-evidence/)

### 6. 런타임 비의존 Add-On (Runtime-Agnostic Add-on)

에이전트나 AI Gateway의 내부 코드를 수정하지 않고 부착할 수 있는 Add-On 방식을 유지합니다.

| 연동 지점 | 방식 | 현재 지원 |
|---|---|---|
| Agent Hook / Plugin | 에이전트가 도구 실행 전후에 이벤트를 엔진으로 보내고, 응답에 따라 실행을 허용·확인·차단합니다. | Claude Code, Codex CLI, Cursor CLI, Hermes Agent, OpenClaw, Copilot CLI, Antigravity CLI (7종) |
| AI Gateway Authorization | AI Gateway가 MCP 등 외부 요청을 넘기기 전에 엔진에 인가를 묻습니다. | AgentGateway (기본 MCP 집행은 Hook, AI Gateway 집행 선택 가능) |

새 에이전트를 지원할 때도 어댑터 계층만 추가하면 동일한 그래프 기록과 판정 파이프라인을 **그대로 재사용**할 수 있습니다. → [Adapter Contract & Adding an Agent](/docs/ko/references/adapter-contract/)

## 대상

<mark>WithHuman</mark>은 동일한 판정 엔진을 개인용과 기업용 두 가지 프로필로 제공합니다. → [Quickstart & Deployment](/docs/ko/getting-started/quickstart/)

| 대상 | 실행 구성 | 활용 목적 |
|---|---|---|
| 개인 개발자 | 로컬 단일 프로세스(`withhuman-local`) 또는 로컬 Docker Compose | 별도 인프라 없이 내 PC에서 에이전트가 어떤 근거로 도구를 호출하는지 관찰하고, 필요 시 직접 차단 정책을 적용 |
| 기업 및 보안팀 | 중앙 배포(Docker Compose / AWS EKS) | 7종 에이전트 중앙 보호, 기기·사용자 키 관리, 분실·침해 기기 즉시 정지, 세션 트리아지·비신뢰 출처 통제, EDR 연계 미보호 에이전트 탐지 |

## Non-goals

| 하지 않는 일 | 이유 |
|---|---|
| 프롬프트·글 내용 필터링 | 글 자체의 유해 표현이나 금칙어를 검사하는 것이 아니라 그 글이 도구 호출의 원인이 되었는지를 판정하기 때문에, 내용 필터링은 여기서 다루지 않습니다. |
| 모델 자체의 정렬·학습 | 에이전트가 사용하는 모델 종류와 무관하게 외부에서 일관된 기준으로 판정하는 것이 목표이기 때문에, 모델 미세 조정이나 정렬은 여기서 다루지 않습니다. |
| 사용자가 직접 요청한 정상 행동의 차단 | 요청과 어긋나는 이탈이나 확인이 필요한 고위험 호출에만 개입해 정상적인 작업 흐름은 유지해야 하기 때문에, 사용자가 직접 의도한 행동의 차단은 여기서 다루지 않습니다. |
| 샌드박스·OS 권한 격리 대체 | 엔진은 Hook이 보고한 호출의 원인과 의도 일치 여부를 판정할 뿐 실행 코드의 안전성이나 프로세스 격리를 대신할 수 없기 때문에, 샌드박스나 OS 권한 격리는 여기서 다루지 않습니다. |
| 범용 DLP 솔루션 대체 | 저장 전 비밀번호·API 키·개인정보 마스킹은 제공하지만 사내 문서 기밀 등급 분류와 반출 통제는 별도 영역이기 때문에, 범용 DLP 기능은 여기서 다루지 않습니다. |
