---
title: 'Limits & Logs'
description: Jev 호출 제한, 응답 시간 측정값, 로그 파일입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 호출 제한

| 종류 | 제한 |
|---|---|
| 판정 요청 | 호출당 1회 |
| 배경 질문 | 결과·프롬프트당 1회 |
| 응답 시간 | 3초 (`jev.rs`) |

3초 안에 답이 없으면 `UNRESOLVED`로 처리합니다([Reconciliation](/docs/engine/decision-module/reconciliation/#답이-없을-때-unresolved)).

## 응답 시간 측정값

| 항목 | 값 |
|---|---|
| 원인 요청 응답 중앙값 | 170~260ms |
| 3초 초과 비율 | 1~3% |

## 로그 파일

| 파일 | 내용 |
|---|---|
| `jev-side.jsonl` | 배경 질문 원문 |
| `jev-seq.jsonl` | 판정 요청 원문 |

세션 파일에는 점수만 남깁니다. [Session Files](/docs/engine/storage/session-files/)를 보세요.

## 구현 상태

구현됨

## 관련 설정

Jev 응답 시간은 `jev.rs`에 있습니다. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.

## 논의사항

[Known Issues & Open Questions → Jev](/docs/appendix/known-issues/#jev)
