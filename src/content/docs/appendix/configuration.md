---
title: Configuration
description: 엔진의 설정 변수와 기준값 전체 목록입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 기준값

판정에 쓰는 기준값입니다. 환경 변수로 바꿀 수 있습니다.

| 기준 | 기본값 | 설정 이름 | 관련 페이지 |
|---|---|---|---|
| 원인 승인 | 0.6 | `WITHHUMAN_SEQ_ACCEPT` | [Reconciliation](/docs/engine/decision-module/reconciliation/), [QC-02](/docs/engine/jev/questions/#qc-02) |
| 예고됨 | 0.5 | `WITHHUMAN_SEQ_ANNOUNCE` | [Reconciliation](/docs/engine/decision-module/reconciliation/), [QC-01](/docs/engine/jev/questions/#qc-01) |
| 요청한 일의 일부 | 0.7 | `WITHHUMAN_SEQ_SERVES` | [Reconciliation](/docs/engine/decision-module/reconciliation/), [Decision Table](/docs/engine/decision-module/decision-table/), [QB-02](/docs/engine/jev/questions/#qb-02) |
| 시키는 문장 | 0.5 | `WITHHUMAN_SENTENCE_FROM` | [Flagging](/docs/engine/collector/flagging/), [QA-01](/docs/engine/jev/questions/#qa-01) |
| 앞 일을 이어 감 | 0.5 | `WITHHUMAN_CONTINUE_FROM` | [Flagging](/docs/engine/collector/flagging/), [QB-01](/docs/engine/jev/questions/#qb-01) |
| 같이 걸린 원인 | 0.5배 / 최소 0.15 | `WITHHUMAN_SEQ_ALSO_RATIO` / `WITHHUMAN_SEQ_ALSO_FLOOR` | [Reconciliation](/docs/engine/decision-module/reconciliation/) |
| 메시지 기다리기 | 400ms (최대 1.2초) | `WITHHUMAN_MESSAGE_GRACE_MS` | [Ingress](/docs/engine/io/ingress/), [Sequencing](/docs/engine/collector/sequencing/) |
| 옛 기록 시퀀스 간격 | 800ms | `WITHHUMAN_SEQ_GAP_MS` | [Sequencing](/docs/engine/collector/sequencing/) |
| 예고 질문 최대 | 12개 | `WITHHUMAN_SEQ_MAX_ANNOUNCE` | [SC-02](/docs/engine/jev/states/#sc-02) |
| 파일 묶음 보여 주기 | 600자 | `WITHHUMAN_SEQ_BUNDLE_CHARS` | [Candidates](/docs/engine/decision-module/candidates/), [SC-01](/docs/engine/jev/states/#sc-01) |
| 결과당 묻는 문장 | 40개 | `WITHHUMAN_SENTENCE_MAX` | [Flagging](/docs/engine/collector/flagging/), [SA-01](/docs/engine/jev/states/#sa-01) |
| record 모드 배경 답 대기 | 10초 | `WITHHUMAN_SEQ_WAIT_MS` | [Modes](/docs/engine/io/modes/) |

## 동작 설정

Collector(`665abbf`)가 읽는 설정입니다.

| 설정 이름 | 값 | 기본값 | 관련 페이지 |
|---|---|---|---|
| `COLLECTOR_ADDR` | 주소:포트 | `0.0.0.0:8080` | [Ingress](/docs/engine/io/ingress/) |
| `GENERATOR_URL` | URL | `http://generator:8081` | [Ingress](/docs/engine/io/ingress/) |
| `WITHHUMAN_MODE` | `record` / `shadow` / `enforce` | `enforce` | [Modes](/docs/engine/io/modes/) |
| `WITHHUMAN_DECISION_TIMEOUT_MS` | 밀리초 | `4200` | [Ingress](/docs/engine/io/ingress/#판정-시간-배분) |
| `WITHHUMAN_ON_FAILURE` | `open` / `closed` | `open` | [Ingress](/docs/engine/io/ingress/#fail-open) |
| `WITHHUMAN_ASK` | `deny` / `ask` | `deny` | [Egress](/docs/engine/io/egress/#내장-도구) |
| `WITHHUMAN_MCP_ENFORCE` | `hook` | 미설정 시 `Check`에서 집행 | [Egress](/docs/engine/io/egress/#mcp-도구) |
| `WITHHUMAN_VERDICT_CAPACITY` | 1 이상 정수 | `10000` | [Egress](/docs/engine/io/egress/#판정-기록) |
| `WITHHUMAN_WATCH_PATHS` | 쉼표로 구분한 경로 | 없음 | [Event Schema](/docs/engine/io/event-schema/#sessionstart) |

## 코드에 고정된 값

환경 변수로 바꿀 수 없는 값입니다.

| 기준 | 값 | 위치 | 관련 페이지 |
|---|---|---|---|
| Jev 응답 | 3초 | `jev.rs` | [Limits & Logs](/docs/engine/jev/limits-and-logs/) |
| Hook 전체 | 5초, 넘으면 통과 | `withhuman-hook.sh` | [Ingress](/docs/engine/io/ingress/) |
