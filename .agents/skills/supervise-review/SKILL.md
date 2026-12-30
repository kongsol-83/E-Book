---
name: supervise-review
description: >-
  원고 개정 전후를 비교검토(`git diff HEAD`)하거나, 사전 맥락 없는 블라인드 수석 문장 편집자
  및 독립 사실·룰북 포렌식 감사관으로 단일 장·다중 장·전권 17편을 감사한다. 사용자가 비교검토,
  로컬 변경 검토, 전권 점검, 심층 퇴고, 일관성 감사, 다중 감독 검수를 요청할 때 사용한다.
---

# 비교검토 · 블라인드 문장 교정 · 포렌식 감사 (`supervise-review`)

확증 편향(`git diff`만 보고 관대하게 `PASS`)과 정량 지표 착시를 끊는 **2축 직교 검증(문장 깊이 vs 사실 무결성)** 스킬이다.

## 모드 A. 빠른 비교검토 (단일 장)
1. `git diff HEAD -- "<경로>"` + `node .agents/scripts/lint-manuscript.mjs "<경로>" --compare-head` 실행.
2. 사실·분량 보존 → 연어·호응·논리·직역·위장 불릿 → 묵독 흐름 순으로 점검해 대표 Before→After와 우선 조치 1~5개만 간결히 보고한다.

## 모드 B. 전권 · 다중 장 2단계 심층 교정 파이프라인 (표준)
1. **Stage 1 (1차 심층 교정)**: 대상 장을 최대 5개 배타 스쿼드(`00~03`, `04~06`, `07~09`, `10~12`, `13·14·99·부록`)로 나눠 병렬 교정한다.
2. **Stage 2 (블라인드 전 줄 비평 — Zero Context Gate)**: 이전 이력·`git diff`·린트를 넘기지 않은 새 읽기 전용 [copyeditor.md](../../agents/copyeditor.md) 4인(`00~03`, `04~07`, `08~11`, `12~부록`)을 병렬 투입해 0.1초라도 걸리는 문장을 전수 적출한다.
3. **Stage 3 (앵커 필터링 & 2차 재수술)**: 저자 직접 확정 앵커와 충돌하는 지적만 걸러 낸 뒤, 나머지 적출 전량을 배타 스쿼드로 2차 재수술한다.
4. **Stage 4 (포렌식 감사 & 실문장 보고)**: 독립 [fact-auditor.md](../../agents/fact-auditor.md) 17/17 `PASS` + `lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head` 확인 후, **실제 문장 Before → After** 중심으로 보고한다.
