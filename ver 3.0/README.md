# 〈게임 기획자, 보드게임으로 출시하다〉

> **14년 차 기획자의 〈도그파이트: 1917〉 아날로그 프로덕션**
> 지은이: 공솔 (孔솔) · 4부 16편 + 권말 BGG FAQ 부록 1편 (총 17편) · 67소절(FAQ 14문) · **136개 각주** · **총 118,844자 (공백 제외 90,149자)**

`ver 3.0/`은 네이버 블로그 제작기 53+4편, LinkedIn 2026년 11월 최신 게시물까지 포함한 1차 원문, BGG 포럼 디자이너 댓글 44건, 로컬 1차 제작 자료, 그리고 **〈도그파이트: 1917〉 공식 한국어 룰북(20p)**을 전수 대조해 팩트·품격을 잠근 뒤, 딱딱한 `~한다/~난다` 기사문 호흡을 걷어내고 저자 본연의 편안한 제작기·에세이 문체와 부드러운 목차로 완성한 **v8 최종 정본**입니다. 4개 병렬 독립 비평가(`v8-essay-critic`: Gate A 이진 P0 0건 + Gate B 6축 95점 이상)를 **17/17 전원 PASS(평균 97.8 / 100, 최저 96 / 최고 99, 과락 0건)**로 통과했으며, v8 확장 린트 역시 **Hard 0 / Soft 0** 상태입니다.

*(기존 `ver 1.0/` 및 `ver 2.0/` 자산은 수정하지 않고 보존했습니다.)*

---

## 1. 핵심 산출물 구조

| 경로 | 설명 |
|---|---|
| [ebook/index.html](ebook/index.html) | **완성형 단일 오프라인 전자책 (797.3 KB)** — Modern Sans-Serif(Pretendard / Noto Sans KR 기본 + Hahmlet 명조 토글), v8 확정 4부 16편 + 권말 FAQ 부록(14문 14답), 67소절, 4종 읽는 경로, 좌측 목차·전권 검색, **136개 인라인 각주 팝오버** + 하단 접이식 각주 패널, 짧은 URL 해시 라우팅(`#prologue`, `#ch01`~`#ch14`, `#epilogue`, `#faq`), Light/Sepia/Dark 3테마, PDF 인쇄 대응 |
| [../docs/index.html](../docs/index.html) | **GitHub Pages 배포 정본** (`https://kongsol-83.github.io/E-Book/`) — `build-ebook.mjs` 실행 시 `docs/.nojekyll`과 함께 자동 동기화(완성본 HTML만 격리 서빙) |
| [ebook/build-ebook.mjs](ebook/build-ebook.mjs) | `ver 3.0/manuscript/*.md` 원고를 수정한 뒤 `ebook/index.html`과 `docs/index.html`을 0.1초 만에 동시 재생성하는 자동 빌더 |
| [ebook/feedback-apps-script.gs](ebook/feedback-apps-script.gs) | 베타리더 드래그 코멘트 수집 및 저자 전용 리뷰 API(`REVIEW_KEY` 인증)용 Google Apps Script 정본 |
| [editorial/author-voice-calibration-v8.md](editorial/author-voice-calibration-v8.md) | **v8 제작기·에세이 호흡 복원 최종 정본** — 편안한 구어·성찰 리듬 6원칙, 확정 4부·17 H1·67 H2, 절대 보존선 및 2단계 검증 루브릭 |
| [editorial/author-voice-calibration-v7.md](editorial/author-voice-calibration-v7.md) | v7 양극단 밤티 차단 기준 아카이브 |
| [editorial/author-voice-calibration-v6.md](editorial/author-voice-calibration-v6.md) | v6 공식 한국어 룰북 20p 용어집 및 1차 원천 실사 아카이브 |
| [editorial/chapter-scores.md](editorial/chapter-scores.md) | 전권 17편 독립 검증 점수 원장 (**v8 전권 17/17 Gate A PASS · Gate B 평균 97.8 / 100**, 최저 96 / 최고 99, 과락 0건) |
| [editorial/continuity-audit.md](editorial/continuity-audit.md) | 전권 연대기·호칭/익명 잠금·공식 한국어 룰북 정합·**136개 각주 마스터 레지스트리** 최종 감사 리포트 |
| [manuscript/](manuscript/00-prologue.md) | 전권 17편 Markdown 원고 정본 (`00-prologue.md` ~ `99-epilogue.md` + `appendix-bgg-faq.md`, v8 확장 린트 Hard Error 0 / Soft Signal 0) |

---

## 2. 전권 목차 & v8 최종 검증 점수 (17편 전원 96~99점 PASS)

| 부 | 편 | 파일 | v8 분량 | 각주 | 현재동사 / 에세이 | Gate A | v8 최종 점수 |
|---|---|---|---:|---:|:---:|:---:|---:|
| **1부. 종이 위의 첫 프로토타입** | 프롤로그. 디지털 게임 기획자의 아날로그 프로토타입 | [00-prologue.md](manuscript/00-prologue.md) | 6,805자 | 15 | 1% / 20% | PASS | **99** |
| | 기록 01. 사각 격자 대신 헥스를 그리다 | [01-ch01.md](manuscript/01-ch01.md) | 6,642자 | 10 | 2% / 18% | PASS | **97** |
| | 기록 02. 공격 카드를 덜어 내기까지 | [02-ch02.md](manuscript/02-ch02.md) | 7,603자 | 14 | 0% / 18% | PASS | **98** |
| | 기록 03. 시연은 가능, 구매는 불가 | [03-ch03.md](manuscript/03-ch03.md) | 6,367자 | 5 | 0% / 17% | PASS | **99** |
| **2부. 피드백과 고증, 그리고 디자인의 벽** | 기록 04. 테이블에는 로그가 남지 않는다 | [04-ch04.md](manuscript/04-ch04.md) | 5,730자 | 4 | 1% / 20% | PASS | **99** |
| | 기록 05. 고증과 게임성 사이의 줄다리기 | [05-ch05.md](manuscript/05-ch05.md) | 8,993자 | 10 | 3% / 20% | PASS | **98** |
| | 기록 06. 아트에 재능 없는 기획자의 디자인 | [06-ch06.md](manuscript/06-ch06.md) | 7,531자 | 6 | 0% / 18% | PASS | **97** |
| **3부. 공장 발주에서 파주슈필까지** | 기록 07. 223MB 파워포인트와 3mm의 벽 | [07-ch07.md](manuscript/07-ch07.md) | 8,693자 | 13 | 1% / 18% | PASS | **98** |
| | 기록 08. 공장 발주를 멈추고 향한 공모전 | [08-ch08.md](manuscript/08-ch08.md) | 5,422자 | 6 | 1% / 18% | PASS | **97** |
| | 기록 09. 가는 데 한 시간, 떠드는 데 한 시간, 계약은 10분 | [09-ch09.md](manuscript/09-ch09.md) | 6,699자 | 7 | 0% / 20% | PASS | **98** |
| | 기록 10. 정식 이름을 얻고 출시를 기다리며 | [10-ch10.md](manuscript/10-ch10.md) | 6,486자 | 8 | 0% / 19% | PASS | **97** |
| | 기록 11. 내 게임 앞에서 괜히 망설였던 파주슈필 | [11-ch11.md](manuscript/11-ch11.md) | 5,941자 | 5 | 0% / 20% | PASS | **98** |
| **4부. 다섯 나라의 테이블, 그리고 다시 선 무대** | 기록 12. 내 손을 떠나 다섯 언어로 | [12-ch12.md](manuscript/12-ch12.md) | 6,062자 | 6 | 3% / 19% | PASS | **97** |
| | 기록 13. 플랫폼이 달라도 질문은 같다 | [13-ch13.md](manuscript/13-ch13.md) | 7,700자 | 9 | 2% / 20% | PASS | **97** |
| | 기록 14. 부스 안에서는 보이지 않던 것들 | [14-ch14.md](manuscript/14-ch14.md) | 4,618자 | 4 | 2% / 17% | PASS | **96** |
| | 에필로그. 주사위의 변덕과 다음 판 | [99-epilogue.md](manuscript/99-epilogue.md) | 7,949자 | 7 | 3% / 20% | PASS | **99** |
| **권말 부록** | 부록. 〈도그파이트: 1917〉 실전 규칙 FAQ | [appendix-bgg-faq.md](manuscript/appendix-bgg-faq.md) | 9,603자 | 7 | 25% / 8% | PASS | **98** |

---

## 3. 전자책 열람 및 재빌드 방법

1. **웹(GitHub Pages) 읽기**: `https://kongsol-83.github.io/E-Book/` (`#cover`, `#toc`, `#prologue`, `#ch01`~`#ch14`, `#epilogue`, `#faq`, `#full` 딥링크 지원 — GitHub 저장소 `Settings → Pages → Branch: main /docs` 지정 시 자동 배포).
2. **로컬 오프라인 읽기**: [ebook/index.html](ebook/index.html)을 Chrome/Edge/Safari로 열면 별도 서버 없이 오프라인에서 바로 읽을 수 있습니다.
3. **PDF 저장**: 전자책 상단 우측 `PDF` 버튼(또는 `Ctrl+P`)을 누르면 접혀 있던 각주까지 자동 펼쳐지며 표지·차례·4부 파트 디바이더·전권 17편이 인쇄 전용 조판으로 출력됩니다.
4. **원고 수정 후 재빌드**:
   ```powershell
   # 1) 전권 0.1초 v8 확장 린트 검증
   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript"

   # 2) 전자책 HTML 재빌드 + docs/index.html 자동 동기화
   node "ver 3.0/ebook/build-ebook.mjs"
   ```
