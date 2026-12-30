#!/usr/bin/env node
/**
 * E-Book 원고 결정론 무결성 린터 (`lint-manuscript.mjs`)
 *
 * 문장 미감·어휘 선택·호흡 지표(평균 문장 길이, 벽돌 %, 금지어 사전 등)는 모델과
 * 블라인드 편집자(`copyeditor.md`)에 맡기고, 기계가 오탐 없이 잡아야 할
 * 프로젝트 절대 가드레일(구조·각주·익명/호칭·순수성·HEAD 대비 유실 방지)만 검사한다.
 *
 * 사용법:
 *   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head
 *   node .agents/scripts/lint-manuscript.mjs "ver 3.0/manuscript/01-ch01.md" --compare-head
 *   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --fail-on-shrink --json
 */

import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const CHAPTER_FILE_RE = /^(?:00-prologue|\d{2}-ch\d{2}|99-epilogue|appendix(?:-[a-z0-9-]+)?)\.md$/iu;
const DEFAULT_DIR = "ver 3.0/manuscript";

const META_PATTERNS = [
  /(^|[\s>"'“‘(])이 장(?:은|에서는|의|을|이|에서)?(?=$|[\s.,!?'"”’)\]])/gmu,
  /(^|[\s>"'“‘(])(?:다음|이번) 장(?:은|에서는|의|을|이|에서)?(?=$|[\s.,!?'"”’)\]])/gmu,
  /(^|[\s>"'“‘(])(?:다음|이번) 기록(?:은|에서는|의|을|이|에서)?(?=$|[\s.,!?'"”’)\]])/gmu,
  /(^|[\s>"'“‘(])챕터(?:는|에서는|의|를|가|에서)?(?=$|[\s.,!?'"”’)\]])/gmu,
  /여기서 끊(?:는다|었다|기로 했다)?/gu,
];

const INTERNAL_HEADING_RE = /^##\s+(?:META|집필 메모|편집 로그|자기검증|자기검사|본문 \(교정 후\)|반영 매핑)\s*$/gmu;

const MESSENGER_PATTERNS = [
  /ㅋㅋ+|ㅎㅎ+/gu,
  /(?<![가-힣])넹(?![가-힣])/gu,
  /[가-힣]+욤(?=[.!?\s"”’)]|$)/gu,
  /(?:했|할|해|있|없|좋|맞|같|될|됨|겠)염(?=[.!?\s"”’)]|$)/gu,
];

const ANON_LEAK_RE = /(?:^|\s)[A-Z]\s*(?:작가|일러스트레이터|님)|(?:최|이|박|정|강|윤|한|신|서|권|황|안|송|류|홍)[가-힣]{0,2}\s*일러스트레이터/gu;
const HONORIFIC_LEAK_RE = /김영호(?!님)|손영익\s*대표(?!님)|염주원\s*대리(?!님)|이상민\s*(?:부장|본부장)(?!님)|조정은(?!님)/gu;

function parseArgs(argv) {
  const opts = { json: false, dir: null, files: [], compareHead: false, failOnShrink: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") opts.json = true;
    else if (arg === "--dir") opts.dir = argv[++i];
    else if (arg === "--compare-head") opts.compareHead = true;
    else if (arg === "--fail-on-shrink") {
      opts.compareHead = true;
      opts.failOnShrink = true;
    } else if (arg === "--help" || arg === "-h") opts.help = true;
    else opts.files.push(arg);
  }
  return opts;
}

function usage() {
  return `E-Book 원고 결정론 무결성 린터

사용법:
  node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head
  node .agents/scripts/lint-manuscript.mjs "ver 3.0/manuscript/01-ch01.md" --compare-head
  node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --fail-on-shrink --json
`;
}

function stripCodeBlocks(content) {
  return content.replace(/```[\s\S]*?```/gu, (block) =>
    block.split(/\r?\n/).map(() => "").join("\n"),
  );
}

function stripFootnoteDefs(content) {
  return content.replace(/^\[\^[^\]]+\]:.*(?:\r?\n(?=[ \t]+).*)*$/gmu, "").trim();
}

function matchLines(content, pattern) {
  const hits = [];
  content.split(/\r?\n/).forEach((line, idx) => {
    pattern.lastIndex = 0;
    if (pattern.test(line)) hits.push({ line: idx + 1, excerpt: line.trim().slice(0, 95) });
  });
  return hits;
}

export function parseFootnotes(content) {
  const definitions = [];
  const references = [];
  content.split(/\r?\n/).forEach((line, idx) => {
    const defMatch = line.match(/^\[\^([^\]]+)\]:\s*(.*)$/u);
    if (defMatch) {
      definitions.push({ id: defMatch[1], line: idx + 1, text: defMatch[2].trim() });
      return;
    }
    for (const m of line.matchAll(/\[\^([^\]]+)\](?!:)/gu)) {
      references.push({ id: m[1], line: idx + 1 });
    }
  });
  return { definitions, references };
}

function collectAnchors(content) {
  return {
    headings: (content.match(/^#{2,3}\s+.+$/gmu) || []).length,
    visuals:
      (content.match(/^:::(?:coldopen|diagram|compare)\b/gmu) || []).length +
      (content.match(/!\[[^\]]*\]\([^)]+\)/gu) || []).length,
    footnoteIds: new Set(parseFootnotes(content).definitions.map((d) => d.id)),
  };
}

function getHeadContent(filePath) {
  try {
    const rel = path.relative(process.cwd(), filePath).replaceAll("\\", "/");
    return execSync(`git show "HEAD:${rel}"`, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

export function analyzeFile(filePath, content, opts = {}) {
  const cleaned = stripCodeBlocks(content);
  const bodyOnly = stripFootnoteDefs(cleaned);
  const bodyNoQuotes = bodyOnly.replace(/“[^”]*”|"[^"]*"/gu, " ");
  const errors = [];
  const warnings = [];

  // 1. 마크다운 · 구조 무결성
  const h1s = [...cleaned.matchAll(/^#\s+(.+)$/gmu)];
  const title = h1s[0]?.[1]?.trim() || "(H1 없음)";
  if (h1s.length !== 1) {
    errors.push({ id: "h1-count", message: `H1 제목은 정확히 1개여야 함 (현재 ${h1s.length}개)` });
  }

  if ((cleaned.match(/\*\*/gu)?.length || 0) % 2 !== 0) {
    errors.push({ id: "markdown-bold", message: "닫히지 않은 `**` 볼드 마커가 있음" });
  }

  const openFences = (cleaned.match(/^:::(?:coldopen|compare)\b/gmu) || []).length;
  const closeFences = (cleaned.match(/^:::\s*$/gmu) || []).length;
  if (openFences !== closeFences) {
    errors.push({
      id: "directive-unclosed",
      message: `닫히지 않은 :::coldopen/:::compare 블록 (열림 ${openFences} / 닫힘 ${closeFences})`,
    });
  }

  for (const link of cleaned.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/gu)) {
    const href = link[1].trim().replace(/^<|>$/gu, "").split(/\s+/u)[0];
    if (/^(?:https?:|mailto:|#)/iu.test(href)) continue;
    const target = href.split("#")[0];
    if (!target) continue;
    try {
      const resolved = path.resolve(path.dirname(filePath), decodeURIComponent(target));
      if (!existsSync(resolved)) {
        errors.push({ id: "link-missing", message: `존재하지 않는 상대 링크/이미지: ${href}` });
      }
    } catch {
      errors.push({ id: "link-invalid", message: `해석할 수 없는 상대 링크: ${href}` });
    }
  }

  // 2. 독자 본문 순수성 · 프로젝트 절대 가드레일
  for (const re of META_PATTERNS) {
    for (const hit of matchLines(bodyOnly, re)) {
      errors.push({ id: "body-meta", message: "본문에 구조 메타 표현이 있음", ...hit });
    }
  }
  for (const hit of matchLines(cleaned, INTERNAL_HEADING_RE)) {
    errors.push({ id: "internal-heading", message: "내부 작업 헤딩이 독자 본문에 남아 있음", ...hit });
  }
  for (const hit of matchLines(cleaned, /\b(?:TODO|TBD|FIXME)\b/gu)) {
    errors.push({ id: "placeholder", message: "미해결 작업 표지(TODO/TBD/FIXME)가 남아 있음", ...hit });
  }
  for (const re of MESSENGER_PATTERNS) {
    for (const hit of matchLines(bodyOnly, re)) {
      errors.push({ id: "messenger-tone", message: "메신저·SNS 표기가 본문에 남아 있음", ...hit });
    }
  }
  for (const hit of matchLines(bodyOnly, /`[^`]+`/gu)) {
    errors.push({ id: "inline-backtick", message: "독자 본문에 인라인 백틱(`)이 남아 있음", ...hit });
  }
  for (const hit of matchLines(bodyOnly, ANON_LEAK_RE)) {
    errors.push({ id: "anon-leak", message: "외부 일러스트레이터 성씨·이니셜 노출 의심", ...hit });
  }
  for (const hit of matchLines(bodyNoQuotes, HONORIFIC_LEAK_RE)) {
    errors.push({ id: "honorific-missing", message: "존칭 대상 경칭('님') 누락", ...hit });
  }
  for (const hit of matchLines(cleaned, /(?<=\S)  (?=\S)/gu)) {
    warnings.push({ id: "double-space", message: "문장 내 이중 공백", ...hit });
  }

  // 3. 각주 기본 검사
  const footnotes = parseFootnotes(cleaned);
  for (const def of footnotes.definitions) {
    if (!def.text) {
      errors.push({ id: "footnote-def-empty", line: def.line, message: `각주 [^${def.id}] 정의문이 비어 있음` });
    }
  }

  // 4. HEAD 대비 분량·구조 유실 방지
  const bodyChars = bodyOnly.replace(/\r/gu, "").length;
  const bodyNoSpace = bodyOnly.replace(/\s+/gu, "").length;
  let headBodyChars = null;
  let headRatioPct = null;

  if (opts.compareHead) {
    const headRaw = getHeadContent(filePath);
    if (headRaw !== null) {
      const headCleaned = stripCodeBlocks(headRaw);
      headBodyChars = stripFootnoteDefs(headCleaned).replace(/\r/gu, "").length;
      headRatioPct = headBodyChars ? Number(((bodyChars / headBodyChars) * 100).toFixed(1)) : 100;
      if (headRatioPct < 100) {
        const entry = {
          id: "volume-shrink",
          message: `HEAD 대비 분량 축소 (${headBodyChars}자 → ${bodyChars}자, ${headRatioPct}%)`,
        };
        if (opts.failOnShrink) errors.push(entry);
        else warnings.push(entry);
      }

      const prev = collectAnchors(headCleaned);
      const curr = collectAnchors(cleaned);
      if (curr.headings < prev.headings) {
        warnings.push({ id: "heading-drop", message: `HEAD 대비 H2/H3 소절 수 감소 (${prev.headings} → ${curr.headings})` });
      }
      if (curr.visuals < prev.visuals) {
        warnings.push({ id: "visual-drop", message: `HEAD 대비 시각자료 태그/이미지 감소 (${prev.visuals} → ${curr.visuals})` });
      }
      const droppedFns = [...prev.footnoteIds].filter((id) => !curr.footnoteIds.has(id));
      if (droppedFns.length) {
        warnings.push({ id: "footnote-drop", message: `HEAD 대비 삭제된 각주 ID: ${droppedFns.join(", ")}` });
      }
    }
  }

  return {
    file: path.basename(filePath),
    path: filePath,
    title,
    stats: {
      bodyChars,
      bodyNoSpace,
      headBodyChars,
      headRatioPct,
      footnoteDefs: footnotes.definitions.length,
    },
    footnotes,
    errors,
    warnings,
  };
}

export function checkBookFootnotes(analyses) {
  const bookErrors = [];
  const refMap = new Map();
  const defMap = new Map();

  for (const item of analyses) {
    const { references, definitions } = item.footnotes;
    const refOrder = [...new Set(references.map((r) => r.id))];
    const defOrder = definitions.map((d) => d.id);
    const commonDef = defOrder.filter((id) => refOrder.includes(id));
    const expected = refOrder.filter((id) => defOrder.includes(id));
    if (commonDef.join("\0") !== expected.join("\0")) {
      bookErrors.push({ id: "footnote-order", file: item.file, message: "각주 정의 순서가 본문 첫 등장 순서와 다름" });
    }
    for (const r of references) (refMap.get(r.id) || refMap.set(r.id, []).get(r.id)).push({ file: item.file, line: r.line });
    for (const d of definitions) (defMap.get(d.id) || defMap.set(d.id, []).get(d.id)).push({ file: item.file, line: d.line });
  }

  for (const id of new Set([...refMap.keys(), ...defMap.keys()])) {
    const refs = refMap.get(id) || [];
    const defs = defMap.get(id) || [];
    if (refs.length > 1) bookErrors.push({ id: "footnote-ref-duplicate", footnoteId: id, message: `각주 [^${id}] 본문 참조 ${refs.length}회 중복` });
    if (defs.length > 1) bookErrors.push({ id: "footnote-def-duplicate", footnoteId: id, message: `각주 [^${id}] 정의 ${defs.length}회 중복` });
    if (refs.length && !defs.length) bookErrors.push({ id: "footnote-def-missing", footnoteId: id, message: `각주 [^${id}] 정의 누락 (${refs[0].file}:${refs[0].line})` });
    if (defs.length && !refs.length) bookErrors.push({ id: "footnote-ref-missing", footnoteId: id, message: `각주 [^${id}] 본문 참조 누락 (${defs[0].file}:${defs[0].line})` });
    if (refs.length === 1 && defs.length === 1 && refs[0].file !== defs[0].file) {
      bookErrors.push({ id: "footnote-file-mismatch", footnoteId: id, message: `각주 [^${id}] 참조(${refs[0].file})와 정의(${defs[0].file}) 파일 불일치` });
    }
  }

  return bookErrors;
}

async function listChapterFiles(dirPath) {
  const entries = await readdir(dirPath);
  return entries
    .filter((name) => CHAPTER_FILE_RE.test(name))
    .sort((a, b) => a.localeCompare(b, "ko"))
    .map((name) => path.join(dirPath, name));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    process.stdout.write(usage());
    return;
  }

  const startedAt = Date.now();
  let targetFiles = [];
  let bookDir = null;
  let singleMode = false;

  if (opts.dir || !opts.files.length) {
    bookDir = path.resolve(opts.dir || DEFAULT_DIR);
    targetFiles = await listChapterFiles(bookDir);
  } else {
    singleMode = opts.files.length === 1;
    targetFiles = opts.files.map((f) => path.resolve(f));
    if ((await stat(targetFiles[0])).isDirectory()) {
      bookDir = targetFiles[0];
      targetFiles = await listChapterFiles(bookDir);
      singleMode = false;
    } else {
      bookDir = path.dirname(targetFiles[0]);
    }
  }

  const bookFiles = bookDir ? await listChapterFiles(bookDir) : targetFiles;
  const targetSet = new Set(targetFiles.map((f) => path.resolve(f)));
  const bookAnalyses = [];
  for (const file of bookFiles) {
    const content = await readFile(file, "utf-8");
    const isTarget = targetSet.has(path.resolve(file));
    bookAnalyses.push(analyzeFile(file, content, { compareHead: opts.compareHead && isTarget, failOnShrink: opts.failOnShrink }));
  }

  const results = bookAnalyses.filter((a) => targetSet.has(path.resolve(a.path)));
  const bookFootnoteErrors = checkBookFootnotes(bookAnalyses);
  const relevantBookErrors = singleMode
    ? bookFootnoteErrors.filter((e) => !e.file || e.file === results[0]?.file || e.message.includes(results[0]?.file))
    : bookFootnoteErrors;

  const totalErrors = results.reduce((s, r) => s + r.errors.length, 0) + relevantBookErrors.length;
  const totalWarnings = results.reduce((s, r) => s + r.warnings.length, 0);
  const elapsedMs = Date.now() - startedAt;
  const totalBodyChars = results.reduce((s, r) => s + r.stats.bodyChars, 0);
  const totalBodyNoSp = results.reduce((s, r) => s + r.stats.bodyNoSpace, 0);
  const totalFootnotes = results.reduce((s, r) => s + r.stats.footnoteDefs, 0);
  const headSum = results.every((r) => r.stats.headBodyChars !== null)
    ? results.reduce((s, r) => s + r.stats.headBodyChars, 0)
    : null;

  const payload = {
    passed: totalErrors === 0,
    elapsedMs,
    filesChecked: results.length,
    totalBodyChars,
    totalBodyNoSp,
    headBodyChars: headSum,
    headRatioPct: headSum ? Number(((totalBodyChars / headSum) * 100).toFixed(2)) : null,
    totalFootnotes,
    totalErrors,
    totalWarnings,
    bookFootnoteErrors: relevantBookErrors,
    files: results.map(({ footnotes, ...rest }) => rest),
  };

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    const status = payload.passed ? "PASS" : "FAIL";
    const headInfo = headSum
      ? ` | HEAD 대비 ${payload.headRatioPct}% (${totalBodyChars - headSum >= 0 ? "+" : ""}${totalBodyChars - headSum}자)`
      : "";
    process.stdout.write(
      `[${status}] ${results.length}개 파일 검사 (${elapsedMs}ms) | Errors: ${totalErrors} | Warnings: ${totalWarnings}\n` +
      `본문 합계: ${totalBodyChars.toLocaleString()}자 (공백 제외 ${totalBodyNoSp.toLocaleString()}자)${headInfo} | 각주: ${totalFootnotes}개\n`,
    );
    if (relevantBookErrors.length) {
      process.stdout.write("\n[권 단위 각주 오류]\n");
      for (const e of relevantBookErrors) process.stdout.write(`  - (${e.id}) ${e.message}\n`);
    }
    for (const r of results) {
      const mark = r.errors.length ? "FAIL" : r.warnings.length ? "WARN" : "OK  ";
      const ratioStr = r.stats.headRatioPct !== null ? ` (${r.stats.headRatioPct}%)` : "";
      process.stdout.write(
        `${mark} ${r.file.padEnd(20)} | ${String(r.stats.bodyChars).padStart(5)}자${ratioStr.padEnd(9)} | 각주 ${String(r.stats.footnoteDefs).padStart(2)}\n`,
      );
      for (const e of r.errors) {
        process.stdout.write(`  [ERR:${e.id}]${e.line ? ` L${e.line}` : ""} ${e.message}${e.excerpt ? ` :: ${e.excerpt}` : ""}\n`);
      }
      for (const w of r.warnings) {
        process.stdout.write(`  [WARN:${w.id}]${w.line ? ` L${w.line}` : ""} ${w.message}${w.excerpt ? ` :: ${w.excerpt}` : ""}\n`);
      }
    }
  }

  if (!payload.passed) process.exitCode = 2;
}

const entry = process.argv[1]?.replaceAll("\\", "/");
if (entry && (import.meta.url === `file:///${entry}` || entry.endsWith("lint-manuscript.mjs"))) {
  main().catch((err) => {
    process.stderr.write(`오류: ${err.message}\n`);
    process.exitCode = 1;
  });
}
