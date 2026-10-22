---
title: Overview
description: 엔진을 개발하기 위한 상세 설명 페이지입니다. 모듈별 동작, 규칙, 데이터 형식을 다룹니다.
---

Engine 섹션은 엔진을 구현·수정하는 개발자를 위한 상세 설명입니다. 모듈마다 무엇을 받고, 어떤 규칙으로 처리하고, 무엇을 내보내는지 적습니다. 전체 구성을 먼저 보려면 [Architecture at a Glance](/docs/getting-started/architecture/)를 참고하세요.

## 처리 순서

<div class="flow-chips not-content"><span>Hook</span><i>→</i><span>I/O</span><i>→</i><span>Collector</span><i>→</i><span>Generator</span><i>→</i><span>Decision Module</span><i>→</i><span>I/O</span><i>→</i><span>Hook 응답 · Check</span></div>

Jev는 Collector(배경 질의)와 Decision Module(판정 질의)이 호출하고, Storage는 Generator와 Decision Module이 사용합니다.

## 페이지 읽는 법

- 페이지 상단의 **기준 커밋**은 그 페이지가 어느 코드를 기준으로 쓰였는지 나타냅니다. I/O와 Collector는 `665abbf`, 그 밖의 모듈은 `16dca83` 기준이며 순서대로 다시 작성합니다.
- 기준 커밋에 없는 동작은 <span class="status-pill status-planned">예정</span>, 정해지지 않은 항목은 <span class="status-pill status-open">미정</span>으로 표시합니다. 전체 현황은 [Current Status](/docs/overview/current-status/)에 있습니다.

## 자주 찾는 문서

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/appendix/configuration/"><span class="nav-q">환경 변수와 기본값을 확인하고 싶다면</span><span class="nav-go">Configuration 바로가기 →</span></a>
<a class="nav-card" href="/docs/appendix/api-reference/"><span class="nav-q">서버 간 요청·응답 형식이 궁금하신가요?</span><span class="nav-go">API Reference 바로가기 →</span></a>
<a class="nav-card" href="/docs/appendix/known-issues/"><span class="nav-q">아직 정하지 않은 항목과 알려진 문제를 확인하고 싶다면</span><span class="nav-go">Known Issues 바로가기 →</span></a>
<a class="nav-card" href="/docs/overview/current-status/"><span class="nav-q">모듈별 구현 상태가 궁금하신가요?</span><span class="nav-go">Current Status 바로가기 →</span></a>
</div>

## I/O

엔진과 바깥(Hook, AI Gateway)이 만나는 경계입니다.

<p class="nav-meta not-content"><span class="nav-badge">기준 커밋 665abbf</span><a href="/docs/engine/io/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/io/ingress/"><span class="nav-q">Hook 이벤트가 엔진에 어떻게 들어오는지 궁금하신가요?</span><span class="nav-go">Ingress 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/io/event-schema/"><span class="nav-q">이벤트마다 엔진이 어떤 값을 읽는지 확인하고 싶다면</span><span class="nav-go">Event Schema 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/io/egress/"><span class="nav-q">판정이 어떻게 차단으로 이어지는지 궁금하신가요?</span><span class="nav-go">Egress 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/io/modes/"><span class="nav-q">record·shadow·enforce의 차이를 확인하고 싶다면</span><span class="nav-go">Modes 바로가기 →</span></a>
</div>

## Collector

이벤트를 정규화하고, 외부 콘텐츠를 분할해 플래그를 부여합니다.

<p class="nav-meta not-content"><span class="nav-badge">기준 커밋 665abbf</span><a href="/docs/engine/collector/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/collector/normalization/"><span class="nav-q"><code>order</code>, <code>client_id</code> 같은 값을 누가 부여하는지 궁금하신가요?</span><span class="nav-go">Normalization 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/collector/sequencing/"><span class="nav-q">이벤트를 시퀀스로 묶는 규칙을 확인하고 싶다면</span><span class="nav-go">Sequencing 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/collector/chunking/"><span class="nav-q">외부 콘텐츠를 Paragraph·Segment로 나누는 규칙이 궁금하신가요?</span><span class="nav-go">Chunking 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/collector/flagging/"><span class="nav-q">은닉 콘텐츠·지시 문단 같은 플래그를 확인하고 싶다면</span><span class="nav-go">Flagging 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/collector/file-provenance/"><span class="nav-q">다운로드한 파일의 출처를 어떻게 기록하는지 궁금하신가요?</span><span class="nav-go">File Provenance 바로가기 →</span></a>
</div>

## Generator

노드와 엣지로 세션 그래프를 만들고, 값의 첫 출처를 색인합니다.

<p class="nav-meta not-content"><span class="nav-badge">기준 커밋 16dca83</span><a href="/docs/engine/generator/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/generator/nodes/"><span class="nav-q">이벤트마다 어떤 노드가 생성되는지 궁금하신가요?</span><span class="nav-go">Nodes 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/generator/edges/"><span class="nav-q">노드 사이의 연결(엣지) 종류를 확인하고 싶다면</span><span class="nav-go">Edges 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/generator/call-risk/"><span class="nav-q">도구 호출의 위험도 0~3을 어떻게 정하는지 궁금하신가요?</span><span class="nav-go">Call Risk 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/generator/token-index/"><span class="nav-q">URL·경로 같은 값이 처음 나온 곳을 확인하고 싶다면</span><span class="nav-go">Token Index 바로가기 →</span></a>
</div>

## Decision Module

`PreToolUse`마다 호출의 원인을 정하고 ALLOW·DENY·REVIEW를 판정합니다.

<p class="nav-meta not-content"><span class="nav-badge">기준 커밋 16dca83</span><a href="/docs/engine/decision-module/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/decision-module/fact-check/"><span class="nav-q">Jev 없이 사실만으로 판정하는 경우가 궁금하신가요?</span><span class="nav-go">Fact Check 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision-module/early-exit/"><span class="nav-q">Jev에 질의하지 않고 끝나는 경우를 확인하고 싶다면</span><span class="nav-go">Early Exit 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision-module/candidates/"><span class="nav-q">원인 후보 명단을 어떻게 만드는지 궁금하신가요?</span><span class="nav-go">Candidates 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision-module/jev-query/"><span class="nav-q">판정마다 Jev에 보내는 요청을 확인하고 싶다면</span><span class="nav-go">Jev Query 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision-module/reconciliation/"><span class="nav-q">Jev 답으로 원인의 확신도를 정하는 방법이 궁금하신가요?</span><span class="nav-go">Reconciliation 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision-module/decision-table/"><span class="nav-q">최종 판정 규칙(판정 표)을 확인하고 싶다면</span><span class="nav-go">Decision Table 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision-module/provenance-record/"><span class="nav-q">호출마다 남기는 판정 기록이 궁금하신가요?</span><span class="nav-go">Provenance Record 바로가기 →</span></a>
</div>

## Jev

판정에 필요한 질문에 답하는 모델입니다.

<p class="nav-meta not-content"><span class="nav-badge">기준 커밋 16dca83</span><a href="/docs/engine/jev/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/jev/states/"><span class="nav-q">질의에 함께 넣는 상황(State)이 궁금하신가요?</span><span class="nav-go">States 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/jev/questions/"><span class="nav-q">QA-01 같은 질문 목록과 기준값을 확인하고 싶다면</span><span class="nav-go">Questions 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/jev/limits-and-logs/"><span class="nav-q">Jev 호출 제한과 응답 시간, 로그가 궁금하신가요?</span><span class="nav-go">Limits & Logs 바로가기 →</span></a>
</div>

## Storage

세션 그래프, 세션 파일, 인증 정보를 저장합니다.

<p class="nav-meta not-content"><span class="nav-badge">기준 커밋 16dca83</span><a href="/docs/engine/storage/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/storage/neo4j/"><span class="nav-q">세션 그래프를 Neo4j에 어떻게 저장하는지 궁금하신가요?</span><span class="nav-go">Neo4j 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/storage/session-files/"><span class="nav-q">세션 JSON과 jsonl 로그를 확인하고 싶다면</span><span class="nav-go">Session Files 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/storage/auth-db/"><span class="nav-q"><code>client_id</code>·<code>user_id</code>를 어디에 저장하는지 궁금하신가요?</span><span class="nav-go">Auth DB 바로가기 →</span></a>
</div>
