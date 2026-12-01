---
title: Overview
description: WithHuman 엔진을 구성하는 Collector, Generator, Decision Module, Storage의 내부 동작과 데이터 흐름을 안내합니다.
---

Engine 섹션은 WithHuman 엔진의 내부 구조를 다루는 개발자 레퍼런스입니다. 각 서비스가 어떤 입력을 받아 어떤 규칙으로 처리하고 저장하는지 정리합니다. 전체 네트워크 경계와 다이어그램은 [Architecture at a Glance](/docs/getting-started/architecture/)를 참고하세요.

## 처리 흐름

<div class="flow-chips not-content"><span>Hook (Bridge)</span><i>→</i><span>Collector</span><i>→</i><span>Generator</span><i>→</i><span>Decision Module</span><i>→</i><span>판정 집행 (Hook · extAuthz)</span></div>

Collector는 세션 상태와 판정 캐시를 유지합니다. Generator와 Decision Module은 PostgreSQL의 실행 그래프를 공유하며, Decision Module은 판정이 필요한 호출마다 판정 모델(Jev · JevStyle)에 질의합니다.

## 핵심 구현 원칙

- **에이전트 비침습 애드온 구조**: 에이전트 코드 수정이나 LLM 재호출·재학습 없이 Hook 바깥에서 붙어 동작하므로, Claude Code 기준 계약 하나로 7종 에이전트에 동일한 판정 파이프라인을 적용합니다.
- **<span class="node">SubGraph</span> 단위 묶음과 과부하 방지**: 세션이 길어져 노드가 누적되더라도 에이전트의 메시지·도구 호출·결과를 턴 단위 <span class="node">SubGraph</span>로 묶어 기록·조회합니다. 그래프 탐색 과부하를 막고 판정 모델의 추론 품질과 응답 속도를 일정하게 유지합니다.
- **PDP / PEP 분리**: Collector는 수신·정규화·차단 집행(PEP)만 맡고, 판정(PDP)은 Decision Module이 전담합니다.
- **단방향 판정 강화**: Safeguard, 불신 출처 검증 등 후속 제어 단계는 앞선 판정을 더 엄격하게(<span class="verdict allow">ALLOW</span> → <span class="verdict review">REVIEW</span> → <span class="verdict deny">DENY</span>) 만들 뿐 완화하지 않습니다.
- **저장소 쓰기 책임 분리**: 세션 이벤트와 그래프 구조는 Generator가 세션 단위 잠금 트랜잭션으로 직렬 커밋하고, Decision Module은 판정 결과와 <span class="node">CauseEdge</span>만 기록합니다.
- **Fail-Closed와 최소 안내**: 엔진 오류나 타임아웃 시 기본 동작은 차단이며, 에이전트에는 내부 근거를 숨기고 최소 안내만 반환합니다.
- **저장·전송 전 마스킹**: 민감값(비밀번호, API 키, JWT 등)은 PostgreSQL 저장과 외부 판정 모델 전송 전에 마스킹합니다.

## 자주 찾는 문서

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/appendix/configuration/"><span class="nav-q">환경 변수와 기본값을 한눈에 확인하고 싶다면</span><span class="nav-go">Configuration 바로가기 →</span></a>
<a class="nav-card" href="/docs/appendix/api-reference/"><span class="nav-q">서비스 간 HTTP · gRPC 요청과 응답 형식이 궁금하다면</span><span class="nav-go">API Reference 바로가기 →</span></a>
<a class="nav-card" href="/docs/getting-started/walkthrough/"><span class="nav-q">실제 도구 호출 1건이 판정까지 이어지는 예시를 보려면</span><span class="nav-go">Walkthrough 바로가기 →</span></a>
<a class="nav-card" href="/docs/appendix/known-issues/"><span class="nav-q">알려진 제약과 운영 시 주의사항을 확인하고 싶다면</span><span class="nav-go">Known Issues 바로가기 →</span></a>
</div>

## Collector

에이전트별 Hook을 수신해 공통 이벤트로 정규화·의도 수집 후 Generator로 넘기고, Decision Module의 판정 결과를 Hook 응답이나 AgentGateway로 전달하는 매개체입니다.

<p class="nav-meta not-content"><a href="/docs/engine/collector/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/collector/ingress-and-adapters/"><span class="nav-q">7종 에이전트 어댑터 변환과 정규화(순번 부여 · <span class="node">SubGraph</span>)가 궁금하다면</span><span class="nav-go">Ingress &amp; Agent Adapters 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/collector/intent-capture/"><span class="nav-q">[의도] 라인 주입·추출·화면 숨김 방식을 확인하고 싶다면</span><span class="nav-go">Intent Capture 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/collector/egress-and-enforcement/"><span class="nav-q"><span class="verdict allow">ALLOW</span> · <span class="verdict review">REVIEW</span> · <span class="verdict deny">DENY</span> 집행과 extAuthz · Fail-Closed 정책을 보려면</span><span class="nav-go">Egress &amp; Enforcement 바로가기 →</span></a>
</div>

## Generator

정규화된 이벤트를 PostgreSQL 실행 그래프로 기록하고, 도구 결과 분할·은닉 콘텐츠 탐지·토큰 색인과 민감값 마스킹을 수행합니다.

<p class="nav-meta not-content"><a href="/docs/engine/generator/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/generator/graph-model/"><span class="nav-q"><span class="node">Session</span> · <span class="node">SubGraph</span> · <span class="node">Node</span> · <span class="node">CauseEdge</span> 구조를 확인하고 싶다면</span><span class="nav-go">Graph Model 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/generator/chunking-and-hidden/"><span class="nav-q"><span class="node">Paragraph</span> 분할, 출처 분류, 은닉 콘텐츠 탐지 규칙이 궁금하다면</span><span class="nav-go">Chunking &amp; Hidden Content 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/generator/token-index-and-masking/"><span class="nav-q"><span class="node">Token</span> 색인, 저장 전 마스킹, 과거 세션 소급 마스킹을 보려면</span><span class="nav-go">Token Index &amp; Secret Masking 바로가기 →</span></a>
</div>

## Decision Module

<span class="hook">PreToolUse</span>마다 호출 등급, Safeguard 규칙, 원인 추적, 2차 프롬프트 대조, 다중 홉 인과 경로를 거쳐 <span class="verdict allow">ALLOW</span> · <span class="verdict review">REVIEW</span> · <span class="verdict deny">DENY</span>를 판정합니다.

<p class="nav-meta not-content"><a href="/docs/engine/decision/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/decision/grading-and-rules/"><span class="nav-q">호출 등급(0~3-2), Safeguard 보호, 자원 고갈 규칙을 확인하고 싶다면</span><span class="nav-go">Grading &amp; Safeguard Rules 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision/trace-and-check/"><span class="nav-q">1차 원인 추적·이탈도 산정과 2차 프롬프트 대조가 궁금하다면</span><span class="nav-go">Trace, Deviation &amp; Second-Pass Check 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision/causal-path/"><span class="nav-q">다중 홉 인과 추적·반사실 검증과 불신 출처 규칙을 보려면</span><span class="nav-go">Causal Path &amp; Distrusted Sources 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/decision/jev-and-degraded-mode/"><span class="nav-q">Jev · JevStyle · 규칙 프로바이더와 장애 시 Degraded Mode를 보려면</span><span class="nav-go">JevStyle &amp; Degraded Mode 바로가기 →</span></a>
</div>

## Storage

실행 그래프·인벤토리·트리아지를 저장하는 PostgreSQL과 세션 상태·판정 캐시를 관리하는 Redis 구조를 설명합니다.

<p class="nav-meta not-content"><a href="/docs/engine/storage/overview/">모듈 개요 보기 →</a></p>

<div class="nav-cards not-content">
<a class="nav-card" href="/docs/engine/storage/postgresql/"><span class="nav-q">실행 그래프·토큰·인벤토리·EDR 테이블과 읽기 전용 Viewer 권한을 보려면</span><span class="nav-go">PostgreSQL Schema 바로가기 →</span></a>
<a class="nav-card" href="/docs/engine/storage/redis/"><span class="nav-q">세션 순서, 판정 캐시 TTL, 재전송 영수증의 Redis 키 구조를 확인하고 싶다면</span><span class="nav-go">Redis State 바로가기 →</span></a>
</div>
