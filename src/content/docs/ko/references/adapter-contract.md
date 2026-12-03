---
title: Adapter Contract
description: 새로운 AI 코딩 에이전트를 WithHuman에 연동하기 위해 구현해야 하는 3개 경계(계약 · Collector 어댑터 · 클라이언트 Bridge) 규격을 설명합니다.
---

## 기본 원칙

WithHuman의 내부 이벤트와 판정 규칙은 **Claude Code의 Hook 계약**을 기준으로 설계되어 있습니다. 새로운 에이전트를 추가할 때는 엔진 핵심(Generator · Decision Module)을 건드리지 않고, 아래 **3개 지점만 구현해 Claude Code 형식으로 변환**하면 동일한 판정 파이프라인을 그대로 사용할 수 있습니다.

## 구현해야 하는 3개 경계

| 구성 요소 | 경로 | 역할 |
|---|---|---|
| **1. Hook 입력 계약** | `crates/contracts/src/<agent>.rs` | 실제 에이전트 클라이언트에서 녹화한 Hook JSON 구조 정의 및 이벤트별 픽스처 테스트(`crates/contracts/tests/fixtures/<agent>/`) 작성 |
| **2. Collector 어댑터** | `services/collector/src/<agent>.rs` | `impl Agent` 트레이트 구현으로 각 Hook을 대응하는 Claude Code 요청으로 변환하고, `agent::REGISTRY`에 등록해 `/v1/hooks/<agent>/{event}` 라우트 활성화 |
| **3. 클라이언트 Bridge · 설치기** | `deploy/client/<agent>/` · `configure.py` | 클라이언트 측에서만 보이는 정보(세션 트랜스크립트, 작업 디렉터리, 실행 대상 파일)를 수집하는 `Bridge` 서브클래스와 설치 항목(`AgentSetup`) 추가 |

## 도구 이름 변환 규칙

Decision Module의 호출 등급과 Safeguard 규칙은 Claude Code 도구 이름을 기준으로 동작합니다. 따라서 새 에이전트의 도구는 자체 이름 대신 **같은 역할을 하는 Claude Code 도구 이름으로 매핑**해야 합니다.

| 에이전트 작업 | 표준 매핑 대상 |
|---|---|
| 셸 명령 실행 | `Bash` 또는 `PowerShell` |
| 파일 읽기 · 검색 | `Read`, `Grep`, `Glob` |
| 단일 · 다중 파일 수정 | `Write`, `Edit`, `MultiEdit` |
| 웹 검색 · 조회 | `WebSearch`, `WebFetch` |
| MCP 도구 호출 | `mcp__<server>__<tool>` |

실제 세션에서 확인되지 않아 번역되지 않은 도구는 원본 이름을 유지하되 미번역 표시(`<agent>_untranslated`)를 남기며, 운영자가 `WITHHUMAN_TOOL_CATEGORIES` CSV로 카테고리를 보완할 수 있습니다.

## 보호 수준별 필수 Hook 요건

| 보호 수준 | 에이전트 Hook에서 필요한 정보 |
|---|---|
| **관찰 전용 (`record` · `shadow`)** | 도구 호출 입력(<span class="hook">PreToolUse</span>)과 실행 결과(<span class="hook">PostToolUse</span> 또는 트랜스크립트 읽기) |
| **실시간 차단 (`enforce`)** | 위 항목 + 턴 시작 시 프롬프트 및 `[의도]` 주입·수집 경로 + 도구 실행을 막을 수 있는 차단 응답 수단 |

## 관련 문서

- [Supported Agents](/docs/ko/getting-started/supported-agents/)
- [Ingress & Agent Adapters](/docs/ko/engine/collector/ingress-and-adapters/)
- [Architecture at a Glance](/docs/ko/getting-started/architecture/)
