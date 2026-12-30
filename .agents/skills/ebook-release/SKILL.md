---
name: ebook-release
description: >-
  전자책 원고·UI 변경을 패치노트(`PATCH-NOTES.md`)에 기록하고 단일 HTML 전자책과
  GitHub Pages(`docs/index.html`)를 빌드·검증·배포한다. 사용자가 전자책 빌드, 배포,
  패치노트 갱신, 릴리스 검수, 출판 패키지 점검을 요청할 때 사용한다.
---

# 전자책 빌드 · 검증 · 배포 (`ebook-release`)

1. **전권 린트 안전선 확인**:
   ```powershell
   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head
   ```
2. **패치노트 갱신 ([ver 3.0/PATCH-NOTES.md](../../../ver%203.0/PATCH-NOTES.md))**:
   - 마이너(`vX.Y.0`)는 구조·기능·도판·장 단위 큰 개편에만 올리고, 문장 교정·피드백 반영은 패치(`vX.Y.Z`)로 올린다. 동일 흐름의 보정은 현행 최상단 릴리스에 통합한다.
   - `### [FEATURE]` / `[NEW]` / `[IMPROVE]` / `[FIX]` / `[KEEP]` 및 `- [slug] ...` 형식을 지켜 `build-ebook.mjs` 파서와 맞춘다.
3. **빌드 & 컴파일 무결성 검증**:
   ```powershell
   node "ver 3.0/ebook/build-ebook.mjs" && node .agents/scripts/verify-ebook.mjs
   ```
   *(리테일 비교 컷 제외 시에만 `$env:EBOOK_HIDE_RETAIL="1"` 설정.)*
4. **배포 & 기록**:
   - `git status --short`로 의도한 파일만 확인 후 커밋(`-m "제목" -m "본문"`)·`git push`하고, 푸시 성공 직후 [ver 2.0/docs/work-log.md](../../../ver%202.0/docs/work-log.md) 최상단에 기록한다.
