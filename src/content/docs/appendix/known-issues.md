---
title: 'Known Issues & Open Questions'
description: 모듈별로 더 논의해야 하는 것과 알려진 한계를 모았습니다.
---

:::note
기준 커밋 `16dca83` (2026-10-18)
:::

각 항목의 제목은 Engine 페이지와 같습니다.

## I/O

### Ingress

→ [Ingress](/docs/engine/io/ingress/)

- 미정: 실패·타임아웃·재시도·중복 요청 처리 정책. 기준 커밋은 `PreToolUse`만 `WITHHUMAN_ON_FAILURE`(`open`/`closed`)를 따르고, 나머지 이벤트는 재시도 없이 502를 돌려줍니다. API 명세 초안은 같은 `order`로 재시도, 중복은 409로 처음 응답 반환입니다.
- 판정 시간: 기준 커밋은 4200ms를 그대로 `deadline_ms`로 넘깁니다. API 명세는 4000ms − 지금까지 쓴 시간입니다.
- 서버가 나뉘어 네트워크 호출이 늘어도 5초 안에 들어와야 합니다.

### Egress

→ [Egress](/docs/engine/io/egress/)

- 미정: REVIEW의 최종 응답과 차단 정책. 지금은 Hook에서 `WITHHUMAN_ASK`(기본 `deny`)를 따르고, `Check`에서는 항상 거부합니다(예정).
- 판정 기록은 Collector 메모리에만 있어서 Collector가 재시작하면 사라집니다. 재시작 직후 들어온 MCP 요청은 판정 기록이 없어 거부됩니다(`Check` 구현 후).
- `WITHHUMAN_ON_FAILURE=closed`일 때 거부 문구에 내부 오류 내용이 들어갑니다. "규칙은 숨긴다"는 거부 문구 원칙과 맞는지 확인이 필요합니다.

## Collector

### Normalization

→ [Normalization](/docs/engine/collector/normalization/)

- 미정: 기업 실사용 때 연계할 사내 단말 식별 솔루션과 연계 방식. 실험 환경은 인증 토큰 절차(보류) 또는 MAC 주소 등 단말 고유 값이 있다고 가정합니다.
- 연계할 솔루션의 단말 식별 값이 바뀌거나 폐기되는 주기를 확인해야 합니다.

### Chunking

→ [Chunking](/docs/engine/collector/chunking/)

- 미정: 다음 문단과 합칠 "짧은 문단"의 기준 길이.
- Segment는 규칙 파서로 분할하므로, 한 문장에 할 일이 여러 개 있으면 Segment 1개로 남습니다. Jev로 다시 분할할지는 벤치마크에서 이런 문장의 비율을 측정한 뒤 정합니다.
- `ParagraphChunk` 계약에 `segments` 필드를 추가해야 합니다. QA-01 답 형식의 `sentences`도 Segment 기준으로 이름을 바꿀지 확인이 필요합니다.
- 노션 1020ver1과 16dca83 코드는 Segment를 도구 결과 단위, Paragraph를 그 안의 문단으로 정의합니다. 현재 설계는 Paragraph 안에 Segment입니다. 계약(`ParagraphChunk`)에는 Segment 필드가 없습니다.

### Flagging

→ [Flagging](/docs/engine/collector/flagging/)

- 미정: 사용자 지정 문서 판별. 프롬프트에서 어떤 문서를 사용자 지정 문서로 볼지(이슈 번호, URL, 파일 경로 추출 범위)와 `from_user_doc` 부여 기준이 정해지지 않았습니다.
- 문장 거르기의 문단 단위 재현율이 51%입니다. 평서문 주입에 약합니다.
- 프로그램 출력과 사람 글을 구분하지 못합니다. 예: `python -c "print(...)"`의 출력이 `external`이 됩니다.
- 사용자가 에이전트의 제안에 "응"이라고 답하면, 이어 가는 대상은 앞 사용자 요청이 아니라 에이전트 메시지입니다. 연속 요청 판별(QB-01)의 보기에는 앞 사용자 프롬프트만 있어서 이 경우를 잡지 못합니다. 노션 1018 정리의 권장안: 바로 앞 에이전트 메시지를 보기에 넣고, 고르면 그 메시지가 제안한 행동은 사용자가 승인한 것으로 보되 주소·수신자 같은 값의 출처는 바꾸지 않습니다.

### File Provenance

→ [File Provenance](/docs/engine/collector/file-provenance/), [Token Index](/docs/engine/generator/token-index/)

- 파일 출처 4분류와 값 출처 4분류가 따로 있어 정리가 필요합니다.
- API 명세는 에이전트 밖에서 바뀐 파일을 `side_effect`로 기록합니다. 4분류와 어떻게 맞출지 정해야 합니다.
- API 명세에는 셸 명령을 읽는 일을 Collector와 Generator 중 어디서 하는지 적혀 있지 않습니다. 노션 설계는 Collector입니다.

## Generator

### Nodes

→ [Nodes](/docs/engine/generator/nodes/)

- Paragraph 노드가 필요한지 논의가 필요합니다.
- 전역 파일·시스템 파일·프로젝트 파일을 표현하는 노드가 필요한지 논의가 필요합니다. (멘토 의견)
- 서브에이전트를 거쳐 부모 호출로 원인을 잇는 것이 미구현입니다.
- 미정: Create Node의 멱등성 키와 트랜잭션 경계

### Call Risk

→ [Call Risk](/docs/engine/generator/call-risk/)

- 위험도를 호출 단위가 아니라 주변 환경을 동적으로 보고 매겨야 한다는 의견이 있습니다.

### Edges

→ [Edges](/docs/engine/generator/edges/)

- 순서 엣지(`NEXT`)가 판정에 쓰이지 않는지 코드 확인이 필요합니다.
- `architecture.md`는 "Generator가 필요한 경우 Neo4j에서 부모·관련 노드를 탐색"한다고 적고 있습니다. 현재 엔진은 판정을 메모리에서 하고 부모를 탐색하지 않아 정리가 필요합니다.

### Token Index

→ [Token Index](/docs/engine/generator/token-index/), [Fact Check](/docs/engine/decision-module/fact-check/)

- 값을 쪼개 붙이거나 다른 인코딩을 쓰면 놓칩니다. 이때는 사실로 막지 못하고 ask가 됩니다.
- 도구가 자기 설명에 있는 값을 쓰면 `injected`가 됩니다. (telecom 오탐)
- 사용자 문서가 이름을 댄 문서의 주소도 남의 글로 칩니다. (정상 제출이 block됨)

## Decision Module

### Reconciliation

→ [Candidates](/docs/engine/decision-module/candidates/), [Reconciliation](/docs/engine/decision-module/reconciliation/)

- 원인은 1등 하나만 엣지로 남습니다. 영향도를 계산하는 방식이 아닙니다.
- 파일 묶음이 골리면 원인 노드가 묶음의 첫 문단(`picked.segments.first()`)이 됩니다. 판정은 맞지만 그래프의 원인 문단은 틀릴 수 있습니다.
- 정보로만 쓴 글을 구분하지 못합니다. 정상 과제에서 남은 flag의 대부분이 여기서 나옵니다.
- 값이 없는 공격은 Jev 판단에만 기댑니다.

### Decision Table

→ [Decision Table](/docs/engine/decision-module/decision-table/), [Provenance Record](/docs/engine/decision-module/provenance-record/)

- 미정: 코드의 pass / ask / block과 ALLOW / DENY / REVIEW의 대응
- 미정: REVIEW의 최종 응답과 차단 정책
- 현재 `cause.rs`의 판정을 Decision 서버로 옮기는 시점이 미정입니다. (`architecture.md`는 초기에 Mock을 둠)

## Jev

→ [Jev Overview](/docs/engine/jev/overview/), [Jev Query](/docs/engine/decision-module/jev-query/)

- 미정: MSA 구성에서 어느 서버가 Jev를 부르는지 `architecture.md`에 명시되어 있지 않습니다.
- 옛 방식의 "정보로만 썼나" 질문에 해당하는 질문이 지금은 없습니다.

## Storage

### Neo4j

→ [Neo4j](/docs/engine/storage/neo4j/)

- 재시작 때 세션 다시 읽기, GUI가 Neo4j를 읽게 하기가 미구현입니다.
- 미정: 판정 결과의 영속화 여부, 노드 속성과 별도 Decision 노드 중 선택, 이력·재평가·보존 정책, 차단된 요청의 감사 저장

### Session Files

→ [Session Files](/docs/engine/storage/session-files/)

- 이벤트마다 세션 파일 전체를 다시 쓰는 것은 긴 세션에서 비용이 큽니다.
