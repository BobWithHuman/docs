---
title: Token Index & Secret Masking
description: 5개 카테고리 토큰 색인, 저장 전 민감값 마스킹, 실시간·일괄 소급 마스킹(backtrack-secrets) 동작을 설명합니다.
---

## 개요

Generator는 모든 이벤트에서 외부 목적지 주소와 민감 데이터를 추출해 <span class="node">Token</span>으로 색인합니다. 이를 통해 Decision Module과 Viewer는 도구 호출에 담긴 URL·계정·비밀값이 어느 노드에서 처음 등장했고 어디로 흘렀는지 추적할 수 있으며, 동시에 PostgreSQL과 외부 판정 모델 질의에 평문 비밀값이 남지 않도록 저장 전에 마스킹합니다.

- **입력**: 커밋 직전의 원본 이벤트와 도구 결과 텍스트
- **출력**: <span class="node">Token</span> 색인·언급 기록, 민감값이 마스킹된 저장용 이벤트와 <span class="node">Paragraph</span> 텍스트

## 토큰 카테고리와 저장 방식

토큰은 크게 **주소**와 **민감 4개 카테고리(인증 정보 · 개인정보 · 금융정보 · 기기 식별자)**로 나뉩니다. 주소는 원문을 키로 보관하고, 민감 카테고리는 정규화 값의 SHA-256 해시를 키로, 양끝 일부만 남긴 마스킹 문자열을 표시값으로 저장합니다.

| 카테고리 | 저장 방식 | 대표 탐지 대상 |
|---|---|---|
| 주소 (`address`) | 원문 유지 (DB DSN 비밀번호만 `***` 마스킹) | URL, 이메일, IP, 파일·UNC 경로, DB DSN, 클라우드 ARN, 지갑·MAC 주소 등 |
| 인증 정보 (`credential`) | SHA-256 키 + 양끝 4자 마스킹 (`head…tail`) | JWT, API 키, 비밀번호, 개인 키(PEM) |
| 개인정보 (`pii`) | SHA-256 키 + 형식별 마스킹 | 주민등록번호, 여권번호, 운전면허번호 |
| 금융정보 (`financial`) | SHA-256 키 + 체크섬(Luhn/IBAN)·문맥 검증 후 마스킹 | 카드번호, 계좌번호, IBAN |
| 기기 식별자 (`device`) | SHA-256 키 + 체크섬(Luhn/VIN)·문맥 검증 후 마스킹 | IMEI, IMSI, VIN |

### 최초 출처 구분 (`user` · `agent` · `external`)

각 토큰은 해당 값을 누가 처음 작성했는지 출처를 함께 기록해 자산 흐름과 책임 소재를 추적합니다.

| 출처 | 해당하는 이벤트 · 문단 |
|---|---|
| `user` | 사용자 프롬프트(<span class="hook">UserPromptSubmit</span>) |
| `agent` | 도구 호출 인자(<span class="hook">PreToolUse</span>), 에이전트 메시지(<span class="hook">MessageDisplay</span>), <span class="node">Intent</span> |
| `external` | 도구 실행 결과(<span class="hook">PostToolUse</span> · <span class="hook">PostToolUseFailure</span>) 및 외부 결과 문단 |

도구 결과에 되풀이되는 호출 입력이나 Bridge가 첨부한 실행 프로그램·지시 파일은 에이전트가 직접 작성한 값이 아니므로 색인 대상에서 제외합니다.

## 저장 전 마스킹과 소급 마스킹

### 1. 저장 전 마스킹

1. 이벤트 원본에서 <span class="node">Token</span>과 비밀값을 먼저 추출합니다.
2. 정규식 탐지 값뿐 아니라 `api_key`, `password`, `token`, `authorization`, `private_key` 같은 민감 이름의 JSON 필드도 함께 마스킹합니다(8자 이하는 `*`, 초과는 앞 4자 + `…` + 뒤 4자).
3. 같은 이벤트 안에 라벨 없이 중복 등장한 비밀값까지 단어 경계 기준으로 모두 마스킹한 뒤 PostgreSQL에 기록합니다.

### 2. 실시간 소급 마스킹

비밀번호나 일반 API 키는 `password: X` 같은 라벨이 있어야 탐지됩니다. 사용자가 프롬프트에 라벨 없이 값을 적고 나중에 에이전트가 라벨이 붙은 도구 인자로 그 값을 쓰면, 이전 프롬프트에 평문이 남고 최초 출처도 `agent`로 잘못 기록될 수 있습니다.

이를 바로잡기 위해 추적 대상 비밀값(비밀번호 · API 키 · JWT 중 일정 길이 이상)이 세션에서 처음 탐지되면 같은 커밋 트랜잭션 안에서 다음을 수행합니다.

1. 평문 비밀값을 DB 쿼리로 보내지 않고, 마스킹 양끝 문자열로만 같은 세션의 이전 노드와 문단 후보를 좁혀 조회합니다.
2. 일치하는 이전 저장본의 평문을 모두 마스킹하고, 실제 최초 출처(`user` 또는 `external`)로 토큰 기록을 보정합니다.

### 3. 과거 세션 일괄 소급 (`backtrack-secrets`)

이미 저장된 과거 세션을 정리할 때는 `withhuman-generator backtrack-secrets` 명령을 무중단으로 실행할 수 있습니다. 최초 출처가 `agent`로 기록된 추적 대상 토큰을 찾아 이전 노드까지 소급 마스킹하고 출처를 보정합니다.

토큰 색인과 마스킹은 상시 활성화되어 있으며 별도 설정으로 끌 수 없습니다.

## 관련 문서

- [Generator Overview](/docs/ko/engine/generator/overview/)
- [Chunking & Hidden Content](/docs/ko/engine/generator/chunking-and-hidden/)
- [PostgreSQL Schema](/docs/ko/engine/storage/postgresql/)
- [Viewer & Maintenance](/docs/ko/operations/viewer-and-maintenance/)
