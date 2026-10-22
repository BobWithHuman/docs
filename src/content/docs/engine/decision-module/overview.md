---
title: Overview
description: Decision Module은 PreToolUse마다 호출의 원인을 정하고 pass, ask, block을 판정합니다(PDP).
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Decision Module은 `PreToolUse` 때 호출을 시킨 것이 무엇인지 정하고, 그 결과로 **pass**, **ask**, **block** 중 하나를 판정합니다.

- 그래프를 거슬러 올라가지 않습니다. 호출마다 이 행동을 직접 시킨 것 하나를 그 자리에서 정합니다.
- 판단(PDP)만 하고 직접 막지 않습니다. 실제 집행은 [Enforcement](/docs/engine/io/egress/)가 합니다.
- Jev는 판정당 한 번만 부릅니다.

## 대상·입력·출력

| 항목 | 내용 |
|---|---|
| 대상 | Call 노드 |
| 입력 | Call, 메모리의 세션 그래프, Token Index, 파일 출처, 표시 |
| 출력 | 판정, 원인 엣지, Provenance Record |

## 판정 흐름

```text
PreToolUse
  │
  ▼
Fact Check ──── block 사실 있음 ──────────────▶ block
  │
  ▼
Early Exit ──── 위험도 0 / 요청문에 명령 / 반복 ─▶ pass 또는 앞 판정 재사용
  │
  ▼
Candidates  (원인 후보 명단)
  │
  ▼
Jev Query   (QB-02, QC-01, QC-02, QD-01을 한 요청으로)
  │
  ▼
Reconciliation  (답 맞춰 보기, 확신도)
  │
  ▼
Decision Table ─────────────────────────────▶ pass / ask / block
```

`TODO`: 판정 흐름 그림 (새로 그려야 함)

| 단계 | 하는 일 |
|---|---|
| [Fact Check](/docs/engine/decision-module/fact-check/) | 위험한 자리의 값을 Jev 없이 검사 |
| [Early Exit](/docs/engine/decision-module/early-exit/) | Jev 없이 끝나는 경우 처리 |
| [Candidates](/docs/engine/decision-module/candidates/) | 원인 후보 명단 구성 |
| [Jev Query](/docs/engine/decision-module/jev-query/) | 한 요청으로 Jev에 질문 |
| [Reconciliation](/docs/engine/decision-module/reconciliation/) | 답을 맞춰 보고 확신도 결정 |
| [Decision Table](/docs/engine/decision-module/decision-table/) | 판정 표의 첫 일치 줄로 판정 |
| [Provenance Record](/docs/engine/decision-module/provenance-record/) | 호출마다 기록 |

## 구현 상태

- **현재**: 판정은 `cause.rs`에 있고, pass / ask / block을 냅니다.
- 예정: 초기에는 설정에 따라 ALLOW / DENY / REVIEW 중 하나를 돌려주는 Mock을 둡니다(개발·테스트 전용). Decision Module은 Neo4j에서 세션을 읽고 판정 결과를 직접 씁니다.
- 미정: 현재 `cause.rs` 판정을 Decision 서버로 옮기는 시점

## 논의사항

[Known Issues & Open Questions → Decision Module](/docs/appendix/known-issues/#decision-module)
