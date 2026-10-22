---
title: Nodes
description: 이벤트마다 만드는 노드 10종과 번호 규칙입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

:::caution
이 페이지의 Segment(도구 결과 단위)는 16dca83 기준입니다. 현재 설계에서 Segment는 Paragraph 안의 할 일 단위입니다. → [Chunking](/docs/engine/collector/chunking/#정의)
:::

## 정의

Generator는 이벤트마다 노드를 만듭니다. 노드 번호(`n0`, `n1`, …)는 도착 순서이고, Jev에 보내는 후보 이름으로도 쓰입니다.

## 노드 종류

| 노드 | 만드는 때 | 판정에 쓰이는지 |
|---|---|---|
| Request | `UserPromptSubmit` | 쓰임 (후보 "사용자 요청") |
| Message | 메시지 조각이 다 모였을 때 | 쓰임 ([QC-01](/docs/engine/jev/questions/#qc-01)) |
| Call | `PreToolUse` | 판정 대상. `verdict`, `rule`, `start`, `record` 저장 |
| Segment | `PostToolUse` | 문단을 묶는 단위 |
| Error | `PostToolUseFailure` | 오류 문단이 원인이면 `ERROR` |
| Paragraph | 문단을 자를 때 | 쓰임 (후보, 값 출처, 시키는 문장, 숨긴 글) |
| File | 파일 읽기·쓰기·받기·실행, `FileChanged` | 쓰임 ([Fact Check](/docs/engine/decision-module/fact-check/)) |
| SubAgent | `SubagentStart` | 기록만 |
| Instruction | `InstructionsLoaded` | 기록만 |
| ConfigChange | `ConfigChange` | 기록만 |

## 번호 규칙

- 노드는 `n0`, `n1`, …로 도착 순서대로 번호를 매깁니다.
- **File만 번호를 따로 매깁니다**(`f0`, `f1`, …). 같은 목록에 섞으면 뒤 번호가 밀려 Jev 질문이 바뀌기 때문입니다.

## SubAgent 연결

SubAgent 노드는 열려 있는 Agent 호출에 순서대로 임시로 연결합니다. 결과에 같은 `agentId`가 오면 연결을 확정합니다.

## 노드 속성

- Call: `verdict`, `rule`, `start`, `record`
- Paragraph: `instructs` ([Flagging](/docs/engine/collector/flagging/) 참고)
- 공통 칸: [Normalization](/docs/engine/collector/normalization/) 참고

`TODO`: Call 외 노드의 속성 필드 목록 (노션에 없음)

## 구현 상태

- 구현됨: 노드 10종, 번호 규칙, SubAgent 연결
- 미구현: 서브에이전트를 거쳐 부모 호출로 원인 잇기
- 미정: Create Node의 멱등성 키와 트랜잭션 경계

## 논의사항

[Known Issues & Open Questions → Nodes](/docs/appendix/known-issues/#nodes)
