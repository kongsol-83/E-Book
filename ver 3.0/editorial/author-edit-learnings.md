# 저자 직접 편집 · 워크플로우 학습 원장 (`author-edit-learnings.md`)

웹 전자책 저자 전용 `직접 편집(Edit Mode)`과 대화 중 저자 피드백·작업 회고에서 도출된 교훈 중, **1회성 수정을 걸러내고 문체 정본·에이전트 프롬프트·워크플로우에 승격한 규칙과 Few-Shot 사례**를 회차별로 누적 기록하는 원장이다.

- **처리 절차 정본**: [.agents/skills/edit-log-learn/SKILL.md](../../.agents/skills/edit-log-learn/SKILL.md)
- **반영 대상 정본**:
  - [AGENTS.md](../../AGENTS.md) (최상위 경계 · 2단계 심층 교정 워크플로우)
  - [bestseller-prose-charter.md](bestseller-prose-charter.md) · [de-slop-revision-guide.md](de-slop-revision-guide.md) (문체 정본)
  - [.agents/agents/writer.md](../../.agents/agents/writer.md) · [.agents/agents/blind-copyeditor.md](../../.agents/agents/blind-copyeditor.md) · [.agents/agents/ai-prose-supervisor.md](../../.agents/agents/ai-prose-supervisor.md) (집필·블라인드 교정·감독 프롬프트)
  - [.agents/skills/manuscript-craft/SKILL.md](../../.agents/skills/manuscript-craft/SKILL.md) · [.agents/skills/supervise-review/SKILL.md](../../.agents/skills/supervise-review/SKILL.md) · [.agents/scripts/lint-manuscript.mjs](../../.agents/scripts/lint-manuscript.mjs)

---

## 승격 기준

1. **반복 시그널 / 저자 명시 방향**: 유사한 교정이 2건 이상 누적되었거나, 저자가 작업 방향·룰 학습을 명시한 원칙만 승격한다.
2. **비대화 방지**: 기존 규칙과 중복되는 사례는 새 규칙을 늘리지 않고 기존 항목의 Few-Shot 근거만 보강한다.
3. **추적성**: 매 회차마다 원천(`ed_...` 또는 릴리스 커밋)과 수정한 정본 파일을 기록해 중복 학습을 막는다.

---

## 회차별 학습 기록

### Round 01 · 2026-12-30 · `v1.7.0 → v1.8.0` 심층 문장 교정 & 블라인드 수석 편집자 게이트 확립
- **원천**: `v1.6.1 → v1.7.0(7afec10) → v1.8.0(89feb4d)` 저자 피드백(“정량 지표는 참고일 뿐 잘했다는 증거가 아니다. 문장 변화 자체가 깊이감 있게 파고들어야 한다”) 및 블라인드 수석 편집자 4인 전 줄 교차 비평(248건 적출 · 247건 반영)
- **승격된 핵심 원칙 5종**:
  1. **[원칙: 정량 지표 착시 탈피 & 실문장 우선 보고]**
     - 린트 `Hard 0 / Soft 0`, 평균 문장, 패턴 카운트 감소는 **최소 안전선**일 뿐 문장 품질의 증거가 아니다. 보고 시 정량 표를 앞세우지 않고 실제 문장 Before → After 개선 증거를 최우선으로 제시한다.
  2. **[문체 비율: 75% 담백한 순한국어 단행본 산문 + 25% `ch01.hand.md` 육성]**
     - `~더라` 기계 남발(장당 7~13회)로 구어체를 흉내 내지 않고 장당 2~5회로 절제한다. 대신 사람 주어·능동 동사, 솔직한 속마음, 자기 정정 꺾임, 건조한 자조로 저자 육성을 구현한다.
  3. **[심층 문장 교정 6대 축 승격]**
     - ① 혼종 연어·어휘 오용·비문(`각오를 마치다`, `감이 섰다`, `딴판 같은`, `가족 단위 신작`, `서면 작가 인터뷰`, `이름값답게`, `~부터 먼저`)
     - ② 조사·주어-서술어 호응 오류·주어 실종·시제 튐(`커터칼을 어디 뒀는지 보이지 않아`, `일행과 물품이 실렸고`, `초심자가 ~ 기분부터 든다`, `세 상자마다`)
     - ③ 사실·공간·시점·목적어 미세 엇박자(`영문을 옮겨 보냈다`, `빈칸 안에 표기가 적혀`, `포토샵을 켜고`, `헥스를 옮기다`, 3위 `순위표 한가운데`, `영 남 얘기 같지가 않았다`, 캡션-본문 레이어 역전)
     - ④ 영어 직역 은유·무생물 주어·이중피동·후치 꼬리(`뼈대는 조금도 다치지 않고`, `함께 자라고 있었다`, `아낀 값을 테이블에서 치른 거다`, `내 통제 밖이다`, `큰 엔진`, `덜 비싼 방식`, `질의응답을 열다`)
     - ⑤ 위장 불릿 리스트(`[총론 1문장] + [첫 번째~네 번째 / 항목 토막 나열]`) 줄글화
     - ⑥ AI 에세이 리본 제거 및 **치환 퇴행 차단**(접착어를 빼려다 `고스란히`·`비로소`·`실감`·`~뿐이었다`·`~던 터라/터였다`·`~말이다`·`~통에(긍정 오용)`·`어수선한 바람에`를 새로 끌어들이지 않음)
  4. **[워크플로우: 2단계 심층 교정 + 사전 정보 없는 블라인드 수석 편집자 게이트]**
     - `git diff`만 보며 관대하게 `PASS`를 찍는 확증 편향을 끊기 위해, 1차 심층 재집필 직후 **이전 이력·린트를 전혀 모르는 블라인드 수석 편집자(`blind-copyeditor.md`) 4인**이 전 줄을 낭독 적출하고, 저자 앵커 필터링 후 2차 재수술을 거친 뒤 포렌식 사실·분량 감사(`17/17 PASS`)로 마감한다.
  5. **[결정론 안전선 보강]**
     - `lint-manuscript.mjs`에 오탐 0% 수준의 기계적 퇴행 패턴(`~말이다`, `~부터 먼저`, `이중피동 건너뛰어지`, `~던 터라/터였다`, `고스란히`, `비로소`, `~여 명쯤`, `꼬박 ~쯤`)만 경량 추가해 재유입을 자동 차단한다.
- **반영 파일**: `AGENTS.md`, `.agents/agents/blind-copyeditor.md`(신설), `.agents/agents/writer.md`, `.agents/agents/ai-prose-supervisor.md`, `.agents/skills/manuscript-craft/SKILL.md`, `.agents/skills/manuscript-craft/references/prose-patterns.md`, `.agents/skills/supervise-review/SKILL.md`, `.agents/scripts/lint-manuscript.mjs`
