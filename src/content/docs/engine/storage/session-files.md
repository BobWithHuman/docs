---
title: Session Files
description: 세션 전체를 담는 JSON 파일과 이벤트·Jev 원문을 담는 jsonl 로그입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

세션 파일은 세션 전체를 파일로 남깁니다. Neo4j와 별도로 저장합니다.

| 파일 | 내용 | 쓰는 방식 |
|---|---|---|
| `sessions/<id>.json` | 세션 전체 | 이벤트마다 통째로 다시 씀 |
| `jev-side.jsonl` | Jev 배경 질문 원문 | |
| `jev-seq.jsonl` | Jev 판정 요청 원문 | |
| events jsonl | 이벤트 원문 | |

세션 파일에는 Jev 점수만 남고, 원문은 jsonl에 남습니다.

## 파일 구조

`TODO`: 세션 JSON과 jsonl 로그의 내부 구조 (노션에 없음)

## 구현 상태

구현됨

## 논의사항

[Known Issues & Open Questions → Session Files](/docs/appendix/known-issues/#session-files)
