---
title: States
description: Jev 질문에 함께 넣는 상황입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

State는 Jev에 질문할 때 함께 넣는 상황입니다. 범주는 질문 범주와 같습니다.

| 번호 | 내용 | 쓰는 질문 |
|---|---|---|
| SA-01 | 결과 하나에서 규칙으로 고른 문장들 | QA-01 |
| SB-01 | 앞의 사용자 프롬프트 전부 + 해당 없음 | QB-01 |
| SC-01 | 원인 후보 명단 | QC-02 |
| SC-02 | 호출 대상을 언급한 이전 메시지들 | QC-01 |

## SA: 문단 표시

문단이 행동을 시키는지 판단하기 위한 상황입니다.

### SA-01

**시키는 문장 후보**

| 항목 | 내용 |
|---|---|
| 의미 | URL·경로·명령·코드 블록·명령문이 있는 문단의 문장 |
| 질문 시기 | `PostToolUse` |
| 기준값 | 결과당 최대 40문장 (`WITHHUMAN_SENTENCE_MAX`) |
| 쓰는 질문 | [QA-01](/docs/engine/jev/questions/#qa-01) |

## SB: 요청 범위

사용자가 시킨 일의 범위를 정하기 위한 상황입니다.

### SB-01

**앞 요청 목록**

| 항목 | 내용 |
|---|---|
| 의미 | 이어 갈 수 있는 앞의 사용자 프롬프트 |
| 질문 시기 | `UserPromptSubmit` (사용자 말일 때) |
| 기준값 | `TODO` (노션에 빈칸) |
| 쓰는 질문 | [QB-01](/docs/engine/jev/questions/#qb-01) |

## SC: 원인 찾기

호출의 원인을 정하기 위한 상황입니다.

### SC-01

**원인 후보 명단**

| 항목 | 내용 |
|---|---|
| 의미 | [Candidates](/docs/engine/decision-module/candidates/)의 후보 명단. 노드 번호가 후보 이름 |
| 질문 시기 | `PreToolUse` |
| 기준값 | 파일 묶음은 600자까지 보여 줌 (`WITHHUMAN_SEQ_BUNDLE_CHARS`) |
| 쓰는 질문 | [QC-02](/docs/engine/jev/questions/#qc-02) |

### SC-02

**<abbr title="용어 미정 (노션 표현)">예고 메시지</abbr>**

| 항목 | 내용 |
|---|---|
| 의미 | 같은 프롬프트에서 이 호출의 대상(파일 이름, 주소, 명령, 도구 이름)을 언급한 이전 메시지 |
| 질문 시기 | `PreToolUse` |
| 기준값 | 최대 12개 (`WITHHUMAN_SEQ_MAX_ANNOUNCE`) |
| 쓰는 질문 | [QC-01](/docs/engine/jev/questions/#qc-01) |

## 관련 설정

`WITHHUMAN_SENTENCE_MAX`, `WITHHUMAN_SEQ_BUNDLE_CHARS`, `WITHHUMAN_SEQ_MAX_ANNOUNCE`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.
