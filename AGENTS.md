# E-Book 집필 · 감독 워크스페이스 (`AGENTS.md`)

**공솔(孔솔)**의 보드게임 제작기 전자책 **〈게임 기획자, 보드게임을 출시하다〉**(`ver 3.0/`, 4부 16편 + 권말 BGG FAQ 부록 1편 = 총 17편) 작업실이다.

---

## 1. 절대 가드레일 (Hard Gates)

1. **무창작 · 사실 · 룰북 경계 (Zero Fabrication)**:
   - 현행 원고(`HEAD`)와 1차 원천(`ver 2.0/docs/blog-crosscheck-report.md`, `ver 1.0/training/linkedin/Shares.csv`, `ver 3.0/editorial/external-factcheck-report.md`, `bgg-forum-source.md`, 공식 한국어 룰북 20p) 밖의 사실·수치·날짜·대사·소품·신체 안무를 창작하지 않는다. 자료가 비면 `[저자 확인 필요]`로 남긴다.
   - **익명 · 호칭 · 사명 · 기밀**: 외부 일러스트레이터 완전 익명(성씨·이니셜 0건), 인물 호칭 차이(`오승환` vs `김영호님`·`손영익 대표님`·`염주원 대리님`·`이상민 부장님→본부장님`), 계약 비공개 수치 0건, 공식 IR 사명(`코그`, `엔씨`, `넷마블엔투`, `펍지 스튜디오`, `크래프톤`, `블루홀스튜디오`) 엄수.
2. **분량 · 구조 · 앵커 보존**:
   - H1~H3 목차(68소절), 시각자료(`:::coldopen`·도판 10·비교 4·실물 이미지), 고유 각주 **87/87**, 저자·베타 확정 앵커를 임의로 삭제·재배치하지 않는다.
   - 개정 중 본문 분량을 줄이지 않는다(`HEAD` 대비 `≥ 100%`).
3. **문체 기준 & 보고 원칙**:
   - **목표 비율**: 담백한 순한국어 단행본 산문 **75%** + 저자 손원고([ch01.hand.md](ver%201.0/manuscript/dogfight/ch01.hand.md)) 육성 **25%**.
   - **본문 순수성**: 원고 `.md`에는 독자 본문·시각 태그·해당 장 각주만 둔다(인라인 백틱·구조 메타·메신저 표기·내부 메모 금지).
   - **정량 지표 착시 금지**: `lint-manuscript.mjs`는 최소 안전선일 뿐 품질 완료 증거가 아니다. 저자 보고는 정량 표 대신 **실제 문장 Before → After**를 최우선으로 제시한다.
4. **작업 위생 & 자동 배포**:
   - 수정·검증 완료 후 관련 파일만 스테이징해 커밋·`git push`한다(`ver 3.0/` 원고·빌더·패치노트 변경 시 `build-ebook.mjs` + `verify-ebook.mjs` 필수).
   - 푸시 성공 직후에만 [ver 2.0/docs/work-log.md](ver%202.0/docs/work-log.md) 최상단에 기록한다.
   - **아카이브 격리**: `ver 1.0/`, `ver 2.0/manuscript/`, `ver 2.0/loop/`, `ver 2.0/tests/`, `ver 2.0/studio/`는 명시적 요청 없이 수정하지 않는다.

---

## 2. 작업 규모별 실행 기준

- **국소 수정 (1~2장)**: 직접 수정 → `lint-manuscript.mjs` → (필요 시) [copyeditor.md](.agents/agents/copyeditor.md) / [fact-auditor.md](.agents/agents/fact-auditor.md) 점검 → 빌드·배포.
- **대규모 · 전권 퇴고 (3장 이상)**: 5개 배타 스쿼드(`00~03`, `04~06`, `07~09`, `10~12`, `13·14·99·부록`) 1차 심층 교정 → **사전 맥락 없는 블라인드 [copyeditor.md](.agents/agents/copyeditor.md) 4인 전 줄 교차 비평** → 저자 앵커 필터링 후 2차 재수술 → 독립 [fact-auditor.md](.agents/agents/fact-auditor.md) 17/17 `PASS` → 빌드·배포.

---

## 3. 도구 · 스킬 · 에이전트

```powershell
node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head
node "ver 3.0/ebook/build-ebook.mjs" && node .agents/scripts/verify-ebook.mjs
```

- **스킬 (4종)**: `manuscript-craft`(집필·심층 퇴고·각주) · `supervise-review`(비교검토·블라인드 교정·포렌식 감사) · `edit-log-learn`(저자 직접 편집 반영·학습) · `ebook-release`(패치노트·빌드·배포)
- **독립 게이트 에이전트 (2종, Read-Only)**: [.agents/agents/copyeditor.md](.agents/agents/copyeditor.md)(블라인드 수석 문장 편집자) · [.agents/agents/fact-auditor.md](.agents/agents/fact-auditor.md)(사실·룰북·분량 포렌식 감사관)
- **핵심 경로**: 원고 [ver 3.0/manuscript/](ver%203.0/manuscript/00-prologue.md) · 학습 원장 [author-edit-learnings.md](ver%203.0/editorial/author-edit-learnings.md) · 연속성 기준 [continuity-audit.md](ver%203.0/editorial/continuity-audit.md) · 빌더 [build-ebook.mjs](ver%203.0/ebook/build-ebook.mjs) · 패치노트 [PATCH-NOTES.md](ver%203.0/PATCH-NOTES.md)
