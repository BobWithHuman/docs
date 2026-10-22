---
title: Neo4j
description: 세션 그래프를 Neo4j에 쓰는 방식과 접근 규칙입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Neo4j에는 세션 그래프를 저장합니다. 판정은 메모리에서 하고, Neo4j 쓰기는 별도 스레드에서 합니다.

| 항목 | 내용 |
|---|---|
| 버전 | Neo4j 5.26-community |
| 채택 이유 | `TODO` (노션에 빈칸) |

## 쓰는 방식

- 이벤트마다 바뀐 노드와 관계만 `MERGE`합니다.
- 판정은 메모리에서 하고, 쓰기는 별도 스레드에서 합니다.

## 그래프 구조

| 항목 | 규칙 |
|---|---|
| 노드 라벨 | 노드 종류 하나 ([Nodes](/docs/engine/generator/nodes/)) |
| 노드 id | `세션:n번호`. File은 `세션:f번호` |
| 관계 타입 | `:CAUSE`, `:LINK`, `:NEXT`, `:MEMBER` + `kind` 속성 ([Edges](/docs/engine/generator/edges/)) |
| 예외 | 문단 → 파일만 `:FROM_FILE` |

## 개발용 컨테이너

| 항목 | 값 |
|---|---|
| 컨테이너 이름 | `withhuman-neo4j` |
| 힙 | 1GB |
| 포트 | 7474, 7687 |

## 접근 규칙

- Generator는 그래프(노드·사실 엣지)를 쓰고, 세션을 복원할 때 읽습니다.
- Decision Module은 판정할 때 세션을 읽고, 판정 결과(Call 판정 칸, 원인 엣지)를 직접 씁니다.
- Neo4j를 서비스 간 메시지 버스로 쓰지 않습니다.

## 구현 상태

- 구현됨: `MERGE` 쓰기, 별도 스레드, 라벨·관계 구조
- 예정: 접근 규칙
- 미구현: 재시작 때 세션 다시 읽기, GUI가 Neo4j를 읽게 하기

## 논의사항

[Known Issues & Open Questions → Neo4j](/docs/appendix/known-issues/#neo4j)
