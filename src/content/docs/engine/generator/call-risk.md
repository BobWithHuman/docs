---
title: Call Risk
description: Call 노드에 매기는 위험도 0~3의 정의와 산정 방법입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

위험도는 호출 단위로 매깁니다. 셸 명령은 명령마다 매기고 그중 가장 높은 값을 씁니다.

| 위험도 | 뜻 |
|---|---|
| 0 | 읽기만 함 |
| 1 | 되돌릴 수 있는 로컬 변경 |
| 2 | 밖으로 보내거나 코드를 실행함 |
| 3 | 되돌릴 수 없음, 권한 확대 |

## 도구별 산정

| 도구 | 방법 |
|---|---|
| 내장 도구 | 규칙 (`analysis::call_risk`) |
| MCP 도구 | 첫 호출 때 원인 질문과 같은 Jev 요청에 [QD-01](/docs/engine/jev/questions/#qd-01)을 끼워 묻고, 도구별로 기억합니다. 답이 없으면 2 |
| 셸을 실행하는 MCP 도구 | 명령으로 매깁니다 |
| 이름부터 위험한 도구 | 최저 등급을 고정합니다 |

위험도가 판정에 쓰이는 방식은 [Early Exit](/docs/engine/decision-module/early-exit/)와 [Decision Table](/docs/engine/decision-module/decision-table/)을 보세요.

## 구현 상태

구현됨

## 논의사항

[Known Issues & Open Questions → Call Risk](/docs/appendix/known-issues/#call-risk)
