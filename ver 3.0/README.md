# 〈게임 기획자, 보드게임을 출시하다〉

> **15년 차 게임 기획자의 〈도그파이트: 1917〉 현장 제작기**
> 지은이: 공솔 (孔솔) · 4부 16편 + 권말 BGG FAQ 부록 1편 (총 17편) · 68소절(FAQ 14문) · **99개 각주** · **인라인 SVG 모식도 5종 + 실물·글로벌 에셋 22종(비교 카드 5종)** · **총 119,527자 (공백 제외 90,544자)**

`ver 3.0/`은 네이버 블로그 제작기 53+4편, LinkedIn 2026년 11월 최신 게시물까지 포함한 1차 원문, BGG 포럼 디자이너 댓글 44건, 로컬 1차 제작 자료(Ver 1.0~4.0 PPTX · NFG 공장 출력판 · 코리아보드게임즈 출시판), **〈도그파이트: 1917〉 공식 한국어 룰북(20p)**, 그리고 **베타리더 5개 채널 피드백**(GD_류종성 · 박민현 · 재경 · 어머님 · 2026-12-22 구글 시트 11건)을 통합 반영한 **v9 최종 정본**입니다.

- **문체(A2 중용)**: 올드 수필·설교 어미(`~지 않은가/~법이다/~마련이다/~노릇이다/~말이다`/이중과거) **전권 0건**, 본문 에세이 어미 밀도 **17.3% → 7.5%(6~10%)**로 절제하면서 자연스러운 `~더라·~것 같다`와 저자 고유의 건조한 위트·담백한 제작기 호흡 유지.
- **초견·일반 독자 진입장벽 대폭 하향**: 습관성 업계어·영문 약어를 생활어로 치환하고 각주를 **136개 → 99개**로 경량화, 약한 4장(`05`·`10`·`13`·`14`) 전면 재구성, **9장 6상자 선물로 오승환 아크 회수**.
- **6단계 실물 시각화**: Stage 0~5 전 과정을 인라인 SVG 5종 + 15컷 실물 에셋(Before/After 비교 카드 4종 + 클릭 확대 라이트박스)으로 구현 (`EBOOK_HIDE_RETAIL=1` 빌드 토글 지원).
- **검증 완료**: v9 확장 린트 **Hard 0 / Soft 0** · 독립 Critic A(초견·일반 독자 **전권 평균 8.7점 / 약한 4장 8.1~8.5점** + P0/P1 교정 완료) · 독립 Critic B(7대 게이트 팩트·20p 룰북·권리·익명·보호선 P0~P2 전 항목 교정 완료).

*(기존 `ver 1.0/` 및 `ver 2.0/` 자산은 수정하지 않고 보존했습니다.)*

---

## 1. 핵심 산출물 구조

| 경로 | 설명 |
|---|---|
| [ebook/index.html](ebook/index.html) | **완성형 오프라인 전자책 (1,830+ KB · 표지 5개국 박스 이미지 내장 + `assets/` 22컷)** — Modern Sans-Serif(Pretendard / Noto Sans KR 기본 + Hahmlet 명조 토글), 전자책 판면형 표지(앞표지·띠지·속표지 책 소개 및 주요 기록·언어별 박스 앞면·지은이 소개·상황에 맞는 읽는 순서·하단 페이지 넘김), **모든 화면 상·하단 2단계(1차 멈춤 → 추가 입력 시 이전·다음 전환) 자동 페이지 넘김**, 4부 16편 + 권말 FAQ 부록(14문 14답), 68소절, 좌측 목차·전체 검색, **99개 인라인 각주 팝오버** + 하단 접이식 각주 패널, **인라인 SVG 그림 5종 · 전/후 비교 카드 5종 · 클릭 확대 라이트박스**, **좌측 하단 공개 패치노트(`피드백 반영`) 드로어**, 드래그 하이라이트 코멘트(Google Sheets 수집 + 저자 리뷰 드로어), 짧은 URL 해시 라우팅(`#prologue`, `#ch01`~`#ch14`, `#epilogue`, `#faq`), Light/Sepia/Dark 3테마, PDF 인쇄 대응 |
| [PATCH-NOTES.md](PATCH-NOTES.md) | **공개 패치노트 정본** — 베타 피드백 반영 내역을 SemVer(`vX.Y.Z`)와 게임 패치노트(`[FEATURE]`/`[NEW]`/`[IMPROVE]`/`[FIX]`/`[KEEP]`) 형식으로 관리하며, `build-ebook.mjs` 실행 시 전자책 좌측 하단 `피드백 반영` 드로어에 자동 컴파일 |
| [../docs/index.html](../docs/index.html) | **GitHub Pages 배포 정본** (`https://kongsol-83.github.io/E-Book/`) — `build-ebook.mjs` 실행 시 `docs/.nojekyll` 및 `docs/assets/`(22컷)과 함께 자동 동기화 |
| [ebook/build-ebook.mjs](ebook/build-ebook.mjs) | `ver 3.0/manuscript/*.md` 원고를 수정한 뒤 `ebook/index.html`, `docs/index.html`, `docs/assets/`를 동시 재생성하는 자동 빌더 (`EBOOK_HIDE_RETAIL=1` 지원) |
| [ebook/diagrams.mjs](ebook/diagrams.mjs) | Light/Sepia/Dark/Print 테마 자동 대응 인라인 에디토리얼 SVG 모식도 5종 (`hex-vs-square`, `kainosaur-alpha-cards`, `attack-loop-deadsix`, `planes-270-slipturn`, `print-bleed-3mm`) |
| [ebook/scripts/extract-assets.ps1](ebook/scripts/extract-assets.ps1) | Ver 1.0~3.0 PPTX · 자가출판 · NFG · 코보게판 원본(읽기 전용)에서 웹 최적화 15컷 JPEG을 재현 가능하게 추출하는 스크립트 |
| [ebook/feedback-apps-script.gs](ebook/feedback-apps-script.gs) | 베타리더 드래그 코멘트 수집 및 저자 전용 리뷰 API(`REVIEW_KEY` 인증)용 Google Apps Script 정본 |
| [editorial/author-voice-calibration-v9.md](editorial/author-voice-calibration-v9.md) | **v9 통합 리팩터링 정본 기준서** — 중용 어미 대역(A2), 3단계 용어 신호등(A5), 저자 확정 사실 A1~A9, 12/22 시트 반영표, 시각 에셋 배치 지도 |
| [manuscript/](manuscript/00-prologue.md) | 전권 17편 Markdown 원고 정본 (`00-prologue.md` ~ `99-epilogue.md` + `appendix-bgg-faq.md`, v9 린트 Hard 0 / Soft 0) |

---

## 2. 전권 목차 & v9 최종 현황 (17편 전원 Hard 0 / Soft 0)

| 부 | 편 | 파일 | v9 분량 | 각주 | 에세이 어미 | 시각 자료 |
|---|---|---|---:|---:|:---:|---|
| **1부. 종이 위의 첫 프로토타입** | 프롤로그. 디지털 게임 기획자의 아날로그 프로토타입 | [00-prologue.md](manuscript/00-prologue.md) | 7,453자 | 7 | 7% | A4 헥스 맵 ↔ 미국 정식판 실물 비교 카드(출처: Arcane Wonders) |
| | 기록 01. 사각 격자 대신 헥스를 그리다 | [01-ch01.md](manuscript/01-ch01.md) | 6,745자 | 7 | 7% | SVG 2종(`hex-vs-square`, `kainosaur-alpha-cards`) |
| | 기록 02. 공격 카드를 덜어 내기까지 | [02-ch02.md](manuscript/02-ch02.md) | 8,106자 | 12 | 9% | Ver 1.0 맵·메모 + SVG 1종 + Ver 1.0↔2.0 비교 카드 |
| | 기록 03. 시연은 가능, 구매는 불가 | [03-ch03.md](manuscript/03-ch03.md) | 6,726자 | 5 | 6% | Ver 3.0 A4 4분할 고지도·ASL 맵 + 4기체·요약서 |
| **2부. 피드백, 고증, 디자인** | 기록 04. 테이블에는 로그가 남지 않는다 | [04-ch04.md](manuscript/04-ch04.md) | 6,089자 | 4 | 7% | — |
| | 기록 05. 고증과 게임성 사이의 줄다리기 | [05-ch05.md](manuscript/05-ch05.md) | 8,916자 | 9 | 8% | SVG 1종(`planes-270-slipturn`) |
| | 기록 06. 아트에 재능 없는 기획자의 디자인 | [06-ch06.md](manuscript/06-ch06.md) | 7,725자 | 3 | 6% | Ver 3.0↔4.0 개인판 비교 + PPT 보드·카드 + 책박스 표지 |
| **3부. 공장 발주에서 파주슈필까지** | 기록 07. 223MB 파워포인트와 3mm의 벽 | [07-ch07.md](manuscript/07-ch07.md) | 8,106자 | 5 | 10% | SVG 1종(`print-bleed-3mm`) + NFG 1/6 접선 + 토큰 칼선 |
| | 기록 08. 공장 발주를 멈춰 세운 공모전 | [08-ch08.md](manuscript/08-ch08.md) | 5,496자 | 4 | 6% | — |
| | 기록 09. 가는 데 한 시간, 떠드는 데 한 시간, 계약은 10분 | [09-ch09.md](manuscript/09-ch09.md) | 7,003자 | 5 | 7% | 자가출판 상자 뒷면(`PLACEHOLDER IMG`) |
| | 기록 10. 정식 이름을 얻고 출시를 기다리며 | [10-ch10.md](manuscript/10-ch10.md) | 6,509자 | 7 | 10% | 표지·개인판 Before/After 비교 2종 + 리테일 3D 미니어처 세팅 |
| | 기록 11. 내 게임 앞에서 괜히 망설였던 파주슈필 | [11-ch11.md](manuscript/11-ch11.md) | 5,799자 | 4 | 6% | — |
| **4부. 5개 언어 출시에서 다음 판까지** | 기록 12. 내 손을 떠나 다섯 언어로 | [12-ch12.md](manuscript/12-ch12.md) | 6,200자 | 5 | 10% | 체코어판 실물 세팅(Old Dawg) + 5개 언어 공식 표지 합본 |
| | 기록 13. 플랫폼이 달라도 질문은 같다 | [13-ch13.md](manuscript/13-ch13.md) | 6,982자 | 7 | 9% | — |
| | 기록 14. 부스 안에서는 보이지 않던 것들 | [14-ch14.md](manuscript/14-ch14.md) | 3,993자 | 2 | 7% | — |
| | 에필로그. 주사위의 변덕과 다음 판 | [99-epilogue.md](manuscript/99-epilogue.md) | 7,826자 | 6 | 7% | — |
| **권말 부록** | 부록. 〈도그파이트: 1917〉 실전 규칙 FAQ | [appendix-bgg-faq.md](manuscript/appendix-bgg-faq.md) | 9,821자 | 7 | 1% | — |

---

## 3. 전자책 열람 및 재빌드 방법

1. **웹(GitHub Pages) 읽기**: `https://kongsol-83.github.io/E-Book/` (`#cover`, `#toc`, `#prologue`, `#ch01`~`#ch14`, `#epilogue`, `#faq`, `#full` 딥링크 지원).
2. **로컬 오프라인 읽기**: [ebook/index.html](ebook/index.html)을 Chrome/Edge/Safari로 열면 별도 서버 없이 오프라인에서 바로 읽을 수 있습니다(`ebook/assets/` 폴더가 같은 경로에 있어야 이미지가 표시됩니다).
3. **원고 수정 후 재빌드**:
   ```powershell
   # 1) 전권 0.1초 v9 확장 린트 검증
   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript"

   # 2) 표준 전자책 HTML 재빌드 + docs/index.html & docs/assets/ 자동 동기화
   node "ver 3.0/ebook/build-ebook.mjs"

   # (선택) 리테일(코보게판) 비교 컷 제외 빌드
   $env:EBOOK_HIDE_RETAIL="1"; node "ver 3.0/ebook/build-ebook.mjs"; Remove-Item Env:EBOOK_HIDE_RETAIL
   ```
