---
title: How to Read
description: 문서 구성, 표기 규칙, 상태 라벨, 페이지 템플릿을 설명합니다.
---

## 문서 구성

| 섹션 | 대상 | 내용 |
|---|---|---|
| Overview | 모든 사람 | 엔진이 왜 필요하고, 무엇을 하며, 지금 어디까지 되었는지 |
| Getting Started | 처음 보는 개발자 | 전체 구성, 용어, 개발 환경, 예시 하나로 따라가는 흐름 |
| Engine | 엔진을 고치는 개발자 | 모듈별 동작. 표 위주의 레퍼런스 |
| Appendix | 필요할 때 찾아보는 사람 | 설정, 연동, 평가, 논의사항 |
| References | 필요할 때 찾아보는 사람 | 외부 명세, 참고 연구, 내부 원본 문서, 변경 이력 |

처음 본다면 [Motivation](/docs/overview/motivation/) → [Architecture at a Glance](/docs/getting-started/architecture/) → [Walkthrough](/docs/getting-started/walkthrough/) 순서로 읽기를 권합니다.

## 표기 규칙

### 언어

- 페이지·섹션 제목과 코드에 있는 이름은 영어로 씁니다. 예: `Segment`, `Paragraph`, `Call`, `PreToolUse`
- 본문은 한국어로 씁니다.
- 용어가 처음 나올 때 한 번만 `한국어(English)` 형태로 함께 적습니다. 예: 외부 콘텐츠(untrusted content)
- 용어의 정의는 [Glossary](/docs/getting-started/glossary/)에 모았습니다.

### 코드와 값

| 표기 | 뜻 | 예 |
|---|---|---|
| `고정폭` | 코드에 있는 이름, 설정 이름, 파일 이름, 실제 값 | `WITHHUMAN_MODE`, `cause.rs`, `:8080` |
| **굵게** | 그 문단에서 꼭 기억해야 할 것 | |
| `TODO` | 문서에 아직 채우지 않은 내용 | |
| → 링크 | 자세한 내용이 있는 페이지 | → [Decision Table](/docs/engine/decision-module/decision-table/) |

### 기준 커밋

Engine 페이지 맨 위에는 그 페이지가 맞는 엔진 커밋을 적습니다.

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

코드가 바뀌었는데 이 표시가 그대로면 페이지 내용이 코드와 다를 수 있습니다.

### 판정 값

:::caution[판정 값 표기 검토 필요]
코드에 `pass` / `ask` / `block`으로 되어 있는 부분을 `ALLOW` / `DENY` / `REVIEW`로 통일해야 하니 검토해 주세요.
:::

문서는 `architecture.md`의 판정 값인 `ALLOW` / `DENY` / `REVIEW`로 씁니다. 기준 커밋의 코드와 로그에는 `pass` / `ask` / `block`으로 남아 있습니다. 문서는 아래 대응을 기준으로 씁니다. 이 대응은 아직 팀에서 확정하지 않았습니다. <span data-status="decision-verdict-mapping"></span>

| 문서 | 코드 | 뜻 |
|---|---|---|
| `ALLOW` | `pass` | 호출을 통과시킵니다. |
| `REVIEW` | `ask` | 사람에게 확인을 받습니다. 기본 설정에서는 거부로 나갑니다. |
| `DENY` | `block` | 호출을 막습니다. |

## 상태 라벨

문서는 구현할 내용까지 포함해 엔진이 동작하는 방식을 설명합니다. 방식을 아직 정하지 않은 내용에만 제목이나 문장 옆에 작은 `미정` 라벨이 붙습니다.

| 상태 | 뜻 | 라벨 |
|---|---|---|
| 구현됨 | 기준 커밋에 코드가 있습니다. | 없음 |
| 예정 | 방식은 정했고 구현할 예정입니다. 데이터 칸만 있는 경우도 여기에 들어갑니다. | 없음 |
| 미정 | 방식을 아직 정하지 않았습니다. | `미정` |

항목별 상태 전체는 [Current Status](/docs/overview/current-status/)에 있습니다. 예정인 항목은 그 페이지와 각 Engine 페이지의 "구현 상태"에서 확인할 수 있습니다.

### 라벨 붙이기

1. `src/data/status.json`에 항목을 추가합니다. 키는 `모듈-내용` 형태의 영어 소문자로 씁니다.

   ```json
   "io-authz-contract": {
     "module": "I/O",
     "title": "extAuthz의 판정 조회 방식과 API 계약",
     "status": "미정",
     "page": "/engine/io/egress/"
   }
   ```

2. 라벨을 붙일 제목이나 문장 끝에 같은 키로 표시를 넣습니다.

   ```md
   ### 판정 조회 API <span data-status="io-authz-contract"></span>
   ```

### 라벨 지우기

방식이 정해지면 `status.json`에서 그 항목의 `status`를 `"예정"`이나 `"구현됨"`으로 바꿉니다. 페이지를 고치지 않아도 모든 페이지에서 라벨이 사라지고, Current Status 표에도 바로 반영됩니다. 페이지의 `<span data-status>` 표시는 남겨 두어도 화면에 아무것도 그리지 않습니다.

키를 잘못 쓰면 라벨 자리에 빨간 `?`가 나옵니다. `status.json`의 키와 맞는지 확인하세요.

## 보류 페이지

작성을 미룬 페이지는 frontmatter에 `hold: true`를 넣습니다. 사이드바 링크와 페이지 제목이 빨간색으로 표시됩니다. 작성을 시작하면 이 줄을 지웁니다.

```md
---
title: Dev Environment
hold: true
---
```

## 페이지 템플릿

Engine 페이지는 아래 순서를 따릅니다. 해당 내용이 없는 섹션은 "없음"이라고 적고 지우지 않습니다.

| 순서 | 섹션 | 내용 |
|---|---|---|
| 1 | 기준 커밋 | `:::note` 블록 |
| 2 | 정의 | 이 단계가 무엇인지 한두 문장 |
| 3 | 대상·입력·출력 | 모듈의 Overview 페이지에만. 무엇을 다루고, 무엇을 받아, 무엇을 내보내는지 |
| 4 | 본문 | 규칙, 표, 예시 |
| 5 | 구현 상태 | 구현됨, 예정, 미정으로 나눠 적음 |
| 6 | 관련 설정 | 설정 이름. 전체는 [Configuration](/docs/appendix/configuration/) |
| 7 | 논의사항 | [Known Issues & Open Questions](/docs/appendix/known-issues/)의 해당 항목 링크 |
