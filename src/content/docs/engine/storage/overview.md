---
title: Overview
description: 엔진이 저장하는 데이터와 저장 위치입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

엔진은 세션 그래프, 세션 전체, 이벤트·Jev 원문을 저장합니다. 판정은 메모리에서 하고, 저장은 판정과 따로 이루어집니다.

## 저장 대상

| 데이터 | 저장 위치 | 페이지 |
|---|---|---|
| 세션 그래프 | Neo4j 5.26-community | [Neo4j](/docs/engine/storage/neo4j/) |
| 세션 전체 | `sessions/<id>.json` | [Session Files](/docs/engine/storage/session-files/) |
| 이벤트·Jev 원문 | jsonl | [Session Files](/docs/engine/storage/session-files/) |
| `client_id`, `user_id` | 인증 DB (예정) | [Auth DB](/docs/engine/storage/auth-db/) |

## 구현 상태

- 구현됨: Neo4j, 세션 파일, jsonl 로그
- 예정: 인증 DB

## 논의사항

[Known Issues & Open Questions → Storage](/docs/appendix/known-issues/#storage)
