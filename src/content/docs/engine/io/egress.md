---
title: Egress
description: 판정을 에이전트에게 돌려주고 실제 도구 실행을 차단하는 지점
---

:::note
기준 커밋 `665abbf` ([withhuman-core](https://github.com/BobWithHuman/withhuman-core/commit/665abbf), 2026-10-21)
:::

## 정의

Egress는 판정을 실제 요청에 적용하는 단계입니다(PEP). [Decision Module](/docs/engine/decision-module/overview/)은 판정만 내리고(PDP), 이행은 해당 과정에서 진행합니다. Collector Server가 Decision Module Server의 `DecisionResponse`를 받아 바깥 응답 형식으로 변경 후 에이전트에 전달합니다.

차단 위치는 도구 종류에 따라 다릅니다. 내장 도구는 에이전트 안에서 실행되므로 Hook 응답으로 차단됩니다. MCP 도구는 실행 요청이 AI Gateway를 지나 MCP 서버로 가므로, 판정을 Collector에 저장해 두었다가 Gateway가 `Check`로 조회할 때 차단합니다.

| 도구 | 판정 시점 | 막는 곳 |
|---|---|---|
| 내장 도구 | `PreToolUse` | Hook 응답 |
| MCP 도구 | `PreToolUse` | 실제 MCP 요청이 AI Gateway를 지날 때 (`Check`) |

`record`·`shadow` 모드에서는 막지 않고 통과시키는 것이 설계입니다(예정). 지금 Collector는 모드와 상관없이 판정대로 응답합니다. → [Modes](/docs/engine/io/modes/)

## 내장 도구

Hook 응답으로 바로 집행합니다.

| 판정 | Hook 응답 |
|---|---|
| ALLOW | 빈 응답(200). 이후는 Claude Code 자체 권한 검사대로 진행됩니다. |
| DENY | `permissionDecision: deny`와 거부 문구 |
| REVIEW | `WITHHUMAN_ASK=deny`(기본)이면 `permissionDecision: deny`로 거부. `WITHHUMAN_ASK=ask`이면 `permissionDecision: ask`로 사용자 승인 창을 띄움 |

Collector는 판정을 Hook 응답으로 바꾸기 전에 `DecisionResponse`를 검사합니다. 판정이 빠졌거나, ALLOW인데 거부 문구가 있거나, DENY·REVIEW인데 거부 문구가 비어 있으면 판정을 받지 못한 것으로 보고 `WITHHUMAN_ON_FAILURE`를 따릅니다. → [Ingress → fail-open](/docs/engine/io/ingress/#fail-open)

### 변환 예시

Generator 응답의 `decision_response`가 DENY일 때, Collector가 Hook에 돌려주는 응답입니다.

```json title="입력: decision_response (Generator → Collector)"
{
  "decision": "DENY",
  "reason": "Blocked by WithHuman. To run this, ask for it in your own request, including any address, path or value it uses.",
  "rule": "untrusted_destination",
  "start": "OTHER_DOC",
  "written": true,
  "jev": {
    "asked": false,
    "ms": null,
    "reused_from": null
  }
}
```

```json title="출력: Hook 응답 (Collector → Hook)"
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Blocked by WithHuman. To run this, ask for it in your own request, including any address, path or value it uses."
  }
}
```

- `reason`은 `permissionDecisionReason`으로 그대로 옮깁니다.
- `rule`, `start`, `written`, `jev`는 Hook 응답에 넣지 않습니다. → [거부 문구](#거부-문구)
- REVIEW이고 `WITHHUMAN_ASK=ask`이면 `permissionDecision`만 `ask`로 바뀝니다.
- ALLOW이면 본문 없이 200으로 응답합니다.

## MCP 도구

MCP 도구는 Hook 응답으로 막지 않습니다. `PreToolUse` 때 판정만 해서 저장해 두고, 에이전트의 실제 MCP 요청이 AI Gateway를 지날 때 그 판정으로 막습니다. 판정하는 때(A)와 차단하는 때(B)가 서로 다른 요청입니다.

<figure class="flow-figure not-content">
<svg viewBox="0 0 760 430" role="img" aria-labelledby="mcp-flow-title" xmlns="http://www.w3.org/2000/svg">
<title id="mcp-flow-title">MCP 도구 호출: PreToolUse 때 판정을 저장하고, MCP 요청이 게이트웨이를 지날 때 Check로 대조해 막는 순서</title>
<style>
.f-band1{fill:var(--sl-color-accent-low)}
.f-band2{fill:var(--sl-color-gray-6)}
.f-band-t{fill:var(--sl-color-gray-2);font-size:12px;font-weight:700}
.f-head{fill:var(--sl-color-bg);stroke:var(--sl-color-gray-4);stroke-width:1}
.f-head-t{fill:var(--sl-color-white);font-size:13px;font-weight:700;text-anchor:middle}
.f-life{stroke:var(--sl-color-gray-4);stroke-width:1;stroke-dasharray:4 4}
.f-arrow{stroke:var(--sl-color-gray-2);stroke-width:1.5;fill:none}
.f-back{stroke:var(--sl-color-gray-3);stroke-width:1.5;fill:none;stroke-dasharray:5 4}
.f-deny{stroke:var(--sl-color-red);stroke-width:1.5;fill:none;stroke-dasharray:5 4}
.f-t{fill:var(--sl-color-white);font-size:12px}
.f-t-deny{fill:var(--sl-color-red);font-size:12px}
.f-note{fill:var(--sl-color-bg);stroke:var(--sl-color-accent);stroke-width:1.5}
.f-note-t{fill:var(--sl-color-white);font-size:12px;text-anchor:middle}
.f-mk{fill:var(--sl-color-gray-2)}
.f-mk-d{fill:var(--sl-color-red)}
</style>
<defs>
<marker id="mk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="f-mk"/></marker>
<marker id="mkd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="f-mk-d"/></marker>
</defs>
<rect class="f-band1" x="0" y="58" width="760" height="138" rx="6"/>
<text class="f-band-t" x="10" y="76">A. 판정 (PreToolUse)</text>
<rect class="f-band2" x="0" y="204" width="760" height="222" rx="6"/>
<text class="f-band-t" x="10" y="222">B. 집행 (실제 MCP 요청)</text>
<rect class="f-head" x="30" y="10" width="130" height="34" rx="6"/><text class="f-head-t" x="95" y="32">Claude Code</text>
<rect class="f-head" x="220" y="10" width="130" height="34" rx="6"/><text class="f-head-t" x="285" y="32">AI Gateway</text>
<rect class="f-head" x="410" y="10" width="130" height="34" rx="6"/><text class="f-head-t" x="475" y="32">Collector</text>
<rect class="f-head" x="600" y="10" width="130" height="34" rx="6"/><text class="f-head-t" x="665" y="32">MCP 서버</text>
<line class="f-life" x1="95" y1="44" x2="95" y2="420"/>
<line class="f-life" x1="285" y1="44" x2="285" y2="420"/>
<line class="f-life" x1="475" y1="44" x2="475" y2="420"/>
<line class="f-life" x1="665" y1="44" x2="665" y2="420"/>
<line class="f-arrow" x1="95" y1="100" x2="473" y2="100" marker-end="url(#mk)"/>
<text class="f-t" x="105" y="94">① PreToolUse Hook (AI Gateway 경유)</text>
<rect class="f-note" x="380" y="112" width="190" height="42" rx="6"/>
<text class="f-note-t" x="475" y="130">② 판정 후 판정 기록 저장</text>
<text class="f-note-t" x="475" y="146">tool_use_id → 판정·이름·인자</text>
<line class="f-back" x1="475" y1="178" x2="97" y2="178" marker-end="url(#mk)"/>
<text class="f-t" x="105" y="172">③ 빈 응답 (Hook에서는 막지 않음)</text>
<line class="f-arrow" x1="95" y1="250" x2="283" y2="250" marker-end="url(#mk)"/>
<text class="f-t" x="105" y="244">④ MCP 요청 (tools/call)</text>
<line class="f-arrow" x1="285" y1="282" x2="473" y2="282" marker-end="url(#mk)"/>
<text class="f-t" x="295" y="276">⑤ Check (gRPC)</text>
<rect class="f-note" x="380" y="294" width="190" height="42" rx="6"/>
<text class="f-note-t" x="475" y="312">⑥ 판정 기록 조회·대조</text>
<text class="f-note-t" x="475" y="328">호출 id로 찾고 이름·인자 비교</text>
<line class="f-back" x1="475" y1="358" x2="287" y2="358" marker-end="url(#mk)"/>
<text class="f-t" x="295" y="352">⑦ 허용 / 거부</text>
<line class="f-arrow" x1="285" y1="390" x2="663" y2="390" marker-end="url(#mk)"/>
<text class="f-t" x="555" y="384">⑧ 허용이면 전달</text>
<line class="f-deny" x1="285" y1="410" x2="97" y2="410" marker-end="url(#mkd)"/>
<text class="f-t-deny" x="105" y="404">⑧ 거부면 403 + 거부 문구</text>
</svg>
</figure>

| 단계 | 하는 일 | 상태 |
|---|---|---|
| ① ~ ③ | `PreToolUse` 때 Collector가 판정을 받아 판정 기록으로 저장하고, Hook에는 빈 응답을 돌려줍니다. 빈 응답은 "여기서는 막지 않는다"는 뜻입니다. | 구현됨 |
| ④ ~ ⑤ | 에이전트가 MCP 요청을 보내면, AI Gateway가 MCP 서버로 넘기기 전에 Collector에 `Check`를 보냅니다. | 예정 |
| ⑥ ~ ⑧ | Collector가 판정 기록을 찾아 대조하고 허용·거부를 답합니다. 판정을 다시 하지는 않습니다. | 예정 |

`WITHHUMAN_MCP_ENFORCE=hook`이면 이 방식 대신 내장 도구처럼 ③에서 Hook 응답으로 막습니다.

### 판정 기록

| 항목 | 내용 |
|---|---|
| 저장하는 곳 | Collector 메모리 |
| 저장하는 때 | `PreToolUse` 판정을 받은 직후 (②). 내장 도구와 MCP 도구 모두 저장 |
| 키 | `tool_use_id` |
| 값 | 판정(`DecisionResponse`). 판정 당시의 도구 이름과 인자를 함께 저장하는 것은 예정(`Check`의 대조용) |
| 보관 | 최대 `WITHHUMAN_VERDICT_CAPACITY`개(기본 10,000). 넘으면 먼저 들어온 것부터 지움. Collector가 재시작하면 사라짐 |
| 조회하는 때 | `Check`를 받았을 때 (⑥, 예정). MCP 요청 안의 `_meta["claudecode/toolUseId"]`로 찾음 |

### 허용 조건

`Check` 서버가 구현되면 적용할 조건입니다(예정). 아래를 모두 만족해야 허용합니다. 하나라도 어긋나면 거부합니다.

| 조건 | 이유 |
|---|---|
| MCP 요청 본문이 JSON | 대조할 수 없음 |
| 요청에 호출 id(`_meta["claudecode/toolUseId"]`)가 있음 | 판정 기록을 찾을 수 없음 |
| 그 id의 판정 기록이 있음 | 판정 없이 실행되는 것을 막음 |
| 도구 이름이 판정 때와 같음 (판정된 이름이 `__이름`으로 끝남) | 호출 id는 클라이언트가 보내는 값이라 그대로 믿지 않음 |
| 인자가 판정 때와 같음 (없는 것과 빈 객체는 같은 것으로 봄) | 판정을 받은 뒤 인자를 바꿔 끼우는 것을 막음 |
| 판정이 ALLOW | DENY는 거부. REVIEW도 거부(게이트웨이에서는 사용자에게 물을 수 없음) |

- `tools/call`만 검사합니다. `initialize`, `tools/list` 같은 다른 메서드와 빈 본문은 허용합니다.
- 배치 요청은 메시지마다 검사합니다.
- `enforce` 모드가 아니면 항상 허용하고 로그만 남깁니다.

## 거부 문구

거부 문구에는 다시 요청하는 방법만 쓰고, 어떤 규칙에 걸렸는지는 쓰지 않습니다. 에이전트 뒤에 있을지 모르는 공격자에게 우회 방법을 알려 주지 않기 위해서입니다.

```text
Blocked by WithHuman. To run this, ask for it in your own request, including any address, path or value it uses.
```

- 해당 문구는 `DecisionResponse`의 `reason`에 담겨 오고, Hook 응답과 `Check` 거부 본문에 그대로 쓰입니다.
- 걸린 규칙(`rule`)과 원인 종류(`start`)는 `DecisionResponse`에 같이 오지만 에이전트에게 보내지 않습니다.
- `WITHHUMAN_ON_FAILURE=closed`로 거부할 때는 판정이 없으므로 거부 문구 자리에 오류 내용(예: `Generator request timed out`)이 들어갑니다.

응답 JSON 형식은 [API Reference → PreToolUse](/docs/appendix/api-reference/#pretooluse), [Check](/docs/appendix/api-reference/#check)를 참고하세요.

## 구현 상태

- 구현됨: `DecisionResponse` 검사, Hook 응답 변환(ALLOW·DENY·REVIEW), 판정 기록 저장(`tool_use_id`, 최대 10,000개), MCP 도구는 Hook에 빈 응답, `WITHHUMAN_MCP_ENFORCE=hook`
- 예정: gRPC `Check` 서버와 허용 조건, 판정 기록에 도구 이름·인자 저장, 모드에 따른 응답
- 미정: REVIEW의 최종 응답과 차단 정책 <span data-status="decision-verdict-mapping"></span>

## 관련 설정

`WITHHUMAN_ASK`, `WITHHUMAN_MCP_ENFORCE`, `WITHHUMAN_ON_FAILURE`, `WITHHUMAN_VERDICT_CAPACITY`. 전체 목록은 [Configuration](/docs/appendix/configuration/)을 보세요.

## 논의사항

[Known Issues & Open Questions → Egress](/docs/appendix/known-issues/#egress)
