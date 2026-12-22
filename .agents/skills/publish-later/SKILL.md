---
name: publish-later
description: >-
  모든 전자책 본문 집필과 퇴고가 끝난 뒤 출판 준비(로컬 책 제작실 판면 미리보기,
  PDF/EPUB 검수, 권리·실명 체크, 제목·소개문·메타데이터, 베타/ARC 피드백)로
  넘어갈 때만 사용한다. 본문 초안·개정 이터레이션 중에는 호출하지 않는다.
---

# 후순위 출판 준비 진입점 (`publish-later`)

이 스킬은 **본문 집필이 끝난 뒤** 판면·권리·배포 패키지로 넘어갈 때만 연다.
아직 본문을 쓰고 고치는 단계라면 이 작업을 뒤로 미루고 `draft-chapter` / `voice-polish` / `book-continuity`에 집중한다.

## 1. 진입 전 최소 확인

- 최종 출판 정본 원고 폴더(`dogfight` vs `도그파이트_2` 등)가 하나로 확정되었는가.
- 권 전체 린트(`node .agents/scripts/lint-manuscript.mjs --dir "<확정폴더>"`)에서 Hard Error가 0건인가.

## 2. 출판 단계별 연결 문서

| 순서 | 단계 | 기존 자산 경로 |
|------|------|----------------|
| 1 | 로컬 책 제작실(판면·브라우저 PDF) | `cd "ver 2.0" && npm run studio` (`http://127.0.0.1:3030`) · [local-book-studio-spec.md](../../../ver%202.0/docs/local-book-studio-spec.md) |
| 2 | 단일 HTML 디지털북 빌드 타깃 (권장) | [editorial-reference-analysis.md](../../../ver%202.0/docs/editorial-reference-analysis.md) 4절 (3테마·좌측 목차 스크롤 스파이·읽는 경로 칩·4부 디바이더·720px 세리프 타이포·미니멀 SVG) |
| 3 | 출고 전 품질 게이트(8대 게이트) | [release-gates.md](../../../ver%202.0/docs/release-gates.md) |
| 4 | 제목·소개문·독자 약속·메타데이터 | [publishing-brief.md](../../../ver%202.0/docs/publishing-brief.md) · [dogfight-identity-outline.md](../../../ver%202.0/docs/dogfight-identity-outline.md) |
| 5 | 베타 리더 / ARC 피드백 | [beta-arc-feedback.md](../../../ver%202.0/docs/beta-arc-feedback.md) |

## 3. 출판 단계 공통 경계

- 소개문·카피는 성공담·자기계발서·“완벽한 가이드” 같은 과장 최상급을 피하고, 원고에 실제 있는 장면과 판단만 약속한다.
- 단독 챕터 출력 시 앞 장 각주가 비는 문제는 원고에 각주를 중복 복붙하지 않고 합본 빌드·렌더링 계층에서 처리한다.
- 판면이 좁아 보여도 긴 성찰 문단을 기계적으로 자르지 말고 CSS/여백에서 먼저 해결한다.
