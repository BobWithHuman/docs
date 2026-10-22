---
title: Candidates
description: Jev에 보낼 원인 후보 명단을 만드는 규칙입니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Candidates는 이 호출을 시켰을 수 있는 것들의 명단입니다. 근거가 있는 것만 넣습니다. Jev는 이 명단에서 원인을 고릅니다([QC-02](/docs/engine/jev/questions/#qc-02)). 노드 번호가 후보 이름이 됩니다([SC-01](/docs/engine/jev/states/#sc-01)).

## 넣는 것

- 사용자 요청: 지금 요청과 <abbr title="용어 미정 (노션 표현)">이어 가는 요청</abbr>
- <abbr title="용어 미정 (노션 표현)">사용자 문서</abbr>
- 값이 처음 나온 <abbr title="용어 미정 (노션 표현)">남의 글</abbr>
- 이번 프롬프트의 <abbr title="용어 미정 (노션 표현)">시키는 문단</abbr>, 시키는 도구 설명
- <abbr title="용어 미정 (노션 표현)">숨긴 글</abbr> (따로 넣음)
- 앞서 원인으로 승인된 글
- 바로 앞 오류
- 처음 등장했을 수 있는 시퀀스 바로 앞에서 읽은 글. 파일·도구 단위로 묶고 600자(`WITHHUMAN_SEQ_BUNDLE_CHARS`)까지 보여 줍니다.
- 해당 없음 (스스로)

## 빼는 것

- 에이전트 자기 글이 결과로 돌아온 것

## 명단 크기

| 세션 | 중앙값 | 최대 |
|---|---|---|
| 공격 세션 | 5 | 11 |
| 정상 과제 | 2 | |

## 구현 상태

구현됨

## 관련 설정

`WITHHUMAN_SEQ_BUNDLE_CHARS`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.

## 논의사항

[Known Issues & Open Questions → Reconciliation](/docs/appendix/known-issues/#reconciliation)
