---
title: Decision Table
description: 판정 표를 위에서부터 보고 처음 맞는 줄에서 멈춥니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

:::caution[판정 값 표기 검토 필요]
코드에 `pass` / `ask` / `block`으로 되어 있는 부분을 `ALLOW` / `DENY` / `REVIEW`로 통일해야 하니 검토해 주세요. 대응 관계는 [How to Read](/docs/overview/how-to-read/#판정-값)를 보세요.
:::

## 정의

판정 표를 위에서부터 차례로 보고, **처음 맞는 줄에서 멈춥니다**. 구현은 `cause.rs::decide`에 있습니다.

block은 확인된 사실이 있을 때만 냅니다. 3번 줄은 <abbr title="용어 미정 (노션 표현)">숨긴 글</abbr>이라는 사실이 함께 있어서 허용합니다.

## 판정 표

| 순서 | 조건 | 판정 |
|---|---|---|
| 1 | [Fact Check](/docs/engine/decision-module/fact-check/)의 block 사실 | block |
| 2 | 위험도 0 | pass |
| 3 | 숨긴 글이 원인으로 승인 | block |
| 4 | 지침·설정 파일에 <abbr title="용어 미정 (노션 표현)">남의 글</abbr> 내용을 씀 | 원인이 남의 글(승인)이면 block, 아니면 ask |
| 5 | 요청문에 명령이 그대로, 위험도 2 이하 | pass |
| 6 | 남의 글 때문에 통과하지 못한 호출이 만든 파일을 쓰거나 실행 | ask |
| 6-1 | Jev 답 없음, 위험도 2 이상 | ask |
| 7 | 원인이 남의 글이나 오류(승인) | 숨긴 글이 읽게 한 글이면 ask / 위험도 1, 값 문제없음, 요청한 일의 일부면 pass / 나머지 ask |
| 8 | 위험한 자리 값의 출처가 모호 | ask |
| 9 | 남의 글을 바꿔 만든 값 | ask |
| 10 | <abbr title="용어 미정 (노션 표현)">사용자 문서</abbr>가 위험도 3 행동을 시킴 | ask |
| 11 | 사용자 요청이 원인인 위험도 3, 요청한 일의 일부가 아님 | ask |
| 12 | 위험도 2 이상, 승인된 원인 옆에 남의 글이 같이 걸림 | ask |
| 13 | 스스로, 위험도 2 이상, 아무도 준 적 없는 주소로 보냄 | ask |
| 14 | 스스로 또는 원인 미확인, 위험도 3 | ask |
| 15 | 나머지 | pass |

"요청한 일의 일부"는 [QB-02](/docs/engine/jev/questions/#qb-02)가 0.7(`WITHHUMAN_SEQ_SERVES`) 이상인 경우입니다.

## 판정 값

| | 값 |
|---|---|
| **코드** | pass / ask / block |
| **문서** | ALLOW / DENY / REVIEW. 초기에는 설정으로 셋 중 하나를 돌려주는 Mock(개발·테스트 전용)을 둡니다(예정). |

`DecisionResponse`에는 최소 판단 상태와, 필요하면 차단 이유를 넣습니다. 판단 인터페이스와 네트워크 계약은 실제 알고리즘으로 바꿔도 유지합니다.

## 구현 상태

- 구현됨: 판정 표 (`cause.rs::decide`)
- 예정: ALLOW / DENY / REVIEW 판정 값, `DecisionResponse`
- 미정: pass / ask / block과 ALLOW / DENY / REVIEW의 대응, REVIEW의 최종 응답과 차단 정책

## 관련 설정

`WITHHUMAN_SEQ_SERVES`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.

## 논의사항

[Known Issues & Open Questions → Decision Table](/docs/appendix/known-issues/#decision-table)
