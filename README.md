# 〈게임 기획자, 보드게임으로 출시하다〉

> **14년 차 기획자의 〈도그파이트: 1917〉 아날로그 프로덕션**  
> 지은이: **공솔 (孔솔)** · 본편 4부 16편 + 권말 BGG 실전 규칙 FAQ 부록 1편 · 총 17편 · 67소절 · 136개 각주 · 118,799자

### 바로 읽기 (GitHub Pages)

- **전자책 열기**: https://kongsol-83.github.io/E-Book/
- **바로가기 링크**:
  - 표지: https://kongsol-83.github.io/E-Book/#cover
  - 차례: https://kongsol-83.github.io/E-Book/#toc
  - 프롤로그: https://kongsol-83.github.io/E-Book/#prologue
  - 본편 각 장: `#ch01` ~ `#ch14`
  - 에필로그: https://kongsol-83.github.io/E-Book/#epilogue
  - 실전 규칙 FAQ 부록: https://kongsol-83.github.io/E-Book/#faq
  - 전권 연속 읽기: https://kongsol-83.github.io/E-Book/#full

---

## 책 구성 (4부 16편 + 권말 부록)

- **1부. 종이 위의 첫 프로토타입** — 프롤로그 · 기록 01~03 (A4 헥스 격자, 공격 카드 제거, SETEC 작가존 시연)
- **2부. 피드백과 고증, 그리고 디자인의 벽** — 기록 04~06 (로그 없는 피드백, WWI 기체·에이스 고증, 디자인 시행착오)
- **3부. 공장 발주에서 파주슈필까지** — 기록 07~11 (223MB PPT와 3mm·CMYK, 공모전 우수작, DMC역 10분 계약, 출시 전야, 파주슈필)
- **4부. 다섯 나라의 테이블, 그리고 다시 선 무대** — 기록 12~14 · 에필로그 (슈필 에센·5개 언어권, 다섯 차례 강연, 서울보드게임페어, BGG 30스레드 44댓글)
- **권말 부록** — 〈도그파이트: 1917〉 실전 규칙 FAQ (14문 14답)

상세 목차와 장별 검증 점수는 [ver 3.0/README.md](ver%203.0/README.md)에서 확인할 수 있습니다.

---

## 저장소 구조 & 로컬 빌드

| 경로 | 역할 |
|---|---|
| [docs/index.html](docs/index.html) | GitHub Pages 배포용 단일 HTML 전자책 (`docs/.nojekyll` 포함) |
| [ver 3.0/manuscript/](ver%203.0/manuscript/00-prologue.md) | 전권 17편 Markdown 정본 원고 |
| [ver 3.0/ebook/build-ebook.mjs](ver%203.0/ebook/build-ebook.mjs) | 원고를 단일 HTML로 빌드하고 `docs/index.html`에 자동 동기화하는 빌더 |
| [ver 3.0/editorial/](ver%203.0/editorial/chapter-scores.md) | 전권 검증 원장, 연속성 감사, 문체 기준서 |
| [.agents/](.agents/scripts/lint-manuscript.mjs) | 집필·윤문 온디맨드 스킬 및 0.1초 결정론 린터 (`lint-manuscript.mjs`) |

```powershell
# 1) 전권 0.1초 린트 검증
node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript"

# 2) 전자책 HTML 재빌드 + GitHub Pages(docs/index.html) 자동 동기화
node "ver 3.0/ebook/build-ebook.mjs"
```
