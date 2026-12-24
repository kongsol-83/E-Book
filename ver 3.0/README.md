# 〈게임 기획자, 보드게임을 출시하다〉

> **15년 차 게임 기획자의 〈도그파이트: 1917〉 현장 제작기**  
> 지은이: 공솔 (孔솔) · 4부 16편 + 권말 BGG FAQ 부록 1편 (총 17편) · 67소절(FAQ 14문) · **99개 각주** · **인라인 SVG 그림 5종 + 실물·글로벌 에셋 22종(비교 카드 5종)** · **본문 113,752자(전체 127,055자 · 추정 201p)** · **`v1.5.0` 정본**

`ver 3.0/`은 네이버 블로그 제작기 53+4편, LinkedIn 2026년 11월 최신 게시물, BGG 포럼 디자이너 댓글 44건, 로컬 1차 제작 자료(Ver 1.0~4.0 PPTX · NFG 공장 출력판 · 코리아보드게임즈 출시판), **〈도그파이트: 1917〉 공식 한국어 룰북(20p)**, 베타리더 1~3차 피드백, 그리고 **베스트셀러 자연 문체 전면 고도화(`v1.5.0`)**를 통합 반영한 현행 정본입니다.

- **문체 정본 ([bestseller-prose-charter.md](editorial/bestseller-prose-charter.md))**: 단어 단위 기계적 치환 대신 문장·단락·장면 구조로 설계. 전권 평균 문장 **45.0자**, 90자 초과 비대 복문 **0건**, 벽돌 문단 편중 해소(**69.9% → 50.8%**), 추상 감정 라벨·예고 배턴·펀치 해설·A4 몽타주 0건, 공솔 본연의 건조한 위트와 담백한 제작기 육성 유지.
- **분량 보존 및 자연 확장**: 전편 축소 없이 **105.2%~110.1%**(전권 본문 `105,940자 → 113,752자`, +7,812자) 확장.
- **6단계 실물 시각화 & 신국판 2쪽 펼침 리더**: Stage 0~5 전 과정 인라인 SVG 5종 + 실물 에셋 22종(비교 카드 5종 + 라이트박스), 신국판 4면 표지 전개도, `데스크톱`(2쪽 펼침)/`모바일` 전환, Light/Sepia/Dark 3테마, 전권 연속 쪽수(`201p`), 드래그 코멘트 및 저자 리뷰 패널 탑재(`EBOOK_HIDE_RETAIL=1` 지원).
- **다중 독립 감독 통과**: 5개 집필 스쿼드 × 3축 독립 감독관(AI 문체 · 사실/분량 · 독자 몰입) **51/51 전원 `PASS`**, 전권 통합 무결성·컴파일 검증 **위반 0건** ([bestseller-de-ai-overhaul-report.md](editorial/bestseller-de-ai-overhaul-report.md)).

*(기존 `ver 1.0/` 및 `ver 2.0/` 자산은 수정하지 않고 보존했습니다.)*

---

## 1. 핵심 산출물 구조

| 경로 | 설명 |
|---|---|
| [ebook/index.html](ebook/index.html) | **완성형 오프라인 전자책** — 신국판 4면 표지 전개도, 1단 아날로그 차례, 2쪽 펼침/`모바일` 리더, 모던 고딕(`SUIT`·`Pretendard`), 4부 16편 + 권말 FAQ(14문 14답), **99개 인라인 각주 팝오버** + 장말 접이식 각주, SVG 그림 5종·비교 카드 5종·라이트박스, 공개 패치노트(`v1.5.0`), 드래그 코멘트 + 저자 검토 패널, Light/Sepia/Dark 3테마 |
| [PATCH-NOTES.md](PATCH-NOTES.md) | **공개 패치노트 정본** — SemVer(`vX.Y.Z`) 형식으로 관리하며 `build-ebook.mjs` 실행 시 전자책 내 패치노트 드로어에 자동 컴파일 |
| [../docs/index.html](../docs/index.html) | **GitHub Pages 배포 정본** (`https://kongsol-83.github.io/E-Book/`) — `build-ebook.mjs` 실행 시 `docs/.nojekyll`·`docs/assets/`와 자동 동기화 |
| [ebook/build-ebook.mjs](ebook/build-ebook.mjs) | `ver 3.0/manuscript/*.md` + `PATCH-NOTES.md`를 단일 HTML로 컴파일하고 `docs/`에 동기화하는 빌더 |
| [ebook/diagrams.mjs](ebook/diagrams.mjs) | 테마 자동 대응 인라인 SVG 그림 5종 (`hex-vs-square`, `kainosaur-alpha-cards`, `attack-loop-deadsix`, `planes-270-slipturn`, `print-bleed-3mm`) |
| [editorial/bestseller-prose-charter.md](editorial/bestseller-prose-charter.md) | **현행 단일 문체 헌장** — 베스트셀러 제작기·한국어 자연 산문 원리, 호흡 기준, 7대 Hard Gate |
| [editorial/bestseller-de-ai-overhaul-report.md](editorial/bestseller-de-ai-overhaul-report.md) | 전권 17편 20인 다중 감독 최종 감사 리포트 및 개편 전후 정량 지표 |
| [manuscript/](manuscript/00-prologue.md) | 전권 17편 Markdown 정본 원고 (`00-prologue.md` ~ `99-epilogue.md`, `appendix-bgg-faq.md`) |

---

## 2. 전권 목차 & `v1.5.0` 최종 현황 (17편 전원 3/3 PASS)

| 부 | 편 | 파일 | 본문 분량 (각주 제외) | 평균 문장 | 각주 | 시각 자료 |
|---|---|---|---:|---:|---:|---|
| **1부. 종이 위의 첫 프로토타입** | 프롤로그. 디지털 게임 기획자의 아날로그 프로토타입 | [00-prologue.md](manuscript/00-prologue.md) | 5,519자 | 46.4자 | 7 | `:::coldopen` |
| | 기록 01. 사각 격자 대신 헥스를 그리다 | [01-ch01.md](manuscript/01-ch01.md) | 6,206자 | 47.6자 | 7 | SVG 2종(`hex-vs-square`, `kainosaur-alpha-cards`) |
| | 기록 02. 공격 카드를 덜어 내기까지 | [02-ch02.md](manuscript/02-ch02.md) | 6,989자 | 48.1자 | 12 | Ver 1.0 맵·메모 + SVG 1종 + Ver 1.0↔2.0 비교 카드 |
| | 기록 03. 시연은 가능, 구매는 불가 | [03-ch03.md](manuscript/03-ch03.md) | 6,771자 | 46.0자 | 5 | Ver 3.0 A4 4분할 고지도·ASL 맵 + 4기체·요약서 |
| **2부. 피드백, 고증, 디자인** | 기록 04. 테이블에는 로그가 남지 않는다 | [04-ch04.md](manuscript/04-ch04.md) | 6,317자 | 45.0자 | 4 | — |
| | 기록 05. 고증과 게임성 사이의 줄다리기 | [05-ch05.md](manuscript/05-ch05.md) | 8,160자 | 47.5자 | 9 | SVG 1종(`planes-270-slipturn`) |
| | 기록 06. 아트에 재능 없는 기획자의 디자인 | [06-ch06.md](manuscript/06-ch06.md) | 8,142자 | 43.2자 | 3 | Ver 3.0↔4.0 개인판 비교 + PPT 보드·카드 + 책박스 표지 |
| **3부. 공장 발주에서 파주슈필까지** | 기록 07. 223MB 파워포인트와 3mm의 벽 | [07-ch07.md](manuscript/07-ch07.md) | 7,958자 | 43.0자 | 5 | SVG 1종(`print-bleed-3mm`) + NFG 1/6 접선 + 토큰 칼선 |
| | 기록 08. 공장 발주를 멈춰 세운 공모전 | [08-ch08.md](manuscript/08-ch08.md) | 5,721자 | 44.6자 | 4 | — |
| | 기록 09. 가는 데 한 시간, 떠드는 데 한 시간, 계약은 10분 | [09-ch09.md](manuscript/09-ch09.md) | 6,993자 | 45.1자 | 5 | 자가출판 상자 뒷면(`PLACEHOLDER IMG`) |
| | 기록 10. 정식 이름을 얻고 출시를 기다리며 | [10-ch10.md](manuscript/10-ch10.md) | 6,278자 | 45.5자 | 7 | 표지·개인판 비교 2종 + 리테일 3D 미니어처 세팅 |
| | 기록 11. 내 게임 앞에서 괜히 망설였던 파주슈필 | [11-ch11.md](manuscript/11-ch11.md) | 6,030자 | 45.2자 | 4 | — |
| **4부. 5개 언어 출시에서 다음 판까지** | 기록 12. 내 손을 떠나 다섯 언어로 | [12-ch12.md](manuscript/12-ch12.md) | 5,944자 | 46.4자 | 5 | 미국판·체코어판 실물 세팅 + 5개 언어 표지 합본 |
| | 기록 13. 플랫폼이 달라도 질문은 같다 | [13-ch13.md](manuscript/13-ch13.md) | 6,465자 | 42.5자 | 7 | — |
| | 기록 14. 부스 안에서는 보이지 않던 것들 | [14-ch14.md](manuscript/14-ch14.md) | 4,046자 | 43.6자 | 2 | — |
| | 에필로그. 주사위의 변덕과 다음 판 | [99-epilogue.md](manuscript/99-epilogue.md) | 7,224자 | 42.0자 | 6 | — |
| **권말 부록** | 부록. 〈도그파이트: 1917〉 실전 규칙 FAQ | [appendix-bgg-faq.md](manuscript/appendix-bgg-faq.md) | 8,989자 | 43.0자 | 7 | — |

---

## 3. 열람 및 원고 수정 후 재빌드

1. **웹(GitHub Pages)**: `https://kongsol-83.github.io/E-Book/`
2. **로컬 오프라인**: [ebook/index.html](ebook/index.html)을 브라우저로 열면 서버 없이 바로 열람 가능(`ebook/assets/` 동일 경로 유지).
3. **수정 후 검증 · 빌드**:
   ```powershell
   # 1) 전권 0.1초 린트 (분량 보존 · 호흡 · 각주 99/99 · 무결성)
   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head

   # 2) 전자책 빌드 + docs/ 동기화 + 컴파일 무결성 검증
   node "ver 3.0/ebook/build-ebook.mjs" && node .agents/scripts/verify-ebook.mjs

   # (선택) 리테일(코보게판) 비교 컷 제외 빌드
   $env:EBOOK_HIDE_RETAIL="1"; node "ver 3.0/ebook/build-ebook.mjs"; Remove-Item Env:EBOOK_HIDE_RETAIL
   ```
