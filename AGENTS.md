# E-Book 집필 워크스페이스 (AGENTS.md)

이 저장소는 **공솔(孔솔)**의 제작기형 전자책 본문을 빠르게 쓰고 다듬는 작업실이다.
지금 최우선 목표는 **전자책 본문 완성도와 집필 이터레이션 속도**다. 출판(EPUB/PDF 렌더링·표지·상세페이지·ARC)과 과거 헤드리스 자동화 테스트는 본문을 마친 뒤 다룬다.

## 절대 경계 (항상 적용)

1. **사실 경계 (Hard Gate)**: 확인된 원고·메모·검증 자료 밖의 사실, 수치, 날짜, 장면, 타인 발언, 성과를 만들지 않는다. 자료가 비면 지어내지 말고 비었다고 적는다.
2. **공솔 말맛 P0 + 보호선(Protect-List)**: 문장·말맛이 구조·각주·표기보다 먼저다. 번역투와 AI 상투어("단순한 A가 아니라 B", 1문장 토막 단락 연타, 교훈 결말, 3인칭 평론 어조)는 걷어내되, 저자 고유 리듬(`일단·근데·사실·어차피`, **3~5문장 묵직한 산문 블록과 성찰 호흡**, 민망함을 덮지 않는 솔직함, 현장 업계어, 의도적 시제 혼합)은 평탄화하지 않는다.
3. **한국어 네이티브 사고**: 설계·메모·프롬프트·본문 모두 처음부터 한국어로 생각하고 쓴다. 영어식 추상명사 주어와 번역투를 피한다.
4. **묵독 1차**: 책은 눈으로 읽는다. 머릿속에서 되뇌었을 때 주어·인과·장면이 바로 서는지가 1차 기준이고, 소리 내어 읽기는 보조다.
5. **독자 본문 순수성**: 원고 파일에는 H1 하나, 독자 본문, 필요한 각주 정의만 둔다. `이 장에서는`, `다음 장`, `챕터` 같은 구조 메타와 `ㅋㅋ·ㅎㅎ·~욤` 메신저 표기, 내부 작업 메모를 넣지 않는다.

## 고속 본문 이터레이션 루프

거대한 직렬 파이프라인 대신 **작고 빠른 3단계 루프**로 돌린다. 버전 관리와 롤백은 Git에 맡긴다.

1. **집필 / 개정**: 해당 장의 사실·목표만 확인하고 원고를 직접 수정한다.
2. **독립 비평 1회 (선택·권장)**: 새 컨텍스트의 독립 서브에이전트([.agents/agents/critic.md](.agents/agents/critic.md))로 묵독·말맛·AI 티·사실 보존을 점검하고 영향이 큰 1~3개만 반영한다.
3. **0.1초 린트**: 수정 직후 아래 결정론 검사를 돌려 각주·메타·AI 신호·분량을 즉시 확인한다.

## 0.1초 도구 명령

```powershell
# 단일 챕터 즉시 린트
node .agents/scripts/lint-manuscript.mjs "ver 2.0/manuscript/도그파이트_2/01-ch01.md"

# 권 전체 린트 (권 단위 각주 중복·순서·AI 신호·분량 편차 포함)
node .agents/scripts/lint-manuscript.mjs --dir "ver 2.0/manuscript/도그파이트_2"

# 연속성 원장(분량표·각주 레지스트리) 자동 동기화
node .agents/scripts/sync-ledger.mjs --dir "ver 2.0/manuscript/도그파이트_2"
```

## 온디맨드 스킬 (`.agents/skills/`)

필요한 작업에 맞는 스킬만 꺼내 쓴다. (세부 절차는 각 `SKILL.md`에 둔다.)

| 작업 | 스킬 | 용도 |
|------|------|------|
| 장 기획·재배치 | `chapter-plan` | 1페이지 장면 카드, 앞뒤 인계, 사실 경계 고정 |
| 초안 집필·보강 | `draft-chapter` | 메모/사실 기반 한국어 네이티브 초안·확장 |
| 말맛 퇴고·탈AI | `voice-polish` | 보호선 잠금 + 한국어 AI-slop 7대 패턴 표적 제거 |
| 비교검토·비평 | `compare-review` | `git diff HEAD` 대조, 묵독 1차 리뷰, 독립 비평 |
| 권 전체 감사 | `book-continuity` | 연대기·용어·각주·분량 편차 병렬 감사 + 원장 갱신 |
| 각주 작성·정리 | `footnote-craft` | 권 전체 첫 등장 1회, 본문 등장 순, 최소 의미 정의문 |
| 출판 준비(후순위) | `publish-later` | 본문 완성 후 판면·Studio·출판 패키지·베타 검수 |

## 핵심 정본 경로

- **현행 작업 루트**: [ver 2.0/AGENTS.md](ver%202.0/AGENTS.md) (`ver 1.0/`은 아카이브, 수정 금지)
- **북극성 원고(음성·호흡 앵커)**: [00-prologue.md](ver%202.0/manuscript/dogfight/00-prologue.md) (문장 복붙 금지, 판단 순서·온도만 관찰)
- **전권 목차·문단 마스터 설계**: [master-blueprint.md](ver%202.0/docs/master-blueprint.md) (4부 16편 목차, 독자 경로, 장별 소절·문단 블록 설계)
- **살아있는 연속성 원장**: [book-ledger.md](ver%202.0/docs/book-ledger.md)
- **저자 아이덴티티**: [gongsol-identity.md](ver%202.0/docs/gongsol-identity.md)
- **사실 교차 검증**: [blog-crosscheck-report.md](ver%202.0/docs/blog-crosscheck-report.md)
- **보드게임 용어집**: [boardgame-community-terminology.md](ver%202.0/docs/boardgame-community-terminology.md)
- **디지털북 레퍼런스 분석**: [editorial-reference-analysis.md](ver%202.0/docs/editorial-reference-analysis.md) (채택할 문단 호흡·정정의 궤적·수미상관 마감 vs 차단할 3인칭 칼럼 어조)
- **리메이크 아키텍처**: [remake-architecture.md](ver%202.0/docs/remake-architecture.md)

## 작업 위생

- **작업 완료 시 자동 커밋·푸시**: 요청된 수정과 검증(빌드·린트·동작 확인)을 마치면 사용자에게 재확인하지 않고 바로 관련 변경 파일만 스테이징해 커밋·`git push`까지 완료한다. (`ver 3.0/ebook/`·`ver 3.0/manuscript/`·`ver 3.0/PATCH-NOTES.md` 변경 시에는 푸시 전 `node "ver 3.0/ebook/build-ebook.mjs"`로 `ver 3.0/ebook/index.html`과 `docs/index.html` 동기화 포함.) 단, 검증 실패·작업 중단 상태이거나 사용자가 푸시 보류를 명시한 경우에는 푸시하지 않는다.
- **Windows 셸**: 여러 줄 `git commit`은 단일 `-m` 또는 `-m "제목" -m "본문"`을 써서 재시도를 줄인다.
- **푸시 후 작업 기록**: `git push`가 성공한 직후에만 [ver 2.0/docs/work-log.md](ver%202.0/docs/work-log.md) 상단(`<!-- 아래에 최신 항목부터 추가 -->` 바로 아래)에 날짜·브랜치·커밋 해시·한 줄 요약·변경 요약을 남긴다.
- **레거시 격리**: `ver 2.0/loop/`, `ver 2.0/tests/`, `ver 2.0/studio/`는 보관용·후순위 자산이다. 사용자가 명시적으로 요청하지 않는 한 본문 작업 중 건드리지 않는다.
