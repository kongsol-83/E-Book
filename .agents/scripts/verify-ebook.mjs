#!/usr/bin/env node
/**
 * 전자책 컴파일 산출물 무결성 검증기 (`verify-ebook.mjs`)
 *
 * `node "ver 3.0/ebook/build-ebook.mjs"` 직후 실행해 아래 7개 릴리스 게이트를 0.3초 안에 검증한다:
 * 1. `ver 3.0/ebook/index.html` ↔ `docs/index.html` 바이트 일치
 * 2. 내장 `<script>` JS 구문 무결성 (`new Function` 파싱 검증)
 * 3. 전권 99개 각주 인라인 트리거(`data-fn-id`) ↔ 정의(`class="fn-item"`) 1:1 일치
 * 4. 원시 마크다운 누출 0건 (`[^id]`, `<p>` 내 `**`, `:::coldopen|diagram|compare`)
 * 5. 상대 경로 `<img>` 에셋 실재 확인 (`ver 3.0/ebook/` 및 `docs/` 모두 존재)
 * 6. `ver 3.0/PATCH-NOTES.md` 최상단 SemVer 버전이 컴파일 HTML에 반영됨
 */

import fs from "node:fs";
import path from "node:path";

const EBOOK_HTML = path.resolve("ver 3.0/ebook/index.html");
const DOCS_HTML = path.resolve("docs/index.html");
const PATCH_NOTES = path.resolve("ver 3.0/PATCH-NOTES.md");

const errors = [];

if (!fs.existsSync(EBOOK_HTML)) errors.push("누락: ver 3.0/ebook/index.html");
if (!fs.existsSync(DOCS_HTML)) errors.push("누락: docs/index.html");

if (!errors.length) {
  const ebook = fs.readFileSync(EBOOK_HTML, "utf8");
  const docs = fs.readFileSync(DOCS_HTML, "utf8");

  if (ebook !== docs) {
    errors.push("동기화 불일치: ver 3.0/ebook/index.html ≠ docs/index.html (`build-ebook.mjs` 재실행 필요)");
  }

  // JS 구문 검증
  const scripts = [...ebook.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gu)].map((m) => m[1]);
  scripts.forEach((code, idx) => {
    if (!code.trim()) return;
    try {
      new Function(code);
    } catch (err) {
      errors.push(`JS 구문 오류 (script #${idx + 1}): ${err.message}`);
    }
  });

  // 각주 1:1 일치 검증
  const fnTriggers = (ebook.match(/data-fn-id=/gu) || []).length;
  const fnItems = (ebook.match(/class="fn-item"/gu) || []).length;
  if (fnTriggers !== fnItems || fnItems === 0) {
    errors.push(`각주 트리거/정의 불일치: triggers=${fnTriggers}, defs=${fnItems}`);
  }

  // 원시 마크다운 누출 검증
  const rawFnLeaks = ebook.match(/\[\^[a-z0-9-]+\]/giu) || [];
  if (rawFnLeaks.length) {
    errors.push(`원시 각주 마커 누출 (${rawFnLeaks.length}건): ${rawFnLeaks.slice(0, 5).join(", ")}`);
  }
  const rawBoldLeaks = ebook.match(/<p[^>]*>[^<]*\*\*[^<]*<\/p>/gu) || [];
  if (rawBoldLeaks.length) {
    errors.push(`원시 ** 볼드 누출 (${rawBoldLeaks.length}건)`);
  }
  const rawDirectives = ebook.match(/:::(?:coldopen|diagram|compare)/gu) || [];
  if (rawDirectives.length) {
    errors.push(`원시 ::: 디렉티브 누출 (${rawDirectives.length}건)`);
  }

  // 상대 경로 이미지 존재 검증 (ebook & docs 양쪽)
  const imgs = [...ebook.matchAll(/<img\b[^>]*src="([^"]+)"/gu)].map((m) => m[1]);
  for (const src of imgs) {
    if (src.startsWith("data:") || src.startsWith("http")) continue;
    const ebookImg = path.resolve("ver 3.0/ebook", src);
    const docsImg = path.resolve("docs", src);
    if (!fs.existsSync(ebookImg)) errors.push(`누락 이미지 (ebook): ${src}`);
    if (!fs.existsSync(docsImg)) errors.push(`누락 이미지 (docs): ${src}`);
  }

  // 저자 직접 편집 모드 핵심 무결성 검증
  if (!ebook.includes("const PID_SOURCES = ") || !ebook.includes('id="review-panel-edits"') || !ebook.includes('id="edit-mode-bar"')) {
    errors.push("저자 직접 편집 모드 필수 요소(PID_SOURCES / review-panel-edits / edit-mode-bar) 누락");
  }

  // 최신 PATCH-NOTES 버전 포함 확인
  let latestVer = null;
  if (fs.existsSync(PATCH_NOTES)) {
    const pn = fs.readFileSync(PATCH_NOTES, "utf8");
    const m = pn.match(/^##\s+(v\d+\.\d+\.\d+)/mu);
    if (m) {
      latestVer = m[1];
      if (!ebook.includes(latestVer)) {
        errors.push(`최신 패치노트 버전(${latestVer})이 HTML에 미반영됨`);
      }
    }
  }

  const pageMatch = ebook.match(/총\s*(\d+)p/u);

  if (errors.length) {
    process.stderr.write(`[FAIL] 전자책 빌드 검증 실패 (${errors.length}건)\n`);
    for (const e of errors) process.stderr.write(`  - ${e}\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write(
      `[PASS] 전자책 컴파일 무결성 검증 통과\n` +
      `  - HTML 동기화: ver 3.0/ebook/index.html === docs/index.html (${ebook.length.toLocaleString()} bytes)\n` +
      `  - JS 구문: PASS (${scripts.filter((s) => s.trim()).length}개 스크립트) | 각주: ${fnTriggers}/${fnItems} | 이미지: ${imgs.length}컷 (누락 0)\n` +
      `  - 원시 마크다운 누출: 0건 | 최신 패치노트: ${latestVer || "N/A"} | 추정 쪽수: ${pageMatch ? pageMatch[0] : "N/A"}\n`,
    );
  }
} else {
  process.stderr.write(`[FAIL] ${errors.join("; ")}\n`);
  process.exitCode = 1;
}
