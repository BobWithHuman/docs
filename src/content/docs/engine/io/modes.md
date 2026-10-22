---
title: Modes
description: 판정을 얼마나 강하게 적용할지 정하는 세 가지 모드
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21)
:::

## 정의

모드는 `WITHHUMAN_MODE`로 정할 수 있습니다. 도입 단계에 따라 엔진의 판정 강도를 조절할 수 있습니다.

## 모드 종류

모드는 총 3가지로 분류됩니다.

| 모드 | 판정 | 막는지 | 쓰는 때 |
|---|---|---|---|
| `record` | 배경에서 함. Hook 응답이 판정을 기다리지 않음 | 아니요 | 사후 감사용 기록만 남길 때 |
| `shadow` | 함. "막았을 것"인 판정과 로그를 모두 남김 | 아니요 | 실제로 막기 전에 판정 결과를 검증할 때 |
| `enforce` | 함 | 예 | 실제로 차단할 때. **Collector 기본값** |

Collector는 `WITHHUMAN_MODE` 값을 `PreToolUse` 이벤트의 `mode`로 Generator에 넘깁니다. 모드에 따른 동작은 아래와 같이 나뉩니다.

| 동작 | 상태 |
|---|---|
| 모드 값을 읽어 Generator에 넘김 | 구현됨 |
| `record`·`shadow`에서 Hook에 항상 빈 응답, `Check`도 항상 허용(로그만 남김) | 예정. 지금 Collector는 모드와 상관없이 판정대로 응답함 |
| `record`에서 판정 요청에 시간 제한 없음(`deadline_ms` 없음) | 예정. 지금은 모든 모드에서 4200ms를 넘김 |
| `record`에서 배경 질문의 답을 최대 10초(`WITHHUMAN_SEQ_WAIT_MS`) 기다림 | 예정 |

구체적인 차단 방식은 [Egress](/docs/engine/io/egress/)를 참고하세요.

## 구현 상태

- 구현됨: 모드 설정(`record` / `shadow` / `enforce`, 기본 `enforce`)과 Generator 전달
- 예정: 모드에 따른 응답과 시간 제한

## 관련 설정

`WITHHUMAN_MODE`, `WITHHUMAN_SEQ_WAIT_MS`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 참고하세요. 

## 논의사항

등록된 논의사항이 없습니다.
