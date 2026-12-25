---
name: ebook-release
description: >-
  전자책 원고·UI 변경을 패치노트(`PATCH-NOTES.md`)에 기록하고 단일 HTML 전자책과
  GitHub Pages(`docs/index.html`)를 빌드·검증·배포한다. 사용자가 전자책 빌드, 배포,
  패치노트 갱신, 릴리스 검수, 또는 출판 패키지 점검을 요청할 때 사용한다.
---

# 전자책 빌드 · 검증 · 패치노트 · 배포 (`ebook-release`)

`ver 3.0/` 정본 원고와 전자책 리더를 단일 HTML 및 GitHub Pages(`https://kongsol-83.github.io/E-Book/`)로 안전하게 릴리스하는 표준 절차다.

---

## 1. 릴리스 전 필수 게이트

1. **전권 린트 통과 (Hard Error 0건)**:
   ```powershell
   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head
   ```
2. **패치노트 갱신 ([ver 3.0/PATCH-NOTES.md](../../../ver%203.0/PATCH-NOTES.md))**:
   - **버전 난립 방지**: 같은 날·동일 작업 흐름의 UI 미세 조정, 교열, 후속 마감은 새 버전을 올리지 않고 현행 최상단 릴리스에 통합한다. 새 마이너 버전(`vX.Y.0 · YYYY-MM-DD · 한 줄 제목`)은 독자 관점의 큰 묶음 개편(피드백 라운드 반영, 대규모 문체·구조 개편 등)일 때만 추가한다.
   - 하위 섹션은 `### [FEATURE]` / `[NEW]` / `[IMPROVE]` / `[FIX]` / `[KEEP]`, 항목은 `- [00-prologue, 01-ch01] ...` 슬러그 규칙을 지켜 `build-ebook.mjs` 파서와 정확히 맞춘다.
   - 과장 마케팅 문구 대신 원고·리더에 실제 반영된 내용만 담백하게 적는다.

---

## 2. 단일 명령 빌드 & 컴파일 무결성 검증

```powershell
# 1) ver 3.0/ebook/index.html 빌드 + docs/index.html · docs/assets/ 자동 동기화
node "ver 3.0/ebook/build-ebook.mjs"

# 2) 바이트 동기화 · JS 구문 · 각주 99/99 · 원시 마크다운 누출 · 이미지 · 최신 버전 일괄 검증
node .agents/scripts/verify-ebook.mjs
```

- 리테일(코보게판) 비교 컷 제외 빌드가 필요할 때만:
  ```powershell
  $env:EBOOK_HIDE_RETAIL="1"; node "ver 3.0/ebook/build-ebook.mjs"; Remove-Item Env:EBOOK_HIDE_RETAIL
  ```

---

## 3. 자동 커밋 · 푸시 · 작업 기록 (`AGENTS.md` 위생)

1. `git status --short`로 의도한 변경 파일만 확인한다(`ver 1.0/`, `ver 2.0/manuscript/`, `ver 2.0/loop/`, `ver 2.0/tests/`, `ver 2.0/studio/` 미수정 유지).
2. 관련 파일만 스테이징해 커밋(Windows 셸에서 `-m "제목" -m "본문"` 형식 사용) 후 `git push`한다.
3. **`git push` 성공 직후에만** [ver 2.0/docs/work-log.md](../../../ver%202.0/docs/work-log.md)의 `<!-- 아래에 최신 항목부터 추가 -->` 바로 아래에 날짜·브랜치·커밋 해시·한 줄 요약·변경 요약을 기록한다.

---

## 4. 향후 종이책 · EPUB · 정식 출간 전환 시 체크리스트

- **권리 · 익명 · 기밀 최종 점검**: 외부 일러스트레이터 완전 익명(0건), 계약서 비공개 수치(0건), 해외 출판사 실물 사진 출처 표기(`Arcane Wonders`, `Old Dawg` 등), 공식 IR 사명 통일.
- **표지 · 소개문 · 메타데이터**: `ver 3.0/ebook/build-ebook.mjs` 내 표지 4면 전개도(뒷표지 책 소개·띠지·앞날개 지은이 소개·총 쪽수)와 원고 내용 정합성 확인.
- **구 `ver 2.0` 참고 문서(필요 시만 열람)**: [publishing-brief.md](../../../ver%202.0/docs/publishing-brief.md), [release-gates.md](../../../ver%202.0/docs/release-gates.md), [beta-arc-feedback.md](../../../ver%202.0/docs/beta-arc-feedback.md).
