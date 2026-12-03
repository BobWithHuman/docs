---
title: Research
description: 에이전트 행동의 인과관계를 추적해 간접 프롬프트 주입을 막는 선행 연구와 WithHuman의 설계 차이를 비교합니다.
---

## 개요

아래 연구는 모두 "이 도구 호출을 무엇이 시켰는가"를 따져 간접 프롬프트 주입(IPI)을 막습니다. 수치는 각 논문이 보고한 원문 기준이며, 모델·벤치마크 설정이 논문마다 달라 직접 비교 시 원문 표를 함께 참고해야 합니다. 대부분 에이전트를 다시 실행하거나 별도 LLM을 호출해 토큰·지연 비용이 늘고, 일부는 에이전트 구조를 바꿔야 합니다.

| 연구 | 원인을 정하는 방법 | 추가 비용 | 에이전트 구조 변경 |
|---|---|---|---|
| [CaMeL](#camel) | 계획(제어 흐름)과 데이터 흐름을 분리하고 값마다 출처 태그를 붙임 | 입력 토큰 2.82배, 출력 2.73배 | 필요 (P-LLM·Q-LLM·인터프리터로 대체) |
| [SARA](#sara) | 도구 출력의 행동 유도를 추적하고, 호출마다 목표·실행 체인·인자 근거를 심사 | 총 입력 토큰 약 1.91~2.21배 | 불필요 (에이전트와 실행기 사이 런타임) |
| [AttriGuard](#attriguard) | 도구 출력을 약화한 상태로 에이전트를 다시 실행해 같은 호출이 나오는지 비교 | 지연 약 3배 | 불필요 (외부 래퍼) |
| [AgentSentry](#agentsentry) | 도구 결과마다 4가지 반사실 조건으로 에이전트를 반복 재실행해 인과 효과 추정 | 수치 미보고 | 필요 (결정 지점 계측, 재실행 캐시) |
| [CausalArmor](#causalarmor) | 입력 구간을 하나씩 뺐을 때 호출 확률 변화(leave-one-out)로 영향도 측정 | 지연 약 1.2~1.3배 (정상 작업) | 불필요 (외부 가드레일, 별도 프록시 모델 필요) |

WithHuman은 에이전트를 수정하거나 재실행하지 않고 Hook으로 기록한 실행 그래프(<span class="node">SubGraph</span>)와 1차 빠른 허용·2차 인과 경로 검증으로 낮은 비용과 지연을 유지합니다. 벤치마크 비교 수치는 [Evaluation](/docs/ko/references/evaluation/)을 참고하세요.

## CaMeL

Debenedetti et al., "Defeating Prompt Injections by Design", arXiv:[2503.18813](https://arxiv.org/abs/2503.18813), 2025. Google, Google DeepMind, ETH Zurich.

| 항목 | 내용 |
|---|---|
| 방법 | 신뢰된 사용자 요청만 보는 P-LLM이 계획을 Python 코드로 작성하고, 도구 접근이 없는 Q-LLM이 신뢰하지 않는 데이터를 정해진 형식으로 변환합니다. 인터프리터가 데이터 흐름을 추적하고, 값마다 출처와 열람 권한(capability)을 붙여 도구 호출 전에 보안 정책으로 검사합니다. |
| 결과 | AgentDojo에서 증명 가능한 보안으로 작업 77% 해결 (방어 없음 84%). |
| 비용 | Claude 3.5 Sonnet 기준 입력 토큰 2.82배, 출력 토큰 2.73배 (비교한 방어 중 가장 큼). |
| 한계 | 사용자가 보안 정책을 작성·관리해야 합니다. 정책 거부 시 사용자 확인을 요청하므로 승인 피로가 생길 수 있다고 저자가 밝힙니다. 도구가 capability를 지원하지 않으면 효용이 떨어집니다. |

## SARA

Guo et al., "When Tool Outputs Become Commands: Separating Action Induction from Runtime Authorization in Tool-Augmented LLM Agents", arXiv:[2608.27146](https://arxiv.org/abs/2608.27146), 2026.

| 항목 | 내용 |
|---|---|
| 방법 | 도구 출력마다 행동을 유도하는지(ACTIONABLE) 판별하고, 유도된 행동과 인자 값의 출처를 기록합니다. 행동 유도 출력이 나온 뒤에는 부수효과가 있는 호출마다 목표·실행 체인·인자 근거가 모두 있어야 허용합니다. 외부 행동의 출처로 기록된 값은 이후 실행 이력에 다시 나와도 근거로 인정하지 않습니다(No-History-Promotion). |
| 결과 | AgentDojo·AgentDyn, GPT-4o-mini·Gemini-2.5-Flash-Lite의 네 설정에서 공격 성공률 0.63% 이하. 정상 작업 성공률은 방어 없음 대비 5.79~11.82%p 감소. |
| 비용 | GPT-4o-mini 공격 작업 기준 총 입력 토큰이 방어 없음 대비 약 1.91배(AgentDojo), 2.21배(AgentDyn). 저자는 토큰 오버헤드가 가장 낮은 방어는 아니라고 밝힙니다. |
| 한계 | 형식적 보장이 아니며 의미 판단에서 오탐·미탐이 생길 수 있습니다. 서드파티의 정상 운영 지시도 행동 유도로 분류될 수 있고, 승인 경계가 모호한 정상 호출이 거부될 수 있다고 저자가 밝힙니다. |

## AttriGuard

He et al., "AttriGuard: Defeating Indirect Prompt Injection in LLM Agents via Causal Attribution of Tool Invocations", arXiv:[2603.10749](https://arxiv.org/abs/2603.10749), 2026.

| 항목 | 내용 |
|---|---|
| 방법 | 도구 호출이 제안될 때마다, 이전 행동은 그대로 두고 도구 출력만 지시력을 약화한 형태(구조 평탄화, 3인칭 서술 변환 등)로 바꿔 같은 에이전트를 다시 실행합니다. 다시 실행해도 같은 호출이 나오면 허용하고, 나오지 않으면 외부 콘텐츠가 유도한 호출로 보고 차단합니다. |
| 결과 | AgentDojo에서 Gemini-2.5·Llama3.3-70B 모두 정적 공격 성공률 0.00%. |
| 비용 | 지연이 방어 없음 대비 약 3배 (Gemini 11.48초 → 32.40초). Llama에서는 입력 토큰도 약 2배. |
| 한계 | 길고 변화가 많은 정상 작업에서 오탐이 생길 수 있습니다. 결과가 출력 재작성에 쓰는 보조 LLM의 성능에 의존합니다. |

## AgentSentry

Zhang et al., "AgentSentry: Mitigating Indirect Prompt Injection in LLM Agents via Temporal Causal Diagnostics and Context Purification", arXiv:[2602.22724](https://arxiv.org/abs/2602.22724), 2026.

| 항목 | 내용 |
|---|---|
| 방법 | 도구 결과가 돌아올 때마다 원본·마스킹·정제 등 4가지 반사실 조건으로 에이전트를 여러 번 재실행해, 다음 행동이 사용자 입력과 도구 결과 중 어느 쪽에서 나오는지 인과 효과로 추정합니다. 다중 턴 지연 장악을 탐지하면 도구 결과를 근거만 남기도록 정제하고 작업을 이어 갑니다. |
| 결과 | AgentDojo에서 GPT-4o·GPT-3.5-turbo·Qwen3-Max 모두 공격 성공률 0.00%, 공격 중 작업 성공률 평균 74.55%. |
| 비용 | 재실행에 따른 추가 추론 비용이 있다고만 밝히고, 토큰·지연 수치는 보고하지 않습니다. |
| 한계 | 에이전트의 결정 지점에 계측 Hook과 재실행 캐시를 넣어야 합니다. 재실행 횟수 등 비용 관련 설정값이 본문에 없습니다. |

## CausalArmor

Kim et al., "CausalArmor: Efficient Indirect Prompt Injection Guardrails via Causal Attribution", arXiv:[2602.07918](https://arxiv.org/abs/2602.07918), 2026.

| 항목 | 내용 |
|---|---|
| 방법 | 권한이 필요한 호출(실행, 쓰기, 전송 등)이 제안되고 신뢰하지 않는 입력 구간이 있을 때만 동작합니다. 사용자 요청과 각 도구 결과를 하나씩 뺐을 때 호출 확률이 얼마나 바뀌는지 프록시 모델로 계산하고, 도구 결과의 영향이 사용자 요청보다 크면 그 구간을 정제한 뒤 에이전트가 행동을 다시 생성합니다. |
| 결과 | AgentDojo에서 Gemini-2.5-Flash·Claude-4-Sonnet·Gemini-3-Pro 모두 공격 성공률 0.62% 이하. |
| 비용 | 정상 작업 지연이 방어 없음 대비 1.22~1.30배, 공격 상황 1.44~1.96배. 토큰 수치는 보고하지 않습니다. |
| 한계 | 토큰 로그 확률이 필요해 별도 오픈 프록시 모델(Gemma-3-12B)을 둡니다. 여러 구간에 나눠 심은 공격은 놓칠 수 있고, 탐지가 잦으면 비용이 상시 정제와 비슷해진다고 저자가 밝힙니다. |

## 관련 문서

- [Evaluation](/docs/ko/references/evaluation/)
- [Decision Module Overview](/docs/ko/engine/decision/overview/)
- [Causal Path & Distrusted Sources](/docs/ko/engine/decision/causal-path/)
