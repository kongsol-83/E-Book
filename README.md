# 〈게임 기획자, 보드게임을 출시하다〉

> **15년 차 게임 기획자의 〈도그파이트: 1917〉 현장 제작기**  
> 지은이: **공솔 (孔솔)** · 본편 4부 16편 + 권말 BGG 실전 규칙 FAQ 부록 1편 · 총 17편 · 68소절 · **87개 각주** · **인라인 SVG 도판 10종** · **본문 129,743자(전체 141,472자 · 추정 222p)** · `v1.8.0`

### 바로 읽기 (GitHub Pages)

- **전자책 열기**: https://kongsol-83.github.io/E-Book/
- **바로가기 링크**:
  - 표지: https://kongsol-83.github.io/E-Book/#cover
  - 차례: https://kongsol-83.github.io/E-Book/#toc
  - 프롤로그: https://kongsol-83.github.io/E-Book/#prologue
  - 본편 각 장: `#ch01` ~ `#ch14`
  - 에필로그: https://kongsol-83.github.io/E-Book/#epilogue
  - 실전 규칙 FAQ 부록: https://kongsol-83.github.io/E-Book/#faq

---

## 책 구성 (4부 16편 + 권말 부록)

- **1부. 첫 프로토타입** — 프롤로그 · 기록 01~03 (A4 헥스 격자, 공격 카드 제거, SETEC 작가존 시연)
- **2부. 규칙 다듬기와 디자인** — 기록 04~06 (로그 없는 피드백, 1차 대전 기체·에이스 고증, 디자인 시행착오)
- **3부. 공장 발주와 정식 출시** — 기록 07~11 (223MB PPT와 3mm·CMYK, 공모전 우수작, DMC역 10분 계약, 출시 전야, 파주슈필)
- **4부. 해외 출간과 그 뒤의 일들** — 기록 12~14 · 에필로그 (슈필 에센·5개 언어 출시, 다섯 차례 강연, 서울보드게임페어, BGG 해외 교신)
- **권말 부록** — 규칙 한 줄 뒤의 설계 의도 — BGG 실전 14문답 (6대 룰북 UX 복기 + 3더미 순환 도식)

상세 목차와 장별 현황은 [ver 3.0/README.md](ver%203.0/README.md)에서 확인할 수 있습니다.

---

## 저장소 구조 & 로컬 빌드

| 경로 | 역할 |
|---|---|
| [docs/index.html](docs/index.html) | GitHub Pages 배포용 단일 HTML 전자책 (`docs/.nojekyll`, `docs/assets/` 포함) |
| [ver 3.0/manuscript/](ver%203.0/manuscript/00-prologue.md) | 전권 17편 Markdown 정본 원고 |
| [ver 3.0/ebook/build-ebook.mjs](ver%203.0/ebook/build-ebook.mjs) | 원고와 패치노트를 단일 HTML 전자책으로 빌드하고 `docs/`에 자동 동기화하는 빌더 |
| [ver 3.0/PATCH-NOTES.md](ver%203.0/PATCH-NOTES.md) | 독자 공개 패치노트 정본 (`v1.8.0`) |
| [ver 3.0/editorial/](ver%203.0/editorial/bestseller-prose-charter.md) | 단일 문체 헌장(`bestseller-prose-charter.md`), 전권 감사 리포트, 팩트·연속성 원천 |
| [.agents/](.agents/scripts/lint-manuscript.mjs) | 집필·검수·배포 스킬(4종), 독립 게이트 에이전트(2종: `copyeditor`·`fact-auditor`), 0.1초 린터·빌드 검증 스크립트 |

```powershell
# 1) 전권 결정론 무결성 린트 (구조 · 각주 87/87 · 익명/호칭 · 분량/앵커 보존)
node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head

# 2) 전자책 HTML 재빌드 + docs/index.html 자동 동기화 + 컴파일 검증
node "ver 3.0/ebook/build-ebook.mjs" && node .agents/scripts/verify-ebook.mjs
```
