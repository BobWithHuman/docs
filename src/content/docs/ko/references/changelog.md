---
title: Changelog
description: WithHuman 엔진과 문서의 주요 변경 이력을 정리합니다.
---

## 주요 변경 이력

| 시기 | 기준 커밋 | 영역 | 변경 내용 |
|---|---|---|---|
| 2026-11-30 | `e9e04ea` | [Supported Agents](/docs/ko/getting-started/supported-agents/), [Quickstart](/docs/ko/getting-started/quickstart/) | 7종 AI 코딩 에이전트 지원 확대(Claude Code · Codex · Cursor · Hermes · OpenClaw · Copilot · Antigravity), Enterprise · Personal(`withhuman-local`) 이중 프로필 도입 |
| 2026-11 | `e9e04ea` | [Security Operations](/docs/ko/operations/inventory-and-keys/) | 기기 인벤토리, 사용자 키 발급·폐기, 긴급 기기 정지(Device Stop), 트리아지(세션 분류 · 비신뢰 출처), 근거 JSON(`withhuman.evidence/v1`), Wazuh EDR 동기화 추가 |
| 2026-11 | `e9e04ea` | [Decision Module](/docs/ko/engine/decision/overview/) | KISA 표 2-5 호출 등급(0~3-2), 1차 빠른 허용(`Q1`~`Q5`) · 2차 완성된 인과 경로 검증, JevStyle 무료 호환 프로바이더 및 서킷 브레이커 Degraded Mode 도입 |
| 2026-11 | `e9e04ea` | [PostgreSQL Schema](/docs/ko/engine/storage/postgresql/), [Redis State](/docs/ko/engine/storage/redis/) | Neo4j에서 PostgreSQL 16 단일 저장소 + Redis 7.4 공유 상태 구조로 전환, `withhuman_viewer` 읽기 전용 역할 및 실시간·일괄 소급 마스킹(`backtrack-secrets`) 도입 |
| 2026-10-18 | `16dca83` | 초기 프로토타입 | Hook 기반 실행 그래프(<span class="node">Segment</span> · <span class="node">Paragraph</span>) 및 시퀀스 기반 1차 판정 프로토타입 구축 |

## 저장소

- 엔진 소스 코드: [BobWithHuman/withhuman-core](https://github.com/BobWithHuman/withhuman-core)
- 문서 저장소: [BobWithHuman/docs](https://github.com/BobWithHuman/docs)
