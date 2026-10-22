---
title: Overview
description: Generator는 노드를 만들고, 기록으로 아는 엣지를 잇고, 값이 처음 나온 곳을 색인합니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Generator는 Collector가 넘긴 이벤트와 문단으로 세션 그래프를 만듭니다. 하는 일은 세 가지입니다.

1. **노드 생성**: 이벤트마다 노드를 만듭니다. → [Nodes](/docs/engine/generator/nodes/), [Call Risk](/docs/engine/generator/call-risk/)
2. **엣지 연결**: 기록으로 확실히 아는 사실·순서 엣지를 잇습니다. → [Edges](/docs/engine/generator/edges/)
3. **값 색인**: URL, 이메일, IP, 호스트, 경로가 대화에서 처음 나온 곳을 기억합니다. → [Token Index](/docs/engine/generator/token-index/)

## 대상·입력·출력

| 항목 | 내용 |
|---|---|
| 대상 | 정규화된 이벤트, Paragraph, 파일 출처 |
| 입력 | [Collector](/docs/engine/collector/overview/) 출력 |
| 출력 | 노드, 사실·순서 엣지, Token Index → [Decision Module](/docs/engine/decision-module/overview/), DB |

## 구현 상태

- 구현됨: 노드 생성, 사실·순서 엣지, Token Index, Neo4j 쓰기
- 미구현: 서브에이전트를 거쳐 부모 호출로 원인 잇기
- 미정: Create Node의 멱등성 키와 트랜잭션 경계

## 논의사항

단계별 논의사항은 [Known Issues & Open Questions](/docs/appendix/known-issues/#generator)에 모아 두었습니다.
