---
title: File Provenance
description: 셸 명령을 해석해 파일 버전마다 내용의 출처를 기록합니다.
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21). 기준 커밋에 없는 동작은 노션 설계(1020ver1)와 API 기본 명세서를 따르고 (예정)으로 표시합니다.
:::

## 정의

File Provenance는 셸 명령을 규칙으로 해석해, 파일 버전마다 내용의 출처를 기록하는 단계입니다. 같은 경로라도 출처가 바뀌면 새 파일 버전(File 노드)으로 처리합니다.

파일 내용은 대화에 텍스트로 나타나지 않는 경우가 많습니다. 예를 들어 `curl -o run.sh https://…`로 다운로드한 파일은 내용을 한 번도 읽지 않고 바로 실행할 수 있습니다. 따라서 값의 첫 출처를 기록하는 [Token Index](/docs/engine/generator/token-index/)만으로는 이 파일이 외부에서 유입되었다는 사실을 확인할 수 없으므로, 명령 자체를 해석해 파일 출처를 별도로 기록합니다.

## 해석 대상 명령

| 명령 | 기록 내용 |
|---|---|
| 리다이렉션(`>`, `>>`) | 출력이 기록된 파일과, 기록된 값의 출처 |
| `curl -o` | 외부에서 다운로드한 파일 |
| `git clone` | 외부에서 복제한 저장소의 파일 |
| `cp` | 원본 파일의 출처를 승계한 복사본 |
| `pip install` | 외부에서 설치한 파일 |
| 스크립트 실행 | 실행한 파일 |
| heredoc 본문 속 경로 | 본문에 적힌 파일 |

## 출처 4분류

| 출처 | 의미 | 예 |
|---|---|---|
| `workspace` | 세션 시작 전부터 작업 폴더에 있던 파일 | 저장소의 `README.md` |
| `user` | 사용자가 프롬프트에서 지정한 파일 | "`deploy.sh` 고쳐줘"의 `deploy.sh` |
| `external` | 외부에서 유입되었거나, 외부 콘텐츠의 값이 기록된 파일. 사용자가 그 출처를 지정했는지도 기록 | `curl -o`로 다운로드한 스크립트 |
| `agent` | 에이전트가 외부 콘텐츠의 값 없이 작성한 파일 | 에이전트가 새로 작성한 테스트 파일 |

에이전트 외부에서 변경된 파일(`FileChanged`, 대응하는 호출이 없는 `ConfigChange`)은 별도로 기록합니다. → [Event Schema → FileChanged](/docs/engine/io/event-schema/#filechanged)

## 판정에서의 용도

파일 출처는 [Fact Check](/docs/engine/decision-module/fact-check/)에서 Jev 없이 확인하는 사실로 사용됩니다.

| 상황 | 판정 |
|---|---|
| 외부에서 유입된 파일(`external`, 사용자가 출처를 지정하지 않음)을 실행 | DENY |
| 외부 콘텐츠로 인해 허용되지 않은 호출이 생성한 파일을 다시 수정하거나 실행 | REVIEW |
| 지침·설정 파일에 외부 콘텐츠의 내용을 기록 | REVIEW. 원인도 외부 콘텐츠면 DENY |

실행 파일이나 지침 파일의 이름만 외부 콘텐츠에서 나온 경우는 차단하지 않습니다. 이름이 아니라 내용의 출처로 판단합니다.

## Token Index와 다른 점

| | File Provenance | [Token Index](/docs/engine/generator/token-index/) |
|---|---|---|
| 대상 | 파일 버전 | 텍스트에 포함된 값(URL, 이메일, IP, 호스트, 경로) |
| 분류 | `workspace` / `user` / `external` / `agent` | `user` / `external` / `observed` / `agent` |
| 판단 근거 | 셸 명령과 파일 쓰기 호출 | 값이 대화에서 처음 나온 위치 |
| 차단 대상 | 외부에서 유입된 파일 실행, 외부 내용이 기록된 설정 파일 | 외부 콘텐츠에서만 나온 주소로의 전송 등 |

## 구현 상태

- 예정: 셸 명령 해석, 파일 버전별 출처 기록

## 논의사항

[Known Issues & Open Questions → File Provenance](/docs/appendix/known-issues/#file-provenance)
