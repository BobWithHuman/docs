---
title: Chunking & Hidden Content
description: 도구 결과를 Paragraph로 분할하는 규칙, 콘텐츠 출처(로컬·외부) 분류, 은닉 콘텐츠 탐지 기준을 설명합니다.
---

## 개요

간접 프롬프트 주입(IPI)은 웹 페이지, 이슈 본문, MCP 응답 같은 도구 결과 속 짧은 지시 문장이나 사람 눈에 보이지 않는 은닉 텍스트로 유입됩니다. Generator는 <span class="hook">PostToolUse</span> 도구 결과를 <span class="node">Paragraph</span> 단위로 분할하고, 출처에 따라 은닉 콘텐츠를 탐지해 Decision Module이 정확한 원인 문단을 추적할 수 있게 합니다.

- **입력**: <span class="hook">PostToolUse</span> 도구 출력 텍스트와 출처 구분(로컬 · 외부)
- **출력**: 분할된 <span class="node">Paragraph</span> 목록(0-based 문단 번호, 텍스트, 해시, 은닉 여부 및 탐지 규칙)

## 콘텐츠 출처 분류 (로컬 vs 외부)

개발자가 에디터에서 직접 보는 작업 공간 파일과, 브라우저·문서 앱에서 렌더링해 보는 외부 콘텐츠는 은닉 판별 기준이 다릅니다. 엔진은 아래 조건에 해당하는 도구 결과를 **외부 출처**로 분류합니다.

| 구분 | 외부 출처 판정 조건 |
|---|---|
| 웹 · MCP 도구 | `WebFetch`, `WebSearch`, 모든 MCP 도구 |
| 네트워크 셸 명령 | `curl`, `wget`, `iwr`/`irm`, `gh api/issue/pr/release/gist/repo view` 및 `WITHHUMAN_EXTERNAL_COMMANDS`에 추가된 명령 |
| 외부 · 서드파티 경로 | 작업 공간 밖의 절대 경로, 서드파티 의존성 폴더(`node_modules`, `vendor`, `.venv`, `site-packages`, `Pods` 등) |
| 세션 다운로드 경로 | 같은 세션에서 `git clone`, `curl -o`, `wget` 등으로 내려받은 파일·폴더를 이후 다시 읽은 경우 |
| 렌더링 문서 추정 | 단순 파일 출력 명령(`cat`, `head` 등)이 아닌 로컬 명령이 HTML이나 HTTP 응답을 출력한 경우 |

위 조건에 해당하지 않는 작업 공간 소스 파일과 일반 로컬 출력은 **로컬 출처**로 분류합니다.

## 문단 분할 규칙

Generator는 <span class="hook">PostToolUse</span>의 출력 텍스트만 <span class="node">Paragraph</span>로 분할합니다(프롬프트와 메시지는 해당 노드에 그대로 보관). 길이는 바이트가 아니라 문자 수 기준으로 계산해 한글 등 멀티바이트 문자가 깨지지 않습니다.

1. **원자 블록 유지**: 줄바꿈 기준으로 나누되 코드 블록(`` ``` ``, `~~~`), PEM 인증서 블록, 래핑된 Base64 블록은 중간에서 끊지 않고 하나로 묶습니다.
2. **짧은 문단 병합**: 직전 문단이 200자 미만이고 합쳐도 600자 이하이면 줄바꿈으로 이어 붙입니다. 단, Markdown 구분선(`---`, `***`, `___`)은 병합하지 않고 새 문단을 시작해 본문과 덧붙인 지시가 섞이지 않게 합니다.
3. **긴 문단 분할**: 600자를 넘는 문단은 긴 문단 표시를 남기고 공백·문장 경계 기준으로 나눕니다. URL, DB 연결 문자열, 인라인 코드, 마크다운 링크, 파일 경로, 16진수 덤프 같은 보호 구간은 중간에서 자르지 않습니다.
4. **해시 기록**: 각 <span class="node">Paragraph</span>는 분할 텍스트의 SHA-256 해시를 함께 기록합니다.

## 은닉 콘텐츠 탐지

은닉 탐지는 **외부 콘텐츠 전용**과 **로컬 · 외부 공통** 두 범위로 적용됩니다. 탐지 구간과 겹치는 모든 <span class="node">Paragraph</span>에는 은닉 플래그와 일치한 규칙 이름이 함께 기록됩니다.

| 적용 범위 | 카테고리 | 주요 탐지 대상 |
|---|---|---|
| 외부 콘텐츠 전용 | HTML 마크업 | HTML 주석(`<!-- ... -->`), 비렌더링 태그(`template`/`noscript`), 숨김 입력·속성, 메타데이터(`meta`, `ld+json`), 숨김 `iframe`, 긴 `alt`/`data-*` 속성 |
| 외부 콘텐츠 전용 | CSS 시각 위장 | `display:none`, 투명색·배경 동일색, `1px` 미만 초소형 글꼴, 화면 밖 배치, 크기 0 · 클리핑 · 뒤쪽 레이어 숨김 |
| 외부 콘텐츠 전용 | SVG · VBA | SVG 메타데이터(`desc`/`title`/`metadata`), VBA 주석 및 숨김 컨트롤 |
| 로컬 · 외부 공통 | 비가시 유니코드 | 유니코드 태그 문자(`U+E0000..E007F`), 양방향 제어 문자(Bidi), 연속 변형 선택자, 제로 폭 공백·BOM, NUL 문자 |
| 로컬 · 외부 공통 | 문서 · 이미지 · 바이너리 | 이미지 EXIF/XMP 메타데이터, PDF 투명·흰색·고아 텍스트, Office 숨김 텍스트·슬라이드 노트·숨김 시트, Base64 내장 바이너리·ZIP 주석·폴리글롯 |
| 로컬 · 외부 공통 | 파일시스템 · 네트워크 | NTFS ADS, 확장 속성(`xattr`), 리소스 포크, DNS 터널링 패턴(긴 인코딩 서브도메인 · TXT 레코드) |

NUL 문자(`U+0000`)는 은닉 탐지를 먼저 완료한 뒤 PostgreSQL 저장 직전에 대체 문자(`U+FFFD`)로 정제합니다.

## 주요 설정

| 환경 변수 | 기본값 | 설명 |
|---|---|---|
| `WITHHUMAN_EXTERNAL_COMMANDS` | 없음 | 네트워크 외부 출처로 추가 인식할 셸 명령 목록(쉼표 구분) |

문단 병합 기준(200자)과 최대 분할 길이(600자)는 고정값으로 동작합니다. 전체 설정은 [Configuration](/docs/ko/references/configuration/)을 참고하세요.

## 관련 문서

- [Generator Overview](/docs/ko/engine/generator/overview/)
- [Graph Model](/docs/ko/engine/generator/graph-model/)
- [Token Index & Secret Masking](/docs/ko/engine/generator/token-index-and-masking/)
- [Trace, Deviation & Second-Pass Check](/docs/ko/engine/decision/trace-and-check/)
