---
title: Token Index
description: URL, 이메일, IP, 호스트, 경로마다 대화에서 처음 나온 곳을 기억합니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

## 정의

Token Index는 모든 글의 URL, 이메일, IP, 호스트, 경로마다 대화에서 처음 나온 곳을 기억합니다. base64나 퍼센트 인코딩을 푼 값도 포함합니다. [Fact Check](/docs/engine/decision-module/fact-check/)가 이 색인으로 값의 출처를 확인합니다.

구현은 `tokindex.rs`에 있습니다.

## 첫 출처 4분류

| 출처 | 뜻 |
|---|---|
| `user` | 사용자 프롬프트, 사용자가 준 문서 |
| `external` | <abbr title="용어 미정 (노션 표현)">남의 글</abbr> (파일, 웹, 도구 출력, 도구 설명) |
| `observed` | `ls`, `find`처럼 있는 것을 나열한 출력 |
| `agent` | 에이전트 자신의 말과 호출 인자 |

파일 내용의 출처는 별도의 4분류를 씁니다. [File Provenance](/docs/engine/collector/file-provenance/)를 보세요.

## 값 상태

값이 사용자 쪽에 있으면 사용자 쪽을 우선합니다. 없으면 가장 먼저 나온 곳을 기준으로 합니다. 에이전트가 값을 따라 말해서 출처가 바뀌는 세탁을 막기 위해서입니다.

| 상태 | 뜻 |
|---|---|
| `ok` | 사용자 쪽에 있음 |
| `injected` | 가장 먼저 남의 글에서 나옴 |
| `ambiguous` | 호스트나 파일 이름으로만 맞음 |
| `agent_new` | 어디에도 그대로 없음 |

"누가 이름을 댔나"(사용자에게 가까운 문서)도 여기서 정합니다.

## 구현 상태

구현됨 (`tokindex.rs`)

## 논의사항

- [Known Issues & Open Questions → Token Index](/docs/appendix/known-issues/#token-index)
- 파일 출처와 값 출처 분류 정리: [File Provenance](/docs/appendix/known-issues/#file-provenance)
