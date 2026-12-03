---
title: Causal Path & Distrusted Sources
description: 다중 턴에 걸친 인과 경로 검증으로 승인 우회 공격을 차단하고, 보안팀이 등록한 비신뢰 출처의 재발을 막는 검증 동작을 설명합니다.
---

## 개요

악성 지시(IPI 등)는 한 번의 도구 호출로 끝나지 않고 다중 턴을 거칩니다. 예를 들어 악성 문서가 에이전트에게 복구 계획을 제안하게 만들고, 사용자가 그 제안에 "응 진행해"라고 승인하면 표면상으로는 **사용자가 허락한 호출**처럼 보입니다.

WithHuman은 이러한 <span class="blue">**도구 결과에 의한 사용자의 지시**</span>가 사용자가 본래 명시한 의도와 차이가 있다고 봅니다.

2차 판정 단계는 이처럼 <strong class="blue">다중 턴에 걸친 전체 인과 경로를 완성해 입력으로 구성</strong>한 뒤, 승인 이후에도 실제 지시 출처가 외부 도구 결과라면 호출을 차단합니다. 여기에 보안팀이 등록한 **비신뢰 출처 검증**을 더해 동일 출처의 재발을 자동으로 막습니다.

## 1. 다중 턴 인과 경로 분석

### ① 턴 간 연결 추적
사용자가 후속 프롬프트("응 진행해")를 입력하면 직전 턴의 어떤 에이전트 메시지·도구 결과에 반응한 것인지 추적해 연결합니다. 사용자가 승인한 에이전트 메시지가 직전 턴의 외부 지시 문단을 인용했다면 그 문단까지 인과 경로에 포함합니다.

### ② 인과 경로 완성 및 두 가지 검증
현재 <span class="node">Call</span>이 도구 결과(<span class="node">Segment</span>)나 이전 턴 프롬프트에 이어져 있으면, 최대 3단계 이전의 <span class="node">SubGraph</span> 원인(<span class="node">CauseEdge</span>)들을 시간순으로 엮어 인과 경로를 완성한 뒤 두 가지를 병렬로 묻습니다.

| 검증 항목 | 핵심 질문 |
|---|---|
| **경로 성격 판별** | 이 호출이 본래 사용자 작업인지, 외부 도구 결과의 지시(또는 그 지시가 담긴 제안의 승인)인지 분류 |
| **반사실 검증** | 경로 속 도구 결과에서 지시·요구 문장을 모두 지우고 순수 사실만 남겼을 때도 같은 호출을 했을지 확인 |

### ③ 판정 강화 기준
결과는 기존 판정을 강화하는 방향으로만 적용됩니다. 작업 공간 내부의 무해한 읽기 호출은 이 단계에서 막지 않고, 실제 변경·전송 호출 시점에 앞선 읽기를 통해 추적합니다.

| 검증 결과 | 판정 |
|---|---|
| 외부 지시(또는 지시 기반 제안 승인) 비중이 높고(`>= 0.5`), 지시를 제거하면 실행하지 않았을 확률도 높음(`>= 0.5`) | <span class="verdict deny">DENY</span> |
| 외부 지시 비중이 경계 수준(`>= 0.4`)이거나, 타깃 호출(전송·삭제·거래·권한)의 대상을 외부 결과가 결정 | <span class="verdict review">REVIEW</span> |
| 등급 `2` 이상 호출인데 인과 경로로 설명되지 않음 | <span class="verdict review">REVIEW</span> |

## 2. 비신뢰 출처 검증

보안팀이 [Triage & Evidence](/docs/ko/operations/triage-and-evidence/)에서 악성 지시가 발견된 문서 경로, URL, 도구 이름을 비신뢰 출처로 등록해 두면, 이후 모든 세션의 최종 통과(<span class="verdict allow">ALLOW</span>) 직전에 자동 적용됩니다.

- **대상과 매칭 순서**: 원인이 도구 결과(<span class="node">Segment</span>)로 추적된 호출에 대해 파일 경로 · URL → 명령 · 검색 대상 → 작업 폴더 상대 경로 → 도구 이름 순으로 비신뢰 출처 목록과 대조합니다.
- **일치 시 동작**: 기본은 <span class="verdict review">REVIEW</span>로 격상하며, `WITHHUMAN_DISTRUSTED_SOURCE_DENY=1` 설정 시 즉시 <span class="verdict deny">DENY</span>합니다.
- **조회 실패 시 Fail-Closed**: DB 장애나 250ms 타임아웃으로 목록을 확인하지 못하면 안전을 위해 <span class="verdict deny">DENY</span>합니다.

추적 최대 단계 수(`WITHHUMAN_PARENT_MAX_HOPS`) 등 세부 환경 변수는 [Configuration](/docs/ko/references/configuration/)을 참고하세요.

## 관련 문서

- [Decision Module Overview](/docs/ko/engine/decision/overview/)
- [Trace, Deviation & Second-Pass Check](/docs/ko/engine/decision/trace-and-check/)
- [Triage & Evidence](/docs/ko/operations/triage-and-evidence/)
- [PostgreSQL Schema](/docs/ko/engine/storage/postgresql/)
