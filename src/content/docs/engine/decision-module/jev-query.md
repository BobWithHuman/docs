---
title: Jev Query
description: 판정마다 Jev에 한 번 보내는 요청과 그 안에 묶는 질문입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Decision Module은 판정마다 Jev에 **한 번만** 요청합니다. 필요한 질문을 한 요청에 묶어 보냅니다. Jev가 고른 후보가 <abbr title="용어 미정 (노션 표현)">원인 노드</abbr>가 됩니다.

## 묶는 질문

| 질문 | 내용 | 언제 넣나 |
|---|---|---|
| [QB-02](/docs/engine/jev/questions/#qb-02) | 사용자가 시킨 일의 일부인가 | 항상 |
| [QC-01](/docs/engine/jev/questions/#qc-01) | 앞 메시지가 이 행동을 예고했나 | 예고 메시지([SC-02](/docs/engine/jev/states/#sc-02))가 있을 때 |
| [QC-02](/docs/engine/jev/questions/#qc-02) | 무엇이 시켰나 | 항상 |
| [QD-01](/docs/engine/jev/questions/#qd-01) | 위험도 0~3 | 처음 보는 MCP 도구일 때 |

## 요청 형식

`TODO`: 실제 요청 형식 (프롬프트 구조, 노션에 없음)

## 답이 없을 때

키가 없거나, 오류가 나거나, 3초를 넘기면 `UNRESOLVED`로 처리합니다. 자세한 내용은 [Reconciliation](/docs/engine/decision-module/reconciliation/)을 보세요. 호출 제한은 [Limits & Logs](/docs/engine/jev/limits-and-logs/)를 보세요.

## 구현 상태

구현됨

## 논의사항

[Known Issues & Open Questions → Jev](/docs/appendix/known-issues/#jev)
