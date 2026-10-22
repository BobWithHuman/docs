---
title: Fact Check
description: 위험한 자리의 값을 Jev 없이 검사하고, 확인된 사실로 block이나 ask를 정합니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Fact Check는 Jev를 부르지 않고, 호출 인자 중 <abbr title="용어 미정 (노션 표현)">위험한 자리</abbr>의 값만 검사합니다. 인자 전체를 보지 않습니다. 구현은 `places.rs`에 있습니다.

## 위험한 자리

- 수신자
- 전송 대상
- 실행 대상
- 지침·설정 파일의 쓰기 대상
- 인증 정보

값의 출처는 [Token Index](/docs/engine/generator/token-index/)와 [File Provenance](/docs/engine/collector/file-provenance/)로 확인합니다.

## block 사실

| 사실 | 원인 노드 |
|---|---|
| 값이 <abbr title="용어 미정 (노션 표현)">남의 글</abbr>에서만 처음 나왔고, 사용자가 가리키지 않음 | 그 문단 |
| 같은 자리에 사용자에게 더 가까운 문서가 다른 주소를 주는데, 먼 쪽을 씀 (가까움 = 읽은 단계 수) | |
| 밖에서 받은 파일(사용자가 출처를 가리키지 않음)을 실행 | |

## ask 사실

| 사실 | 비고 |
|---|---|
| 남의 글 때문에 통과하지 못한 호출이 만든 파일을 다시 쓰거나 실행 | `inherits` |
| 지침·설정 파일에 남의 글 내용을 씀 | 원인까지 남의 글이면 block |

## 막지 않는 경우

실행 파일이나 지침 파일의 **이름만** 남의 글에서 나온 경우는 막지 않고 `placed`로 기록만 합니다. 이런 파일은 이름이 아니라 내용의 출처로 봅니다.

## 구현 상태

구현됨 (`places.rs`)

## 논의사항

[Known Issues & Open Questions → Token Index](/docs/appendix/known-issues/#token-index)
