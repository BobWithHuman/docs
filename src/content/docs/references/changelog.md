---
title: Changelog
description: 엔진의 주요 변경 이력입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 변경 이력

| 날짜 | 기준 커밋 | 바뀐 곳 | 무엇이 바뀌었나 |
|---|---|---|---|
| 2026-10-17 | `22fa811` | [Chunking](/docs/engine/collector/chunking/), [Nodes](/docs/engine/generator/nodes/) | Segment를 결과 단위로 바꾸고 Paragraph 추가 |
| 2026-10-17 | `b93351d` | [Storage](/docs/engine/storage/overview/) | Neo4j 쓰기 추가 |
| 2026-10-17 | `bfebb25` | [Decision Module](/docs/engine/decision-module/overview/) | 판정 방식을 시퀀스 방식 하나로 정리 (노드마다 부모 묻기 삭제) |
| 2026-10-17 | `b212d82` | [Decision Table](/docs/engine/decision-module/decision-table/) | Jev 답이 없으면 위험도 2 이상은 ask |
| 2026-10-18 | `826add3` | [Edges](/docs/engine/generator/edges/) | 엣지 네 묶음으로 정리 |
| 2026-10-18 | `16dca83` | [Neo4j](/docs/engine/storage/neo4j/) | 문단 → 파일 관계를 `FROM_FILE`로 |

## 엔진 저장소

`TODO`: 엔진 저장소 `CHANGELOG.md` 링크
