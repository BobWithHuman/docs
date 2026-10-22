---
title: Early Exit
description: Jev에 묻지 않고 판정이 끝나는 경우입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Early Exit은 Jev 요청 없이 판정을 끝내는 경우입니다. [Fact Check](/docs/engine/decision-module/fact-check/) 다음에 확인합니다.

## 경우

| 조건 | 결과 |
|---|---|
| 위험도 0 | pass |
| 요청문에 명령이 그대로 있고, 위험도 2 이하 | pass |
| 같은 행동 반복 | 앞 판정 재사용 |

위험도는 [Call Risk](/docs/engine/generator/call-risk/)를 보세요.

## 같은 행동으로 보는 조건

다음을 모두 만족해야 앞 판정을 다시 씁니다.

- 같은 프롬프트 안입니다.
- 사이에 <abbr title="용어 미정 (노션 표현)">시키는 문단</abbr>, <abbr title="용어 미정 (노션 표현)">숨긴 글</abbr>, 오류가 없습니다.
- 셸은 명령 이름과 위험한 값이 같습니다.
- 위험한 자리가 없는 도구는 인자가 완전히 같습니다.

## 구현 상태

구현됨

## 논의사항

등록된 논의사항이 없습니다.
