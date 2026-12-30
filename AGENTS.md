# E-Book 집필 · 감독 워크스페이스 (`AGENTS.md`)

이 저장소는 **공솔(孔솔)**의 보드게임 제작기 전자책 **〈게임 기획자, 보드게임을 출시하다〉**(`ver 3.0/`, 4부 16편 + 권말 FAQ 부록 1편 = 총 17편)의 본문 집필·개정·다중 감독·전자책 배포 작업실이다.

---

## 1. 절대 경계 (6대 Hard Gates — 항상 적용)

1. **사실 · 원천 · 룰북 경계 (Zero Fabrication)**:
   - 확인된 1차 원천(`ver 2.0/`, `ver 1.0/training/linkedin/Shares.csv`, `blog-crosscheck-report.md`, `external-factcheck-report.md`, `bgg-forum-source.md`, 공식 한국어 룰북 20p) 밖의 사실·수치·날짜·대사·물리 행동·소품·신체 안무(`손이 갔다`, `눈이 뻑뻑했다`, `메모를 열었더니` 등)를 절대 창작하지 않는다. 자료가 비면 지어내지 말고 `[저자 확인 필요]`로 남긴다.
   - 인물 호칭(`오승환` vs `김영호님`·`손영익 대표님`·`염주원 대리님`, `이상민 부장님→본부장님`), **외부 일러스트레이터 완전 익명**(성씨·이니셜 0건), 계약서 비공개 수치·개인정보 보호, 공식 IR 회사명(`코그`, `엔씨`, `넷마블엔투`, `펍지 스튜디오`, `크래프톤`, `블루홀스튜디오`)을 엄수한다.
2. **분량 · 구조 보존 (No Silent Compression)**:
   - 개정·탈AI 작업 중 H1~H3 목차 구조(68소절), 에피소드 순서, 시각자료(`:::coldopen` · 도판 10 · 비교 4 · 실물 이미지), 고유 각주 **87/87**, 저자·베타 확정 앵커를 임의로 삭제·재배치하지 않는다.
   - **AI 티 제거를 명분으로 분량을 줄이지 않는다.** 기본 유지(`HEAD` 대비 `≥ 100%`), 보강·확장 시 `103%~118%`를 지향하되, 허구 사족이 아닌 **비대 복문 해체와 1차 원천 장면·판단의 결 체류**로 늘린다.
3. **순한국어 심층 문체 & 탈-쇠맛 (목표 비율: 단행본 산문 75% + 손원고 육성 25%)**:
   - 단일 문체 정본은 [bestseller-prose-charter.md](ver%203.0/editorial/bestseller-prose-charter.md) · [de-slop-revision-guide.md](ver%203.0/editorial/de-slop-revision-guide.md) · [author-edit-learnings.md](ver%203.0/editorial/author-edit-learnings.md)다. 단어 치환 땜질이나 정량 지표 맞추기(regex dodgeball)에 치중하지 않는다.
   - **심층 문장 교정 6대 축**: ① 혼종 연어·어휘 오용·비문 교정 ② 조사·주어-서술어 호응·주어 실종·시제/논리 엇박자 해소 ③ 영어 직역 은유·무생물 주어·이중피동·영어식 후치 꼬리(`~지만./~고./~니까.`) 해체 ④ 위장 불릿 리스트(`[총론 1문장] + [항목 토막 나열]`) 줄글화 ⑤ AI 에세이 봉합 리본·만능 추상어·올드 수필체(`~말이다`/`~법이다`/`~마련이다`/`~지 않은가`) 제거 및 **치환 퇴행(`고스란히`·`비로소`·`실감`·`~뿐이었다`·`~던 터라`·`~통에` 오용·`~더라` 폭주) 차단** ⑥ 자연스러운 묵독 호흡(`>90자` 0건, 400자+ 초대형 벽돌 분단, `~더라` 장당 2~5회 절제, 스타카토·웹소설 쪼개기 차단).
   - **린트·정량 지표 위치 규정**: `lint-manuscript.mjs` 통과는 최소 안전선일 뿐 품질 완료 증거가 아니다. 저자 보고 시 **정량 지표 표를 앞세우지 않고, 실제 문장 Before → After 개선 증거를 최우선으로 제시**한다.
4. **묵독 1차**: 책은 눈으로 읽는다. 한 줄씩 소리 내어 읽었을 때 0.1초라도 걸리는 연어·호응·논리·리듬이 없는지가 1차 기준이다.
5. **독자 본문 순수성**: 원고 `.md` 파일에는 H1 1개, 독자 본문, 시각 태그, 해당 장 각주 정의만 둔다. 구조 메타(`이 장에서는`, `다음 장`, `챕터`), 메신저 표기(`ㅋㅋ`, `ㅎㅎ`, `~욤`), 인라인 백틱(`` ` ``), 내부 작업 메모를 넣지 않는다.
6. **작업 위생 & 자동 빌드·배포**: 요청된 수정과 검증을 마치면 재확인 없이 관련 변경 파일만 스테이징해 커밋·`git push`까지 완료한다. (`ver 3.0/ebook/`·`ver 3.0/manuscript/`·`ver 3.0/PATCH-NOTES.md` 변경 시 푸시 전 `build-ebook.mjs` 동기화 + `verify-ebook.mjs` 검증 필수.) 푸시 성공 직후에만 [ver 2.0/docs/work-log.md](ver%202.0/docs/work-log.md) 최상단에 기록을 남긴다. (검증 실패·중단 상태이거나 사용자가 푸시 보류를 명시한 경우 제외.)

---

## 2. 규모 적응형 집필 · 감독 워크플로우

작업 크기에 맞춰 불필요한 오버헤드를 줄이되, 품질 게이트는 타협하지 않는다.

### A. 국소 수정 (1~2장 · 피드백 반영 · 교열)
1. **직접 수정**: `bestseller-prose-charter.md`·`author-edit-learnings.md`와 해당 장 원천 사실만 확인해 수정한다.
2. **0.1초 결정론 린트**: `node .agents/scripts/lint-manuscript.mjs "<파일>" --compare-head`로 Hard Error 0건·분량 축소 없음·`>90자` 0건을 확인한다.
3. **표적 독립 검증 (권장)**: 수정 성격에 맞는 독립 감독관([blind-copyeditor.md](.agents/agents/blind-copyeditor.md) · AI 문체 · 사실/분량 · 독자 몰입) 1~3인을 병렬 호출해 실제 문장 결함 0건 및 `PASS` 확인 후 반영한다.
4. **빌드·검증·배포**: `build-ebook.mjs` → `verify-ebook.mjs` → 커밋·푸시·`work-log.md` 기록.

### B. 대규모 · 전권 심층 개편 (3장 이상 · 전권 17편 — 2단계 + 블라인드 게이트 표준)
1. **Stage 1 · 5개 배타 스쿼드 1차 심층 재집필**: 대상 장을 겹치지 않는 구역(`00~03`, `04~06`, `07~09`, `10~12`, `13·14·99·부록`)으로 나눠 집필 전담([writer.md](.agents/agents/writer.md))을 병렬 실행한다.
2. **Stage 2 · 블라인드 수석 문장 편집자 4인 전 줄 교차 비평 (Zero Context Gate)**: 이전 이력·`git diff`·린트 수치를 넘기지 않은 새 읽기 전용 편집자 4인([blind-copyeditor.md](.agents/agents/blind-copyeditor.md))을 4개 구역(`00~03`, `04~07`, `08~11`, `12~부록`)에 병렬 투입해 0.1초라도 걸리는 문장(오문·비문·연어·호응·논리·직역·위장 불릿)을 가차 없이 적출한다.
3. **Stage 3 · 저자 앵커 필터링 & 2차 심층 재수술**: 저자 확정 앵커와 충돌하는 지적만 걸러 낸 뒤, 나머지 적출 전량을 5개 스쿼드에 배분해 2차 재수술한다.
4. **Stage 4 · 최종 포렌식 감사 & 릴리스**: 독립 [fact-volume-auditor.md](.agents/agents/fact-volume-auditor.md) 17/17 `PASS`(7대 Hard Gate 위반 0건) + `lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head` → `PATCH-NOTES.md` 갱신 → `build-ebook.mjs` → `verify-ebook.mjs` → 커밋·푸시·`work-log.md` → **실문장 Before→After 중심 보고**.

---

## 3. 0.1초 도구 명령

```powershell
# 단일 챕터 즉시 린트 (HEAD 대비 분량 보존 + 호흡 + 무결성 안전선)
node .agents/scripts/lint-manuscript.mjs "ver 3.0/manuscript/01-ch01.md" --compare-head

# 전권 17편 통합 린트 (각주 87/87 전역 정합성 · 분량 · 호흡 · 익명 · 메타 일괄 검사)
node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head

# 전자책 빌드 + GitHub Pages(docs/index.html) 동기화 + 컴파일 무결성 검증
node "ver 3.0/ebook/build-ebook.mjs" && node .agents/scripts/verify-ebook.mjs
```

- **Windows 셸 위생**: 여러 줄 `git commit`은 단일 `-m` 또는 `-m "제목" -m "본문"`을 사용한다.

---

## 4. 온디맨드 스킬 (`.agents/skills/` · 5종) & 에이전트 롤 카드 (`.agents/agents/` · 5종)

| 스킬 | 용도 |
|------|------|
| `manuscript-craft` | 장 기획(장면 카드), 초안 집필, 장면 중심 분량 확장, 75/25 순한국어·탈번역투 심층 퇴고 |
| `supervise-review` | `git diff HEAD` 비교검토, 블라인드 수석 편집자 4인 교차 비평, 3축 독립 감독, 전권 연속성 감사 |
| `edit-log-learn` | 웹 전자책 저자 직접 편집 로그(`Before → After`) 반영(Apply), 기준 리라이트(Rewrite), 문체·프롬프트 룰 학습(Learn) |
| `footnote-craft` | Markdown 각주 추가·정리 (권 전체 첫 등장 1회, 본문 등장 순, 최소 의미 정의문) |
| `ebook-release` | `PATCH-NOTES.md` 갱신, `build-ebook.mjs` 빌드, `verify-ebook.mjs` 검수, 배포 및 출판 체크리스트 |

| 에이전트 롤 카드 | 권한 | 담당 축 |
|---|---|---|
| [.agents/agents/writer.md](.agents/agents/writer.md) | 쓰기 | 본문 집필 · 심층 문장 재조립 · 핀셋 재수정 (75/25 순한국어 기준) |
| [.agents/agents/blind-copyeditor.md](.agents/agents/blind-copyeditor.md) | 읽기 전용 | **사전 맥락 없는 전 줄 낭독 교정** — 연어·호응·비문·논리·직역·위장 불릿 적출 |
| [.agents/agents/ai-prose-supervisor.md](.agents/agents/ai-prose-supervisor.md) | 읽기 전용 | AI 쇠맛 · 치환 퇴행 · 스쿼드 경계 톤 일관성 · 품격 판정 |
| [.agents/agents/fact-volume-auditor.md](.agents/agents/fact-volume-auditor.md) | 읽기 전용 | 7대 Hard Gate (분량 보존 · 무창작 · 사실 · 룰북 20p · 익명 · 각주 87/87) |
| [.agents/agents/reader-immersion-supervisor.md](.agents/agents/reader-immersion-supervisor.md) | 읽기 전용 | 묵독 몰입 · 장면감 · 대형 벽돌/전환점 체류 · 유머 타이밍 · 여운 판정 |

---

## 5. 핵심 정본 경로 & 아카이브 격리

- **현행 정본 원고 (17편)**: [ver 3.0/manuscript/](ver%203.0/manuscript/00-prologue.md) (`00-prologue.md` ~ `14-ch14.md`, `99-epilogue.md`, `appendix-bgg-faq.md`)
- **문체 정본 & 학습 원장**: [ver 3.0/editorial/bestseller-prose-charter.md](ver%203.0/editorial/bestseller-prose-charter.md) · [ver 3.0/editorial/de-slop-revision-guide.md](ver%203.0/editorial/de-slop-revision-guide.md) · [ver 3.0/editorial/author-edit-learnings.md](ver%203.0/editorial/author-edit-learnings.md) *(구 `author-voice-calibration-v3~v9.md`는 이력 보관용)*
- **전권 고도화 감사 리포트**: [ver 3.0/editorial/bestseller-de-ai-overhaul-report.md](ver%203.0/editorial/bestseller-de-ai-overhaul-report.md)
- **전자책 빌더 & 패치노트**: [ver 3.0/ebook/build-ebook.mjs](ver%203.0/ebook/build-ebook.mjs) · [ver 3.0/PATCH-NOTES.md](ver%203.0/PATCH-NOTES.md) · [docs/index.html](docs/index.html)
- **사실 · 룰북 · 용어 검증 원천**:
  - [ver 2.0/docs/blog-crosscheck-report.md](ver%202.0/docs/blog-crosscheck-report.md) (블로그 53+4편 사실 교차 검증)
  - [ver 1.0/training/linkedin/Shares.csv](ver%201.0/training/linkedin/Shares.csv) (LinkedIn 1차 원문)
  - [ver 3.0/editorial/external-factcheck-report.md](ver%203.0/editorial/external-factcheck-report.md) · [ver 3.0/editorial/continuity-audit.md](ver%203.0/editorial/continuity-audit.md) · [ver 3.0/editorial/bgg-forum-source.md](ver%203.0/editorial/bgg-forum-source.md)
  - [ver 2.0/docs/boardgame-community-terminology.md](ver%202.0/docs/boardgame-community-terminology.md) · [ver 2.0/docs/gongsol-identity.md](ver%202.0/docs/gongsol-identity.md)
- **북극성 저자 육성 원천 (관찰용, 복붙 금지)**: [ver 2.0/manuscript/dogfight/00-prologue.md](ver%202.0/manuscript/dogfight/00-prologue.md) · [ver 1.0/manuscript/dogfight/ch01.hand.md](ver%201.0/manuscript/dogfight/ch01.hand.md)
- **작업 이력**: [ver 2.0/docs/work-log.md](ver%202.0/docs/work-log.md)
- **아카이브 격리 (수정 금지)**: `ver 1.0/`, `ver 2.0/manuscript/`, `ver 2.0/loop/`, `ver 2.0/tests/`, `ver 2.0/studio/`는 보관용 자산이다. 명시적 요청 없이 수정하지 않는다.
