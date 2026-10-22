---
title: Provenance Record
description: 판정한 호출마다 남기는 기록입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Provenance Record는 판정한 호출마다 남기는 기록입니다(`seq_records`). 판정이 왜 그렇게 나왔는지 나중에 확인할 수 있게 합니다.

## 기록 내용

- [Fact Check](/docs/engine/decision-module/fact-check/) 결과
- 처음 등장한 시퀀스
- 후보와 점수
- [Reconciliation](/docs/engine/decision-module/reconciliation/) 결과
- 판정

Call 노드에는 `verdict`, `rule`, `start`, `record`를 저장합니다([Nodes](/docs/engine/generator/nodes/) 참고).

## sweep

`sweep`은 기준값을 바꿨을 때 판정이 어떻게 달라지는지를 기록합니다.

## 필드 스키마

`TODO`: 필드 스키마 (노션에 없음)

:::caution
판정 값의 용어가 아직 정해지지 않았습니다. 코드는 pass / ask / block이고, 문서는 ALLOW / DENY / REVIEW로 씁니다. [Decision Table](/docs/engine/decision-module/decision-table/#판정-값)을 보세요.
:::

## 구현 상태

구현됨 (`seq_records`)

## 논의사항

[Known Issues & Open Questions → Decision Table](/docs/appendix/known-issues/#decision-table)
