#!/usr/bin/env node
/**
 * 전자책 컴파일 산출물 무결성 검증기 (`verify-ebook.mjs`)
 *
 * `node "ver 3.0/ebook/build-ebook.mjs"` 직후 실행해 실제 배포 결함만 검증한다:
 * 1. `ver 3.0/ebook/index.html` ↔ `docs/index.html` 바이트 일치 + `docs/.nojekyll` 존재
 * 2. 내장 `<script>` JS 구문 무결성 (`new Function`)
 * 3. 원고 챕터·도판 수 일치 및 전권 각주 트리거(`data-fn-id`) ↔ 정의(`class="fn-item"`) 1:1 일치
 * 4. 원시 마크다운 누출 0건 (`[^id]`, `<p>` 내 `**`, `:::coldopen|diagram|compare`)
 * 5. 상대 경로 `<img>` 에셋 실재 확인 (`ver 3.0/ebook/` · `docs/` 양쪽)
 * 6. 저자 직접 편집 모드 핵심 요소 & 최신 `PATCH-NOTES.md` SemVer 반영 확인
 */

import fs from "node:fs";
import path from "node:path";

const EBOOK_HTML = path.resolve("ver 3.0/ebook/index.html");
const DOCS_HTML = path.resolve("docs/index.html");
const DOCS_NOJEKYLL = path.resolve("docs/.nojekyll");
const MANUSCRIPT_DIR = path.resolve("ver 3.0/manuscript");
const PATCH_NOTES = path.resolve("ver 3.0/PATCH-NOTES.md");
const CHAPTER_FILE_RE = /^(?:00-prologue|\d{2}-ch\d{2}|99-epilogue|appendix(?:-[a-z0-9-]+)?)\.md$/iu;

const errors = [];

if (!fs.existsSync(EBOOK_HTML)) errors.push("누락: ver 3.0/ebook/index.html");
if (!fs.existsSync(DOCS_HTML)) errors.push("누락: docs/index.html");
if (!fs.existsSync(DOCS_NOJEKYLL)) errors.push("누락: docs/.nojekyll (GitHub Pages 정적 배포 필수)");

if (!errors.length) {
  const ebook = fs.readFileSync(EBOOK_HTML, "utf8");
  const docs = fs.readFileSync(DOCS_HTML, "utf8");

  if (ebook !== docs) {
    errors.push("동기화 불일치: ver 3.0/ebook/index.html ≠ docs/index.html (`build-ebook.mjs` 재실행 필요)");
  }

  // JS 구문 검증
  const scripts = [...ebook.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gu)]
    .map((m) => m[1])
    .filter((code) => code.trim());
  scripts.forEach((code, idx) => {
    try {
      new Function(code);
    } catch (err) {
      errors.push(`JS 구문 오류 (script #${idx + 1}): ${err.message}`);
    }
  });

  // 원고 대비 챕터·도판 수 일치 검증
  const chapterFiles = fs.readdirSync(MANUSCRIPT_DIR).filter((f) => CHAPTER_FILE_RE.test(f));
  const expectedDiagrams = chapterFiles.reduce((sum, f) => {
    const raw = fs.readFileSync(path.join(MANUSCRIPT_DIR, f), "utf8");
    return sum + (raw.match(/^:::diagram\b/gmu) || []).length;
  }, 0);
  const renderedChapters = (ebook.match(/class="chapter-article"/gu) || []).length;
  const renderedDiagrams = (ebook.match(/class="editorial-diagram"/gu) || []).length;
  if (renderedChapters !== chapterFiles.length) {
    errors.push(`챕터 수 불일치: 원고 ${chapterFiles.length}편 ≠ HTML ${renderedChapters}편`);
  }
  if (renderedDiagrams !== expectedDiagrams) {
    errors.push(`인라인 SVG 도판 수 불일치: 원고 ${expectedDiagrams}종 ≠ HTML ${renderedDiagrams}종`);
  }

  // 각주 1:1 일치 검증
  const fnTriggers = (ebook.match(/data-fn-id=/gu) || []).length;
  const fnItems = (ebook.match(/class="fn-item"/gu) || []).length;
  if (fnTriggers !== fnItems || fnItems === 0) {
    errors.push(`각주 트리거/정의 불일치: triggers=${fnTriggers}, defs=${fnItems}`);
  }

  // 원시 마크다운 누출 검증
  const rawFnLeaks = ebook.match(/\[\^[a-z0-9-]+\]/giu) || [];
  if (rawFnLeaks.length) errors.push(`원시 각주 마커 누출 (${rawFnLeaks.length}건): ${rawFnLeaks.slice(0, 5).join(", ")}`);
  const rawBoldLeaks = ebook.match(/<p[^>]*>[^<]*\*\*[^<]*<\/p>/gu) || [];
  if (rawBoldLeaks.length) errors.push(`원시 ** 볼드 누출 (${rawBoldLeaks.length}건)`);
  const rawDirectives = ebook.match(/:::(?:coldopen|diagram|compare)/gu) || [];
  if (rawDirectives.length) errors.push(`원시 ::: 디렉티브 누출 (${rawDirectives.length}건)`);

  // 상대 경로 이미지 실재 검증 (ebook & docs 양쪽)
  const imgs = [...ebook.matchAll(/<img\b[^>]*src="([^"]+)"/gu)].map((m) => m[1]);
  for (const src of imgs) {
    if (src.startsWith("data:") || src.startsWith("http")) continue;
    if (!fs.existsSync(path.resolve("ver 3.0/ebook", src))) errors.push(`누락 이미지 (ebook): ${src}`);
    if (!fs.existsSync(path.resolve("docs", src))) errors.push(`누락 이미지 (docs): ${src}`);
  }

  // 저자 직접 편집 모드 핵심 요소 확인
  if (!ebook.includes("const PID_SOURCES = ") || !ebook.includes('id="review-panel-edits"') || !ebook.includes('id="edit-mode-bar"')) {
    errors.push("저자 직접 편집 모드 필수 요소(PID_SOURCES / review-panel-edits / edit-mode-bar) 누락");
  }

  // 최신 PATCH-NOTES 버전 포함 확인
  let latestVer = null;
  if (fs.existsSync(PATCH_NOTES)) {
    const m = fs.readFileSync(PATCH_NOTES, "utf8").match(/^##\s+(v\d+\.\d+\.\d+)/mu);
    if (m) {
      latestVer = m[1];
      if (!ebook.includes(latestVer)) errors.push(`최신 패치노트 버전(${latestVer})이 HTML에 미반영됨`);
    }
  }

  if (errors.length) {
    process.stderr.write(`[FAIL] 전자책 빌드 검증 실패 (${errors.length}건)\n`);
    for (const e of errors) process.stderr.write(`  - ${e}\n`);
    process.exitCode = 1;
  } else {
    const pageMatch = ebook.match(/총\s*(\d+)p/u);
    process.stdout.write(
      `[PASS] 전자책 컴파일 무결성 검증 통과\n` +
      `  - 동기화: ver 3.0/ebook/index.html === docs/index.html (${ebook.length.toLocaleString()} bytes) + .nojekyll\n` +
      `  - 구조: 챕터 ${renderedChapters}편 | 도판 ${renderedDiagrams}종 | 각주 ${fnTriggers}/${fnItems} | 이미지 ${imgs.length}컷\n` +
      `  - JS 구문: PASS (${scripts.length}개) | 원시 마크다운 누출: 0건 | 패치노트: ${latestVer || "N/A"} | ${pageMatch ? pageMatch[0] : "N/A"}\n`,
    );
  }
} else {
  process.stderr.write(`[FAIL] ${errors.join("; ")}\n`);
  process.exitCode = 1;
}
