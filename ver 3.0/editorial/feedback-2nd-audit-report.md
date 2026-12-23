# 〈게임 기획자, 보드게임을 출시하다〉 2차 베타 피드백 전수 검사 및 v1.2 개편 기준서

> **감사 일시**: 2026-12-23  
> **피드백 원천**: 박민현(Joseph Park)님 2차 피드백 — *“맨 앞 서두에 자랑을 한 트럭 먼저 넣어주세요 / 이 도서가 왜 필요한가? 라는 훅이 좀 적지 않나 하는 생각입니다. (나 보드게임 만들음! 이런이런 성과 냄! 글로벌로도 출판됨! 개쩔음 → 없음 / 그 과정 진짜 있었던 일 → 있음 / 내 배경·제작 과정 → 있음)”*  
> **저자 확정 방향**: **Option B(강력 훅형)** + **상용 베스트셀러 단행본 5단 표지(앞표지 북재킷·띠지 / 뒷표지 책 소개·궤적 / 5개 언어권 도판 / 책날개 지은이 / 독서 안내)** + **변명 없는 품격 이니셜 약력(대구 K사 · 3N 중 두 N사 · 배틀로얄 P사 · 현 K사 CD)** + **표지·OG·프롤로그 `15년 차` 통일** + **전 세계 5개 언어권 공식 출판사 리서치 이미지 수집 및 출처 명기**

---

## 1. 2차 피드백 전수 검사 정량 진단 (개편 전 `v1.1` 기준)

- **전반부 50% 성과 공백**: 본문 공백 제외 총 78,142자 중 전반부 절반(`00~07장`, 누적 `0.0%~49.5%`)에 성과 키워드는 **8건(3.8%)**뿐인 반면 겸손·자조 표현이 **26건(3.25배)**에 달함. 전체 성과의 **96.2%(201건)**가 `08장~부록`(`49.5%~100%`)에 집중되어 있었음.
- **4대 진입 관문 결핍**:
  1. **OG 공유 카드** (`build-ebook.mjs`): 공모전 수상·출판사·월간 판매율 3위·슈필 에센·해외 5개국 모두 누락, `og:image` 부재.
  2. **표지** (`#view-cover`): `14년 차`(13장 `15년 차`와 불일치), 지은이 약력 0줄, 성과 영수증 카드 부재, 정식판 실물 이미지 0장.
  3. **목차** (`#view-toc`): 일부 성과 키워드가 있었으나 표지 Primary CTA가 `프롤로그부터 읽기`여서 대다수 독자가 건너뜀.
  4. **프롤로그** (`00-prologue.md`): 82% 지점(L41)에 *"운 좋게 2024년 공모전에서 우수작이 되고 2025년에 시판 제품이 됐다는 결과만 적으면 … 재미도 없고 남는 것도 별로 없다"*며 유일한 성과 요약마저 스스로 부정.

---

## 2. v1.2 개편 반영 내역 및 공식 리서치 시각 자산 출처

### A. 공식 리서치 이미지 7종 (`ver 3.0/ebook/assets/retail-*.jpg`, `EBOOK_HIDE_RETAIL=1` 호환)

| 파일명 | 내용 | 출처 (공식 출판사·유통사) | 배치 위치 |
|---|---|---|---|
| `retail-en-box-front.jpg` | 미국 영문판 〈Dogfight: 1917〉 정면 표지 | Arcane Wonders (`arcanewonders.com/product/dogfight-1917/`) | 표지 5종 쇼케이스 |
| `retail-ru-box-front.jpg` | 러시아어판 〈Догфайт 1917〉 정면 표지 | Board Zeppelin (`boardzeppelin.ru/game/dogfayt-1917/`) | 표지 5종 쇼케이스 |
| `retail-cz-box-front.jpg` | 체코어판 〈Rytíři nebes: 1917〉 정면 표지 | Old Dawg (`old-dawg.cz/rytiri-nebes-1917/`) | 표지 5종 쇼케이스 |
| `retail-hu-box-front.jpg` | 헝가리어판 〈Légicsata 1917〉 패키지 | REGIO Játék (`regiojatek.hu/termek-32212-dogfight-legicsata-1917.html`) | 표지 5종 쇼케이스 |
| `retail-en-table-setup.jpg` | 미국 정식판 베르됭 헥스 보드 & 3D 피규어 실물 세팅 | Arcane Wonders (`arcanewonders.com/product/dogfight-1917/`) | `00-prologue.md` Before/After 비교 카드 |
| `retail-cz-table-scene.jpg` | 체코어판 〈Rytíři nebes: 1917〉 상자 & 3D 피규어 실물 컷 | Old Dawg (`old-dawg.cz/rytiri-nebes-1917/`) | `12-ch12.md` 해외 판본 본문 |
| `retail-global-5editions.jpg` | 한·미·러·체·헝 5개 언어권 정식 출판판 5종 합본 | Korea Boardgames · Arcane Wonders · Board Zeppelin · Old Dawg · REGIO Játék | `12-ch12.md` 본문 + `og:image` / `twitter:image` |

### B. 텍스트·UI 개편 요약 (베스트셀러 편집가 감사 반영 최종본)
- **`build-ebook.mjs`**: `og:description`/`og:image`/`twitter:card=summary_large_image` 전면 개편, 표지·OG·프롤로그 `15년 차` 통일. 앞표지 위 KPI 카드·진열대·변명 문구를 전면 철거하고 상용 단행본 5단 구조(**Zone 1: 앞표지 북재킷·띠지 → Zone 2: 뒷표지 책 소개·4행 제작 궤적 렛저·서지 콜로폰 → Zone 3: 5개 언어권 전시 매트 도판 → Zone 4: 책날개 지은이 소개 → Zone 5: 독서 안내 4경로**)로 재조판(기존 `cover-p01`~`cover-p08` 드래그 앵커 하위 호환 및 `EBOOK_HIDE_RETAIL=1` 분기 유지).
- **`00-prologue.md`**: 맨 앞 오프닝 섹션 `## 일단 결과 영수증부터` 신설(15년 차 변명 없는 이니셜 커리어 `대구 K사·3N 중 두 N사·배틀로얄 P사·현 K사` + 국내·글로벌 5개 언어권 성과 영수증 + A4↔미국 정식판 실물 Before/After + 도서 실무 효용 → 2023.9 A4 바닥 반전), 3절 `배틀로얄 P사 시절, PUBG` 정합 연결 및 후반 결과 축소 문장 교정.
- **`08-ch08.md` · `09-ch09.md`**: 과잉 겸손 구절 2건(`운도 꽤`, `우연한 계기로 … 운까지`)을 준비된 구조와 운의 균형으로 미세 보정.
- **`12-ch12.md`**: 러시아·체코·헝가리 공식 현지 제목(〈Догфайт 1917〉, 〈Rytíři nebes: 1917〉, 〈Légicsata 1917〉) 반영 및 공식 실물 이미지 2컷(출처 명기) 추가.
