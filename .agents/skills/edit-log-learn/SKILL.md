---
name: edit-log-learn
description: >-
  웹 전자책 저자 직접 편집(Edit Mode)에서 내보낸 Before→After 편집 로그(Markdown 패킷 또는 JSON)를
  처리해 ① 원고 직접 반영(Apply), ② 수정본 기준 리라이트(Rewrite), ③ 정본·룰 학습(Learn)을 수행한다.
  사용자가 편집 로그, Edit Log, 직접 편집 반영, 수정본으로 룰 학습, 프롬프트 개선을 요청할 때 사용한다.
---

# 저자 직접 편집 로그 반영 · 리라이트 · 학습 (`edit-log-learn`)

웹 전자책 저자 모드(`?review=1` / `Alt+Shift+E`)에서 수집한 Markdown 패킷 또는 `ebook-author-edit-log/v1` JSON을 태그·범위에 따라 3개 트랙으로 처리한다.

## 1. Track A — 원고 직접 반영 (`직접 반영` / `apply` / `combo`)
- 대상 파일(`ver 3.0/manuscript/<slug>.md` 또는 표지 `build-ebook.mjs`)에서 `Before` 원문과 정확히 일치하는지 확인한다. 불일치하면 임의로 덮어쓰지 않고 현재 원문과 나란히 보고한다.
- 각주 토큰(`[^id]`) 누락, Hard Gate 위반, 연대기 충돌 여부를 확인한 뒤 반영하고 `lint-manuscript.mjs`로 안전선을 확인한다.

## 2. Track B — 저자 수정본 기준 리라이트 (`리라이트 기준` / `이 장 전체 톤` / `rewrite`)
- 저자 `Before → After` 쌍에서 문장 호흡·어미·어휘 결을 추출해 최우선 톤 앵커로 삼고, `manuscript-craft` 기준으로 대상 절/장을 다듬는다(무창작 · `HEAD` 대비 `≥ 100%` 보존).

## 3. Track C — 정본·룰 학습 (`룰 학습용` / `전권 룰·프롬프트` / `learn` / `combo`)
- **과적합·비대화 방지**: 1회성 오타·국소 문맥 수정(Noise)은 제외하고, **2회 이상 반복**되었거나 저자가 **룰 학습용**으로 명시한 패턴(Signal)만 승격 후보로 추린다.
- 승인 없이 정본을 덮어쓰지 않고 표(`패턴 | 근거 | 반영 대상 | 변경안`)로 제안해 `ask_question`으로 확정받은 뒤, 최소 분량으로 [author-edit-learnings.md](../../../ver%203.0/editorial/author-edit-learnings.md) 및 필요한 최소 파일([AGENTS.md](../../../AGENTS.md), [copyeditor.md](../../agents/copyeditor.md))에만 반영한다.

## 4. 마무리
- 원고·표지가 바뀌었으면 `node "ver 3.0/ebook/build-ebook.mjs" && node .agents/scripts/verify-ebook.mjs` 실행 후 처리 완료 ID 목록을 안내한다.
