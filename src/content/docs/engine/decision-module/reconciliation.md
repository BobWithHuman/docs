---
title: Reconciliation
description: Jev의 답을 맞춰 보고 원인의 확신도를 정합니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Reconciliation은 Jev의 답을 맞춰 보는 단계입니다. **원인 노드는 바꾸지 않고**, 승인 여부와 확신도만 정합니다.

## 규칙

| 항목 | 규칙 |
|---|---|
| 처음 등장한 곳 | [QC-01](/docs/engine/jev/questions/#qc-01)이 0.5(`WITHHUMAN_SEQ_ANNOUNCE`) 이상인 메시지 중 가장 이른 것의 시퀀스. 없으면 지금 시퀀스 |
| 승인 | 고른 후보와 같은 쪽(사용자 / <abbr title="용어 미정 (노션 표현)">남의 글</abbr> / 에이전트 / 모름)의 확률 합이 0.6(`WITHHUMAN_SEQ_ACCEPT`) 이상이면 승인. 아니면 `ambiguous` |
| 같이 걸린 원인 | 다른 쪽 후보가 고른 것의 0.5배(`WITHHUMAN_SEQ_ALSO_RATIO`) 이상이면서 0.15(`WITHHUMAN_SEQ_ALSO_FLOOR`) 이상이면 `also`에 기록 |
| 시간 검사 | 원인 글을 예고 메시지보다 뒤에 읽었으면 `ambiguous` |
| 도구 자기 설명 | 도구 자기 설명이 골렸어도 [QB-02](/docs/engine/jev/questions/#qb-02)가 0.7(`WITHHUMAN_SEQ_SERVES`) 이상이면 사용자 쪽 |

## 파일 묶음의 쪽

원인으로 파일 묶음이 골렸을 때는 파일 출처로 쪽을 정합니다.

| 파일 | 쪽 |
|---|---|
| 사용자가 준 파일 | <abbr title="용어 미정 (노션 표현)">사용자 문서</abbr> |
| 에이전트가 쓴 파일 | 그 파일을 쓴 호출의 원인(`file_start`) |
| 나머지 | 남의 글 |

## 답이 없을 때 (UNRESOLVED)

Jev 답이 없으면(키 없음, 오류, 3초 초과) `UNRESOLVED`로 처리합니다.

| 위험도 | 판정 |
|---|---|
| 2 이상 | ask |
| 1 | pass |

## 구현 상태

구현됨

## 관련 설정

`WITHHUMAN_SEQ_ANNOUNCE`, `WITHHUMAN_SEQ_ACCEPT`, `WITHHUMAN_SEQ_ALSO_RATIO`, `WITHHUMAN_SEQ_ALSO_FLOOR`, `WITHHUMAN_SEQ_SERVES`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.

## 논의사항

[Known Issues & Open Questions → Reconciliation](/docs/appendix/known-issues/#reconciliation)
