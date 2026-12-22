#!/usr/bin/env node

import { readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { analyzeFile } from "./lint-manuscript.mjs";

const CHAPTER_FILE_RE = /^(?:00-prologue|\d{2}-ch\d{2}|99-epilogue)\.md$/iu;

function parseArgs(argv) {
  const opts = {
    dir: "ver 2.0/manuscript/도그파이트_2",
    ledger: "ver 2.0/docs/book-ledger.md",
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--dir") opts.dir = argv[++i];
    else if (argv[i] === "--ledger") opts.ledger = argv[++i];
  }
  return opts;
}

function replaceBlock(source, tag, inner) {
  const start = `<!-- AUTO:${tag}:START -->`;
  const end = `<!-- AUTO:${tag}:END -->`;
  const startIdx = source.indexOf(start);
  const endIdx = source.indexOf(end);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`book-ledger.md에서 ${start} ~ ${end} 마커를 찾지 못했습니다.`);
  }
  return `${source.slice(0, startIdx + start.length)}\n${inner}\n${source.slice(endIdx)}`;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const dirPath = path.resolve(opts.dir);
  const ledgerPath = path.resolve(opts.ledger);

  const names = (await readdir(dirPath))
    .filter((n) => CHAPTER_FILE_RE.test(n))
    .sort((a, b) => a.localeCompare(b, "ko"));

  const rows = [];
  const footnoteRegistry = [];

  for (const name of names) {
    const full = path.join(dirPath, name);
    const content = await readFile(full, "utf-8");
    const analysis = analyzeFile(full, content);
    rows.push(analysis);
    for (const def of analysis.footnotes.definitions) {
      const summary = def.text.replace(/\|/gu, "\\|").slice(0, 72);
      footnoteRegistry.push({
        id: def.id,
        file: name,
        summary: def.text.length > 72 ? `${summary}…` : summary,
      });
    }
  }

  const totalChars = rows.reduce((s, r) => s + r.stats.chars, 0);
  const totalNoSpace = rows.reduce((s, r) => s + r.stats.noSpace, 0);
  const totalFootnotes = rows.reduce((s, r) => s + r.stats.footnoteDefs, 0);
  const avgChars = rows.length ? Math.round(totalChars / rows.length) : 0;

  const relDir = path.relative(process.cwd(), dirPath).replaceAll("\\", "/");
  const today = new Intl.DateTimeFormat("en-CA").format(new Date());

  const statsLines = [
    `> 기준 폴더: \`${relDir}\` | 갱신일: ${today} | 총 ${rows.length}개 파일 · **${totalChars.toLocaleString()}자** (공백 제외 ${totalNoSpace.toLocaleString()}자) · 장 평균 ${avgChars.toLocaleString()}자 · 각주 ${totalFootnotes}개`,
    "",
    "| 파일 | 제목 | 공백 포함 | 공백 제외 | 문단 | 평균문단 | 1문장% | 각주 | 메모 |",
    "|------|------|----------:|----------:|-----:|---------:|-------:|-----:|------|",
  ];

  for (const r of rows) {
    const ratio = r.stats.chars / Math.max(avgChars, 1);
    const notes = [];
    if (ratio < 0.55) notes.push(`짧음(${Math.round(ratio * 100)}%)`);
    if (ratio > 1.8) notes.push(`김(${Math.round(ratio * 100)}%)`);
    if (r.signals.some((s) => s.id === "rhythm-choppy")) notes.push("호흡잘림");
    const staccato = r.signals.filter((s) => s.id === "ai-slop-staccato").length;
    if (staccato) notes.push(`단락연타 ${staccato}`);
    if (r.errors.length) notes.push(`오류 ${r.errors.length}`);
    statsLines.push(
      `| \`${r.file}\` | ${r.title.replace(/\|/gu, "\\|")} | ${r.stats.chars.toLocaleString()} | ${r.stats.noSpace.toLocaleString()} | ${r.stats.paragraphs} | ${r.stats.avgParaLen}자 | ${r.stats.oneSentencePct}% | ${r.stats.footnoteDefs} | ${notes.join(", ") || "-"} |`,
    );
  }

  const fnLines = [
    `> 기준 폴더: \`${relDir}\` | 총 ${footnoteRegistry.length}개 각주 (본문 첫 등장 순)`,
    "",
    "| 각주 ID | 첫 등장 파일 | 정의 요약 |",
    "|---------|--------------|-----------|",
  ];
  for (const f of footnoteRegistry) {
    fnLines.push(`| \`[^${f.id}]\` | \`${f.file}\` | ${f.summary} |`);
  }

  const original = await readFile(ledgerPath, "utf-8");
  let updated = replaceBlock(original, "STATS", statsLines.join("\n"));
  updated = replaceBlock(updated, "FOOTNOTES", fnLines.join("\n"));
  await writeFile(ledgerPath, updated, "utf-8");

  process.stdout.write(
    `[OK] ${path.relative(process.cwd(), ledgerPath)} 동기화 완료 (${rows.length}개 장, ${totalChars.toLocaleString()}자, 각주 ${totalFootnotes}개)\n`,
  );
}

main().catch((err) => {
  process.stderr.write(`오류: ${err.message}\n`);
  process.exitCode = 1;
});
