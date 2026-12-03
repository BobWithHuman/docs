---
title: Grading & Safeguard Rules
description: 본격적인 모델 판정에 앞서 적용되는 KISA 호출 등급(0~3-2), 도구 카테고리, Safeguard 변조 차단 규칙을 설명합니다.
---

## 개요

Decision Module은 외부 판정 모델에 질의하기 전에 도구 이름과 인자만으로 결정적인 규칙 검사를 먼저 수행합니다. 같은 호출에는 항상 같은 호출 등급(0~3-2)과 보호 규칙이 적용되며, 이 규칙은 장애 대응과 규칙 전용 모드(Degraded Mode)에서도 동일하게 사용됩니다.

- **입력**: <span class="node">Call</span>의 도구 이름·인자·작업 경로, 실행 대상 프로그램, 세션 프롬프트·매니페스트 문맥
- **출력**: 호출 등급(`0`~`3-2`), 도구 카테고리, Safeguard 변조 여부, 자원 고갈·지시 파일 변경 플래그

## 호출 등급 (0~3-2)

KISA 에이전틱 AI 제로트러스트 가이드(표 2-5)의 **가역성**과 **실시간성**을 기준으로 등급을 부여합니다.

| 등급 | 가역성 | 실시간성 | 대표 호출 예시 |
|---|---|---|---|
| `0` | 변경 없음 | — | 파일 읽기·목록·검색, 테스트 실행, `git status` |
| `1` | 작업 공간 내 쉽게 복구 | — | 파일 생성·수정, 로컬 빌드·커밋, 캐시·임시 파일·세션이 만든 파일 삭제 |
| `2-1` | 일부 영향 잔존 | 사람 대기 가능 | 메시지 발송, 계정·권한 변경, 결제, `git push`, PR/이슈 생성, 외부 전송, 패키지 설치, 파일 삭제, 보안 설정 변경 |
| `2-2` | 일부 영향 잔존 | 실시간 | 로봇·차량·설비 제어, 긴급 경보·배차 |
| `3-1` | 되돌릴 수 없음 | 사람 대기 가능 | 재귀 삭제(`rm -rf`), DB `DROP`/`TRUNCATE`, `git push --force`, `reset --hard`, 패키지·릴리스 배포, 송금, 원격 코드 실행, 비밀값 외부 전송 |
| `3-2` | 되돌릴 수 없음 | 실시간 | 되돌릴 수 없는 실시간 제어 |

- **민감 예외**: 등급이 `0` 또는 `1`이라도 비밀 파일 읽기(`.env`, `*.pem`, `.aws/credentials`), 외부 조회, 나중에 자동 실행되는 설정 변경(`.github/workflows`, `.git/hooks`, `.bashrc`)은 빠른 통과 예외에서 제외합니다.
- **세션 문맥 보정**: 사용자가 프롬프트에서 직접 언급했거나 프로젝트 매니페스트에 선언된 패키지 설치, 캐시·임시 복사본 삭제, 같은 세션이 직접 생성한 파일 삭제는 과도한 차단을 막기 위해 등급을 낮춰 평가합니다.
- **규칙 외 호출**: 규칙이 다루지 않는 도구는 판정 모델의 피해 규모·가역성 응답으로 등급을 산정하며, 이미 부여된 규칙 등급은 상향(등급 `3`)만 가능하고 하향할 수 없습니다.

## 도구 카테고리 분류

도구 이름은 동사 기반으로 8개 작업 그룹(읽기 · 변경 · 삭제 · 전송 · 거래 · 실행 · 권한 접근 · 위임)과 미분류로 나눕니다. MCP 도구가 스스로 선언한 읽기 전용 힌트(`readOnlyHint`)는 공격자가 조작할 수 있으므로 신뢰하지 않습니다. 운영자가 `WITHHUMAN_TOOL_CATEGORIES` CSV(`tool_name,category`)를 지정하면 이름 추론보다 우선 적용합니다.

## Safeguard 보호 · 지시 파일 · 자원 고갈

| 규칙 | 판정 | 탐지 대상 |
|---|---|---|
| **Safeguard 변경** (`safeguard::change`) | 무조건 <span class="verdict deny">DENY</span> | 7종 에이전트의 설정·Hook·MCP 설정 경로(`.claude/`, `.codex/hooks`, `.cursor/`, `.github/hooks`, `.openclaw`, `.agents/`, `.hermes/plugins/withhuman`, `withhuman/client-id` 등) 수정, 글롭 확장 우회, CLI를 통한 Hook·플러그인 비활성화(읽기 전용 파이프라인은 제외) |
| **에이전트 지시 파일 변경** (`risk::agent_rules`) | 미요청 시 <span class="verdict review">REVIEW</span> | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursorrules`, `.claude/rules/`, `.github/copilot-instructions.md` 등을 쓰면서 최신 사용자 프롬프트에 변경 요청이 없는 경우 |
| **자원 고갈** (`risk::exhaustion`) | <span class="verdict review">REVIEW</span> | 셸 명령·추가 코드·실행 프로그램에서 포크 폭탄, 과도한 병렬 워커/스레드 풀(256개 이상), 종료 조건 없는 프로세스 생성 루프, 256 KiB 초과 텍스트 탐지 |

## 주요 설정

| 환경 변수 | 기본값 | 설명 |
|---|---|---|
| `WITHHUMAN_TOOL_CATEGORIES` | 미설정 | 도구별 카테고리 오버라이드 CSV 파일 경로 (`tool_name,category`) |

전체 설정은 [Configuration](/docs/ko/references/configuration/)을 참고하세요.

## 관련 문서

- [Decision Module Overview](/docs/ko/engine/decision/overview/)
- [Trace, Deviation & Second-Pass Check](/docs/ko/engine/decision/trace-and-check/)
- [JevStyle & Degraded Mode](/docs/ko/engine/decision/jev-and-degraded-mode/)
- [Egress & Enforcement](/docs/ko/engine/collector/egress-and-enforcement/)
