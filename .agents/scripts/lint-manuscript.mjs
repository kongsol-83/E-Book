#!/usr/bin/env node
/**
 * E-Book 0.1초 원고 린트 (v3.0 — 구조·무결성·분량 보존·자연 호흡 진단)
 *
 * 과거 v3~v9의 기계적 어휘 할당량(의 비율, 에세이 어미 %, 1인칭 횟수, 한자어 단속)을
 * 전면 폐기하고, 실제 출간 결함(Hard Errors)과 구조적 AI 호흡·분량 축소 신호만 정밀 검사한다.
 *
 * 사용법:
 *   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --compare-head
 *   node .agents/scripts/lint-manuscript.mjs "ver 3.0/manuscript/01-ch01.md" --compare-head
 *   node .agents/scripts/lint-manuscript.mjs --dir "ver 3.0/manuscript" --json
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

const INTERNAL_HEADING_PATTERNS = [
  /^##\s+(?:META|집필 메모|편집 로그|자기검증|자기검사|본문 \(교정 후\)|반영 매핑)\s*$/gmu,
];

const MESSENGER_PATTERNS = [
  /ㅋㅋ+|ㅎㅎ+/gu,
  /(?<![가-힣])넹(?![가-힣])/gu,
  /[가-힣]+욤(?=[.!?\s"”’)]|$)/gu,
  /(?:했|할|해|있|없|좋|맞|같|될|됨|겠)염(?=[.!?\s"”’)]|$)/gu,
];

const ANON_LEAK_RE = /(?:^|\s)[A-Z]\s*(?:작가|일러스트레이터|님)|(?:최|이|박|정|강|윤|한|신|서|권|황|안|송|류|홍)[가-힣]{0,2}\s*일러스트레이터/gu;
const HONORIFIC_LEAK_RE = /김영호(?!님)|손영익\s*대표(?!님)/gu;

// 오탐 0% 수준의 확실한 AI 추상 감정 라벨 · 2층 쇠맛 클리셰 · 올드 수필체 · 경박 속어 차단
const BANNED_AI_PATTERNS = [
  { label: "AI 추상 감정 라벨", re: /감회가\s*남달랐다|실감이\s*(?:났|나|들)|목이\s*메는\s*듯한|가슴\s*한쪽이\s*확\s*뜨거워|반가움보다\s*얼떨떨함이/gu },
  { label: "AI 부정 대구", re: /(?:단순한|단지)\s+[^.\n]{1,35}?(?:이|가)\s*아니라/gu },
  { label: "AI 교훈 종결", re: /결론적으로|큰\s*교훈을\s*얻었다|가치를\s*깨달았다|잊지\s*말아야\s*한다/gu },
  { label: "올드 수필·금기 어미", re: /(?:지\s*않은가|지\s*않겠는가|(?:법|마련|노릇)이(?:다|었다|ㄴ데)|마련인데|(?:니까|지만|으니|는데|테니)\s+말이다|던\s*터(?:라|였다)|할\s*리\s*없었|할\s*리\s*없다|바뀔\s*리\s*없다)/gu },
  { label: "AI 상투어·치환 퇴행", re: /고스란히|(?<![가-힣])비로소(?![가-힣])/gu },
  { label: "이중피동·명백한 비문", re: /건너뛰어지|딴판\s*같은|가족\s*단위\s*신작|서면\s*작가\s*인터뷰|이름값답게/gu },
  { label: "단행본 품격 이탈", re: /(?<![가-힣])진상(?:도|이|은|을)|어깨를\s*나란히\(\?\)|내향형\s*I|(?<![가-힣])어버버|사흘\s*삽질|새벽\s*대격변/gu },
  { label: "2층 쇠맛 관용구·죽은 은유", re: /발목을\s*잡|불씨를\s*던|규칙의\s*민낯|냉정하게\s*시험대|패배의\s*무게|버려야\s*할\s*것의\s*무게|지나온\s*거리가\s*옷|1차\s*작업의\s*마침표|메모장은\s*아직\s*덮지|여기서\s*멈추기엔\s*이미\s*너무\s*멀리|따라와\s*주었다/gu },
  { label: "영어 회상 프레임", re: /(?:는\s*밤이었다|던\s*무렵이었다|은\s*시점이었다|던\s*참이었다|던\s*시절이었다)/gu },
];

const METALLIC_HEADING_PATTERNS = [
  { label: "헤딩 번역투 `, 그리고 `", re: /^#{1,2}\s+.*,\s*그리고\s+/gmu },
  { label: "헤딩 번역투 `~의 벽`/`줄다리기`/`내 손을 떠나`", re: /^#{1,2}\s+.*(?:의\s*벽|줄다리기|내\s*손을\s*떠나|다음\s*판|왜\s+[^\n]+했는가)/gmu },
  { label: "헤딩 번역투 `~ 사이(에서)`/`~기까지`", re: /^#{1,2}\s+.*(?:사이에서?|기까지)\s*$/gmu },
];

const COPYEDIT_PATTERNS = [
  { label: "올려 놓", re: /올려 놓/gu },
  { label: "떠올 릴", re: /떠올 릴/gu },
  { label: "곰곰히", re: /곰곰히/gu },
  { label: "다행이도", re: /다행이도/gu },
  { label: "것 이다", re: /것 이다/gu },
  { label: "맞닿드리", re: /맞닿드리/gu },
  { label: "겹말(다음 차기작/KTDA 협회/부터 먼저/여 명쯤/꼬박 ~쯤)", re: /다음\s*차기작|KTDA\s*협회|부터\s+먼저|여\s*명쯤|꼬박\s+\S+쯤/gu },
  { label: "문장 중 이중 공백", re: /(?<=\S)  (?=\S)/gu },
];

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
  return `E-Book 0.1초 원고 린트 (v3.0 — 무결성 · 분량 보존 · 자연 호흡 진단)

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
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    pattern.lastIndex = 0;
    if (pattern.test(line)) {
      hits.push({ line: idx + 1, excerpt: line.trim().slice(0, 95) });
    }
  });
  return hits;
}

export function parseFootnotes(content) {
  const definitions = [];
  const references = [];
  const lines = content.split(/\r?\n/);

  lines.forEach((line, idx) => {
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

function extractBodyParagraphs(content) {
  const lines = content.split(/\r?\n/);
  const paragraphs = [];
  let current = [];
  let startLine = 1;
  let inDirective = false;

  const flush = () => {
    if (!current.length) return;
    const text = current.join(" ").trim();
    if (
      text &&
      !text.startsWith("#") &&
      !text.startsWith(">") &&
      !text.startsWith("![") &&
      !text.startsWith(":::") &&
      !/^\[\^[^\]]+\]:/u.test(text) &&
      !/^[-*+]\s/u.test(text) &&
      !/^---+$/.test(text)
    ) {
      paragraphs.push({ line: startLine, text });
    }
    current = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (/^:::(?:coldopen|compare)\b/u.test(line)) {
      flush();
      inDirective = true;
      return;
    }
    if (inDirective) {
      if (line === ":::") inDirective = false;
      return;
    }
    if (/^:::diagram\b/u.test(line)) {
      flush();
      return;
    }
    if (!line || /^(?:#|>|!\[|\[\^[^\]]+\]:|---+$)/u.test(line)) {
      flush();
    } else {
      if (!current.length) startLine = idx + 1;
      current.push(line);
    }
  });
  flush();
  return paragraphs;
}

function splitSentences(text) {
  const clean = text.replace(/\[\^[^\]]+\]/gu, "").replace(/\*\*/gu, "").trim();
  if (!clean) return [];
  return clean
    .split(/(?<=[.!?])\s+(?=[가-힣A-Za-z0-9“"‘'(\[〈《])/u)
    .map((s) => s.trim())
    .filter(Boolean);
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
  const errors = [];
  const signals = [];

  // 1. Hard Errors (구조·무결성·금지 표기)
  const h1s = [...cleaned.matchAll(/^#\s+(.+)$/gmu)];
  const title = h1s[0]?.[1]?.trim() || "(H1 없음)";
  if (h1s.length !== 1) {
    errors.push({ id: "h1-count", message: `H1 제목은 정확히 1개여야 함 (현재 ${h1s.length}개)` });
  }

  const boldCount = cleaned.match(/\*\*/gu)?.length || 0;
  if (boldCount % 2 !== 0) {
    errors.push({ id: "markdown-bold", message: "닫히지 않은 `**` 볼드 마커가 있음" });
  }

  const openFences = (cleaned.match(/^:::(?:coldopen|compare)\b/gmu) || []).length;
  const closeFences = (cleaned.match(/^:::\s*$/gmu) || []).length;
  if (openFences !== closeFences) {
    errors.push({
      id: "directive-unclosed",
      message: `닫히지 않은 :::coldopen/:::compare 블록 태그가 있음 (열림 ${openFences} / 닫힘 ${closeFences})`,
    });
  }

  for (const re of META_PATTERNS) {
    for (const hit of matchLines(bodyOnly, re)) {
      errors.push({ id: "body-meta", message: "본문에 구조 메타 표현이 있음", ...hit });
    }
  }

  for (const re of INTERNAL_HEADING_PATTERNS) {
    for (const hit of matchLines(cleaned, re)) {
      errors.push({ id: "internal-heading", message: "내부 작업 헤딩이 독자 본문에 남아 있음", ...hit });
    }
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

  for (const hit of matchLines(bodyOnly.replace(/“[^”]*”|"[^"]*"/gu, " "), HONORIFIC_LEAK_RE)) {
    errors.push({ id: "honorific-missing", message: "존칭 대상('김영호님'/'손영익 대표님') 경칭 누락", ...hit });
  }

  for (const link of cleaned.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/gu)) {
    const href = link[1].trim().replace(/^<|>$/gu, "").split(/\s+/u)[0];
    if (/^(?:https?:|mailto:|#)/iu.test(href)) continue;
    const withoutFrag = href.split("#")[0];
    if (!withoutFrag) continue;
    try {
      const resolved = path.resolve(path.dirname(filePath), decodeURIComponent(withoutFrag));
      if (!existsSync(resolved)) {
        errors.push({ id: "link-missing", message: `존재하지 않는 상대 링크/이미지: ${href}` });
      }
    } catch {
      errors.push({ id: "link-invalid", message: `해석할 수 없는 상대 링크: ${href}` });
    }
  }

  // 2. 분량 · 호흡 · 구조적 AI 진단 (Soft Signals — 단어 할당량 없음)
  const bodyChars = bodyOnly.replace(/\r/gu, "").length;
  const bodyNoSpace = bodyOnly.replace(/\s+/gu, "").length;
  const totalChars = content.replace(/\r/gu, "").length;

  let headBodyChars = null;
  let headRatioPct = null;
  if (opts.compareHead) {
    const headRaw = getHeadContent(filePath);
    if (headRaw !== null) {
      headBodyChars = stripFootnoteDefs(stripCodeBlocks(headRaw)).replace(/\r/gu, "").length;
      headRatioPct = headBodyChars ? Number(((bodyChars / headBodyChars) * 100).toFixed(1)) : 100;
      if (headRatioPct < 100) {
        const entry = {
          id: "volume-shrink",
          message: `HEAD 대비 분량 축소 감지 (${headBodyChars}자 → ${bodyChars}자, ${headRatioPct}% — 분량 축소 금지)`,
        };
        if (opts.failOnShrink) errors.push(entry);
        else signals.push(entry);
      }
    }
  }

  const paragraphs = extractBodyParagraphs(cleaned);
  const allSents = [];
  let staccatoRuns = 0;

  for (const p of paragraphs) {
    const pSents = splitSentences(p.text);
    let shortStreak = 0;
    for (const s of pSents) {
      allSents.push({ line: p.line, text: s, len: s.length });
      if (s.length > 90) {
        signals.push({
          id: "sent-monster",
          line: p.line,
          message: `90자 초과 비대 복문 (${s.length}자) — 두 호흡으로 분리 권장`,
          excerpt: s.slice(0, 95),
        });
      }
      if (s.length < 30) {
        shortStreak += 1;
        if (shortStreak === 5) {
          staccatoRuns += 1;
          signals.push({
            id: "sent-staccato",
            line: p.line,
            message: "30자 미만 단문 5연타 이상(스타카토 과교정) — 자연스러운 중문 호흡 혼합 권장",
            excerpt: p.text.slice(0, 90),
          });
        }
      } else {
        shortStreak = 0;
      }
    }
  }

  const avgSentLen = allSents.length
    ? Number((allSents.reduce((a, s) => a + s.len, 0) / allSents.length).toFixed(1))
    : 0;
  const shortSentPct = allSents.length
    ? Math.round((allSents.filter((s) => s.len < 30).length / allSents.length) * 100)
    : 0;
  const gt90Count = allSents.filter((s) => s.len > 90).length;

  const avgParaLen = paragraphs.length
    ? Math.round(paragraphs.reduce((a, p) => a + p.text.length, 0) / paragraphs.length)
    : 0;
  const brickCount = paragraphs.filter((p) => p.text.length >= 170 && p.text.length <= 330).length;
  const brickPct = paragraphs.length ? Math.round((brickCount / paragraphs.length) * 100) : 0;
  const oneSentParas = paragraphs.filter((p) => splitSentences(p.text).length <= 1).length;
  const shortParaCount = paragraphs.filter((p) => p.text.length <= 120 && splitSentences(p.text).length <= 2).length;
  const shortParaPct = paragraphs.length ? Math.round((shortParaCount / paragraphs.length) * 100) : 0;

  // 짧은 단락 4연타 이상 또는 웹소설식 단락 과밀(25% 초과)
  let shortParaRun = [];
  const flushParaRun = () => {
    if (shortParaRun.length >= 4) {
      signals.push({
        id: "para-staccato",
        line: shortParaRun[0].line,
        message: `1~2문장 짧은 단락 ${shortParaRun.length}개 연속 — 묵독 호흡 결합 권장`,
        excerpt: shortParaRun[0].text.slice(0, 75),
      });
    }
    shortParaRun = [];
  };
  for (const p of paragraphs) {
    if (p.text.length <= 120 && splitSentences(p.text).length <= 2) shortParaRun.push(p);
    else flushParaRun();
  }
  flushParaRun();

  const oneSentPct = paragraphs.length ? Math.round((oneSentParas / paragraphs.length) * 100) : 0;
  if (paragraphs.length >= 12 && oneSentPct > 30) {
    signals.push({
      id: "para-webnovel-chop",
      message: `1문장 단독 단락 비중 과다 (${oneSentPct}% — 단행본 호흡 30% 이하 권장)`,
    });
  }
  if (oneSentParas >= 4) {
    signals.push({
      id: "metallic-1s-excess",
      message: `극적 1문장 단독 단락 과다 (${oneSentParas}개 — 장당 0~2개 절제 권장)`,
    });
  }
  if (paragraphs.length >= 12 && brickPct > 78) {
    signals.push({
      id: "para-brick-heavy",
      message: `규격 벽돌 단락(170~330자) 편중 (${brickPct}% — 호흡 완급 변주 권장)`,
    });
  }

  // 확실한 AI 추상 감정 라벨 · 2층 쇠맛 · 올드 수필체 · 품격 이탈 (직접 인용 제외)
  const proseNoQuotes = bodyOnly.replace(/“[^”]*”|"[^"]*"/gu, " ");
  for (const { label, re } of BANNED_AI_PATTERNS) {
    for (const hit of matchLines(proseNoQuotes, re)) {
      signals.push({ id: "ai-pattern", message: `${label} 검출`, ...hit });
    }
  }
  for (const { label, re } of METALLIC_HEADING_PATTERNS) {
    for (const hit of matchLines(bodyOnly, re)) {
      signals.push({ id: "metallic-heading", message: `${label}`, ...hit });
    }
  }

  for (const { label, re } of COPYEDIT_PATTERNS) {
    for (const hit of matchLines(cleaned, re)) {
      signals.push({ id: "copyedit", message: `교정 후보 (${label})`, ...hit });
    }
  }

  const footnotes = parseFootnotes(cleaned);
  for (const def of footnotes.definitions) {
    if (!def.text) {
      errors.push({ id: "footnote-def-empty", line: def.line, message: `각주 [^${def.id}] 정의문이 비어 있음` });
    }
  }

  return {
    file: path.basename(filePath),
    path: filePath,
    title,
    stats: {
      totalChars,
      bodyChars,
      bodyNoSpace,
      headBodyChars,
      headRatioPct,
      paragraphs: paragraphs.length,
      avgParaLen,
      avgSentLen,
      shortSentPct,
      gt90Count,
      staccatoRuns,
      brickPct,
      oneSentParas,
      shortParaPct,
      footnoteDefs: footnotes.definitions.length,
    },
    footnotes,
    errors,
    signals,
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
      bookErrors.push({
        id: "footnote-order",
        file: item.file,
        message: "각주 정의 블록 순서가 본문 첫 등장 순서와 다름",
      });
    }
    for (const r of references) {
      const list = refMap.get(r.id) || [];
      list.push({ file: item.file, line: r.line });
      refMap.set(r.id, list);
    }
    for (const d of definitions) {
      const list = defMap.get(d.id) || [];
      list.push({ file: item.file, line: d.line });
      defMap.set(d.id, list);
    }
  }

  for (const id of new Set([...refMap.keys(), ...defMap.keys()])) {
    const refs = refMap.get(id) || [];
    const defs = defMap.get(id) || [];
    if (refs.length > 1) {
      bookErrors.push({
        id: "footnote-ref-duplicate",
        footnoteId: id,
        message: `각주 [^${id}] 본문 참조가 권 전체에 ${refs.length}회 중복됨 (${refs.map((x) => `${x.file}:${x.line}`).join(", ")})`,
      });
    }
    if (defs.length > 1) {
      bookErrors.push({
        id: "footnote-def-duplicate",
        footnoteId: id,
        message: `각주 [^${id}] 정의가 권 전체에 ${defs.length}회 중복됨 (${defs.map((x) => `${x.file}:${x.line}`).join(", ")})`,
      });
    }
    if (refs.length && !defs.length) {
      bookErrors.push({
        id: "footnote-def-missing",
        footnoteId: id,
        message: `각주 [^${id}] 정의가 없음 (${refs.map((x) => `${x.file}:${x.line}`).join(", ")})`,
      });
    }
    if (defs.length && !refs.length) {
      bookErrors.push({
        id: "footnote-ref-missing",
        footnoteId: id,
        message: `각주 [^${id}] 본문 참조가 없음 (${defs.map((x) => `${x.file}:${x.line}`).join(", ")})`,
      });
    }
    if (refs.length === 1 && defs.length === 1 && refs[0].file !== defs[0].file) {
      bookErrors.push({
        id: "footnote-file-mismatch",
        footnoteId: id,
        message: `각주 [^${id}] 참조(${refs[0].file})와 정의(${defs[0].file}) 파일이 다름`,
      });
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
    const firstStat = await stat(targetFiles[0]);
    if (firstStat.isDirectory()) {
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

  const totalHardErrors = results.reduce((s, r) => s + r.errors.length, 0) + relevantBookErrors.length;
  const totalSignals = results.reduce((s, r) => s + r.signals.length, 0);
  const elapsedMs = Date.now() - startedAt;

  const totalBodyChars = results.reduce((s, r) => s + r.stats.bodyChars, 0);
  const totalBodyNoSp = results.reduce((s, r) => s + r.stats.bodyNoSpace, 0);
  const totalFootnotes = results.reduce((s, r) => s + r.stats.footnoteDefs, 0);
  const meanSentLen = results.length
    ? Number((results.reduce((s, r) => s + r.stats.avgSentLen, 0) / results.length).toFixed(1))
    : 0;
  const totalGt90 = results.reduce((s, r) => s + r.stats.gt90Count, 0);
  const headSum = results.every((r) => r.stats.headBodyChars !== null)
    ? results.reduce((s, r) => s + r.stats.headBodyChars, 0)
    : null;

  const payload = {
    passed: totalHardErrors === 0,
    elapsedMs,
    scope: bookDir || targetFiles[0],
    filesChecked: results.length,
    totalBodyChars,
    totalBodyNoSp,
    headBodyChars: headSum,
    headRatioPct: headSum ? Number(((totalBodyChars / headSum) * 100).toFixed(2)) : null,
    meanSentLen,
    totalGt90,
    totalFootnotes,
    totalHardErrors,
    totalSignals,
    bookFootnoteErrors: relevantBookErrors,
    files: results.map(({ footnotes, ...rest }) => rest),
  };

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    const status = payload.passed ? "PASS" : "FAIL";
    process.stdout.write(
      `[${status}] ${results.length}개 파일 검사 (${elapsedMs}ms) | Hard Errors: ${totalHardErrors} | Soft Signals: ${totalSignals}\n`,
    );
    const headInfo = headSum
      ? ` | HEAD 대비 ${payload.headRatioPct}% (${totalBodyChars - headSum >= 0 ? "+" : ""}${totalBodyChars - headSum}자)`
      : "";
    process.stdout.write(
      `본문 합계: ${totalBodyChars.toLocaleString()}자 (공백 제외 ${totalBodyNoSp.toLocaleString()}자)${headInfo} | 평균 문장: ${meanSentLen}자 | >90자: ${totalGt90}건 | 각주: ${totalFootnotes}개\n`,
    );
    if (relevantBookErrors.length) {
      process.stdout.write("\n[권 단위 각주 오류]\n");
      for (const e of relevantBookErrors) process.stdout.write(`  - (${e.id}) ${e.message}\n`);
    }
    for (const r of results) {
      const mark = r.errors.length ? "FAIL" : r.signals.length ? "NOTE" : "OK  ";
      const ratioStr = r.stats.headRatioPct !== null ? ` (${r.stats.headRatioPct}%)` : "";
      process.stdout.write(
        `${mark} ${r.file.padEnd(20)} | ${String(r.stats.bodyChars).padStart(5)}자${ratioStr.padEnd(9)} | 문장 ${String(r.stats.avgSentLen).padStart(4)}자 (<30:${String(r.stats.shortSentPct).padStart(2)}% >90:${r.stats.gt90Count}) | 벽돌 ${String(r.stats.brickPct).padStart(2)}% · 1S:${r.stats.oneSentParas} · 1~2S:${String(r.stats.shortParaPct).padStart(2)}% | 각주 ${r.stats.footnoteDefs}\n`,
      );
      for (const e of r.errors) {
        process.stdout.write(`  [ERR:${e.id}]${e.line ? ` L${e.line}` : ""} ${e.message}${e.excerpt ? ` :: ${e.excerpt}` : ""}\n`);
      }
      for (const s of r.signals) {
        process.stdout.write(`  [SIG:${s.id}]${s.line ? ` L${s.line}` : ""} ${s.message}${s.excerpt ? ` :: ${s.excerpt}` : ""}\n`);
      }
    }
  }

  if (!payload.passed) process.exitCode = 2;
}

if (
  import.meta.url === `file:///${process.argv[1].replaceAll("\\", "/")}` ||
  process.argv[1]?.endsWith("lint-manuscript.mjs")
) {
  main().catch((err) => {
    process.stderr.write(`오류: ${err.message}\n`);
    process.exitCode = 1;
  });
}
