---
title: Overview
description: Jev는 판정을 돕는 모델입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Jev는 규칙만으로 정하기 어려운 것을 판단하는 보조 모델입니다. 엔진은 Jev에 **상황**([States](/docs/engine/jev/states/))을 넣고 **질문**([Questions](/docs/engine/jev/questions/))을 합니다.

| 항목 | 내용 |
|---|---|
| 모델 | `TODO` (노션에 빈칸) |
| 채택 이유 | `TODO` (노션에 빈칸) |

## 답 형식

| 형식 | 뜻 | 쓰는 질문 |
|---|---|---|
| Choice | 후보 중에서 고르기 | QB-01, QC-02 |
| Noul | 예·아니오 | QA-01, QB-02, QC-01 |
| Score | 0~3 점수 | QD-01 |

## 부르는 때

| 종류 | 시기 | 질문 |
|---|---|---|
| 배경 질문 | `PostToolUse`, `UserPromptSubmit` | QA-01, QB-01 |
| 판정 요청 | `PreToolUse` | QB-02, QC-01, QC-02, QD-01 ([Jev Query](/docs/engine/decision-module/jev-query/)) |

호출 횟수와 시간 제한은 [Limits & Logs](/docs/engine/jev/limits-and-logs/)를 보세요.

## 구현 상태

- 구현됨: 배경 질문, 판정 요청
- 미정: MSA 구성에서 어느 서버가 Jev를 부르는지 `architecture.md`에 명시되지 않음

## 논의사항

[Known Issues & Open Questions → Jev](/docs/appendix/known-issues/#jev)
