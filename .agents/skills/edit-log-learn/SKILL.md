---
name: edit-log-learn
description: >-
  웹 전자책의 저자 직접 편집 기능(Edit Mode)에서 수집·내보낸 Before→After 편집 로그(Markdown 패킷 또는 JSON)를
  처리해 ① 원고 직접 반영(Apply), ② 저자 수정본 기준 리라이트(Rewrite), ③ 문체 정본·에이전트 프롬프트 룰 학습(Learn)을
  수행한다. 사용자가 편집 로그, Edit Log, 직접 편집 반영, 수정본으로 룰 학습, 프롬프트 개선을 요청할 때 사용한다.
---

# 저자 직접 편집 로그 반영 · 리라이트 · 룰 학습 (`edit-log-learn`)

웹 전자책 저자 모드(`?review=1` / `Alt+Shift+R` → `직접 편집` 탭, 또는 `Alt+Shift+E`)에서 저자가 페이지 문구를 직접 고쳐 모은 **`Before → After` + 태그 + 범위 + 한 줄 의도** 기록을 받아, 단순 패치를 넘어 **에이전트 문체 정본과 집필·검수 프롬프트의 지속적 개선 루프**로 연결하는 스킬이다.

---

## 0. 입력 형식 파싱

입력이 아래 둘 중 어느 형태든 먼저 항목 리스트로 정규화한다:
1. **Markdown 패킷**: `# 저자 직접 편집 로그 (Edit Log → Agent)`로 시작하는 복사 텍스트 (작업 모드, 파일/PID, Before, After, 태그, 범위, 수정 의도 포함)
2. **JSON 파일**: `schema: "ebook-author-edit-log/v1"` 형식의 `.json` 파일 경로 또는 본문

항목마다 태그와 범위를 보고 실행 트랙을 자동 분류한다:
- **Track A (직접 반영)**: `직접 반영` 태그 포함 또는 작업 모드가 `apply` / `combo`
- **Track B (기준 삼아 리라이트)**: `리라이트 기준` 태그 또는 범위가 `이 장 전체 톤`, 또는 작업 모드가 `rewrite`
- **Track C (룰·프롬프트 학습)**: `룰 학습용` 태그 또는 범위가 `전권 룰·프롬프트`, 또는 작업 모드가 `learn` / `combo` (동일 유형 수정이 2건 이상 반복될 때도 Track C 후보로 자동 승격)

---

## 1. Track A — 원고 직접 반영 (Apply)

1. **정밀 위치 대조 (Silent Overwrite 금지)**:
   - 각 항목의 `파일` (`ver 3.0/manuscript/<slug>.md` 또는 표지 `ver 3.0/ebook/build-ebook.mjs`)을 열고 `Before` 원문이 현재 파일에 **정확히 일치**하는지 확인한다.
   - 이미 다른 개정으로 원문이 바뀌어 불일치하는 항목은 임의로 덮어쓰지 않고, 현재 원문과 저자 `After`를 나란히 보고해 확인을 받는다.
2. **6대 Hard Gate 점검**:
   - 각주 토큰(`[^id]`)이 `Before`에 있었는데 `After`에서 실수로 빠졌다면 저자 의도를 확인하거나 보존한다.
   - 인라인 백틱, 메신저 표기, 구조 메타가 섞이지 않았는지 확인하고, 표지 수정이 포함된 경우 `build-ebook.mjs`의 해당 `#view-cover` `data-pid` 요소에 반영한다.
   - 사실·수치·호칭·익명성 경계에 충돌이 없는지 확인한다(저자가 직접 넣은 새 사실은 1차 저자 증언으로 존중하되, 연대기·다른 장과 모순되면 즉시 알린다).
3. **린트 검증**:
   ```powershell
   node .agents/scripts/lint-manuscript.mjs "<수정한_파일>" --compare-head
   ```
   Hard Error 0건 및 각주 무결성을 확인한다. (저자가 직접 줄인 핀셋 수정으로 분량이 소폭 줄어든 경우에는 린트 수치를 투명하게 보고한다.)

---

## 2. Track B — 저자 수정본 기준 리라이트 (Rewrite)

1. **Few-Shot 톤 기준 추출**:
   - 저자가 직접 고친 `Before → After` 쌍에서 **실측 특징**을 먼저 뽑는다:
     - 문장 길이 변화(압축/분리 방향), 어미 결(단정 과거 vs 현재 판단/유보), 제거된 추상어·번역투, 유지·강화된 건조한 위트.
2. **대상 절/장 리라이트**:
   - `manuscript-craft` 스킬과 [bestseller-prose-charter.md](../../../ver%203.0/editorial/bestseller-prose-charter.md)를 따르되, 방금 추출한 **저자 직접 수정 사례를 최우선 톤 앵커**로 삼아 대상 절·장을 다듬는다.
   - 1차 원천 밖 사실 창작 금지, `HEAD` 대비 분량 보존(`≥ 100%`), `>90자` 복문 0건, 각주·시각자료 보존을 준수한다.
3. **검증**:
   - `lint-manuscript.mjs` 실행 후, 범위가 1개 장 이상이면 `supervise-review`의 `ai-prose-supervisor`로 교차 확인한다.

---

## 3. Track C — 룰·프롬프트 학습 (Learn & Distill)

단순 오타나 특정 문맥에서만 성립하는 1회성 수정을 룰로 과적합시키지 않도록 **시그널 vs 노이즈 필터**를 거친다.

### 3-1. 4축 패턴 클러스터링
모든 `Before → After` 쌍과 `수정 의도` 메모를 아래 4개 축으로 분류한다:
1. **어휘 · AI 쇠맛 축**: 반복적으로 삭제·교체된 추상어, 번역투, 과장 비유, AI 상투어
2. **문장 호흡 · 리듬 축**: 끊어 읽기 방식, 복문 해체 패턴, 단문·중문 교차 습관
3. **저자 육성 · 태도 축**: 공솔 특유의 어미, 유보·자조·건조한 위트, 거리감 유지 방식
4. **정보 · 장면 밀도 축**: 요약 대신 남긴 구체 사실, 불필요한 해설 꼬리 제거 방식

### 3-2. 승격 필터 (과적합·룰 비대화 방지)
- **승격 대상(Signal)**:
  - 유사한 교정이 **2회 이상 반복**되었거나,
  - 저자가 **`룰 학습용` 태그** 또는 **`전권 룰·프롬프트` 범위**로 명시했거나,
  - 기존 [author-edit-learnings.md](../../../ver%203.0/editorial/author-edit-learnings.md)의 과거 기록과 합쳐 반복 패턴이 확인된 항목.
- **보류/제외 대상(Noise)**:
  - 해당 문단 고유 사실 오기, 1회성 오탈자, 다른 장에 일반화할 수 없는 국소 표현 변경.

### 3-3. 개선안 보고 및 승인 후 정본 반영
규칙 승격 후보가 도출되면 **바로 프롬프트를 덮어쓰지 않고** 먼저 아래 표로 제시한 뒤 `ask_question`(복수 선택)으로 반영할 항목을 확정받는다:

| # | 추출된 패턴 (4축) | 근거 (`Before → After`) | 반영 대상 파일 | 추가·보강할 규칙 / Few-Shot |
|---|---|---|---|---|

승인된 항목만 아래 정본에 최소·정밀하게 반영한다:
- **문체 원칙 & Few-Shot 사례**: [ver 3.0/editorial/bestseller-prose-charter.md](../../../ver%203.0/editorial/bestseller-prose-charter.md)
- **AI 쇠맛 금지·치환 패턴**: [ver 3.0/editorial/de-slop-revision-guide.md](../../../ver%203.0/editorial/de-slop-revision-guide.md)
- **집필·검수 에이전트 프롬프트**: [.agents/agents/writer.md](../../agents/writer.md) · [.agents/agents/ai-prose-supervisor.md](../../agents/ai-prose-supervisor.md)
- **누적 학습 원장 기록**: [ver 3.0/editorial/author-edit-learnings.md](../../../ver%203.0/editorial/author-edit-learnings.md)에 회차·날짜·반영 ID·승격 규칙을 기록해 중복 학습을 방지한다.

---

## 4. 마무리 동기화

1. 원고(`.md`)나 표지(`build-ebook.mjs`)가 수정되었다면 반드시 빌드·검증한다:
   ```powershell
   node "ver 3.0/ebook/build-ebook.mjs" && node .agents/scripts/verify-ebook.mjs
   ```
2. 처리 완료된 항목 ID 목록을 정리해 저자가 웹 `편집함`(또는 Google 시트 `편집로그` 탭)에서 상태를 `직접반영완료` / `학습완료`로 쉽게 갱신할 수 있게 안내한다.
