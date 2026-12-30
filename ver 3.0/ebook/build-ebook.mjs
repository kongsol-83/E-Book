#!/usr/bin/env node
/**
 * 〈게임 기획자, 보드게임을 출시하다〉 — 상용 디지털 단행본(Self-contained HTML E-Book) 빌더
 *
 * Modern Editorial Sans-Serif (Pretendard / SUIT / Noto Sans KR,
 * Light / Sepia / Dark, PDF 인쇄) 디자인 시스템으로 `ver 3.0/manuscript/*.md` 전권 17편을
 * 단일 오프라인 HTML로 컴파일한다.
 *
 * 사용법:
 *   node "ver 3.0/ebook/build-ebook.mjs"
 *   EBOOK_HIDE_RETAIL=1 node "ver 3.0/ebook/build-ebook.mjs"   # 리테일(코보게판) 비교 컷 제외 빌드
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { DIAGRAMS } from "./diagrams.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_30 = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(ROOT_30, "..");
const MANUSCRIPT_DIR = path.join(ROOT_30, "manuscript");
const PATCH_NOTES_PATH = path.join(ROOT_30, "PATCH-NOTES.md");
const ASSETS_DIR = path.join(__dirname, "assets");
const OUT_HTML = path.join(__dirname, "index.html");
const DOCS_DIR = path.join(REPO_ROOT, "docs");
const DOCS_ASSETS_DIR = path.join(DOCS_DIR, "assets");
const DOCS_HTML = path.join(DOCS_DIR, "index.html");
const DOCS_NOJEKYLL = path.join(DOCS_DIR, ".nojekyll");
const HIDE_RETAIL = process.env.EBOOK_HIDE_RETAIL === "1";
const PUBLIC_ASSET_BASE = "https://kongsol-83.github.io/E-Book/";

// Google Apps Script 웹 앱 배포 URL (ver 3.0/ebook/feedback-apps-script.gs 배포 후 입력)
const FEEDBACK_ENDPOINT =
  process.env.EBOOK_FEEDBACK_ENDPOINT ||
  "https://script.google.com/macros/s/AKfycbwKUeMihwRyETqB_ukUlCQPMSy5Sq2yF-5ra8zaJ53PSkDfG0ddNdwvvnjt5BsJxuFcxw/exec";

const PARTS = [
  {
    id: "part-1",
    short: "1부",
    period: "2023.09 — 2023.11",
    name: "첫 프로토타입",
    title: "1부. 첫 프로토타입",
    chapters: ["00-prologue.md", "01-ch01.md", "02-ch02.md", "03-ch03.md"],
    dividerBefore: "01-ch01.md",
  },
  {
    id: "part-2",
    short: "2부",
    period: "2023.11 — 2024.05",
    name: "규칙 다듬기와 디자인",
    title: "2부. 규칙 다듬기와 디자인",
    chapters: ["04-ch04.md", "05-ch05.md", "06-ch06.md"],
    dividerBefore: "04-ch04.md",
  },
  {
    id: "part-3",
    short: "3부",
    period: "2024.03 — 2025.06",
    name: "공장 발주와 정식 출시",
    title: "3부. 공장 발주와 정식 출시",
    chapters: ["07-ch07.md", "08-ch08.md", "09-ch09.md", "10-ch10.md", "11-ch11.md"],
    dividerBefore: "07-ch07.md",
  },
  {
    id: "part-4",
    short: "4부",
    period: "2025.07 — 2026.12",
    name: "해외 출간과 그 뒤의 일들",
    title: "4부. 해외 출간과 그 뒤의 일들",
    chapters: ["12-ch12.md", "13-ch13.md", "14-ch14.md", "99-epilogue.md", "appendix-bgg-faq.md"],
    dividerBefore: "12-ch12.md",
  },
];

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeJsonForScript(val) {
  return JSON.stringify(val)
    .replace(/</g, "\\u003c")
    .replace(/\[\^/g, "\\u005b^")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function splitLabelAndTitle(h1Text) {
  const m = h1Text.match(/^(프롤로그|에필로그|부록|기록\s*\d+)\.\s*(.+)$/);
  if (m) return { badge: m[1], shortTitle: m[2].trim(), fullTitle: h1Text.trim() };
  return { badge: "", shortTitle: h1Text.trim(), fullTitle: h1Text.trim() };
}

function normalizeAssetPath(rawPath) {
  let clean = rawPath.trim().replace(/\\/g, "/");
  clean = clean.replace(/^\.\.\/ebook\//, "");
  clean = clean.replace(/^\.\//, "");
  return clean;
}

function isRetailAsset(relPath) {
  return /(^|\/)retail-/i.test(relPath);
}

function verifyAssetExists(relPath, slug) {
  const absPath = path.join(__dirname, relPath);
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing visual asset "${relPath}" referenced in ${slug} (expected at ${absPath})`);
  }
}

function inlineAssetDataUri(relPath) {
  const absPath = path.join(__dirname, relPath);
  const ext = path.extname(absPath).toLowerCase();
  const mime = ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
  return `data:${mime};base64,${fs.readFileSync(absPath).toString("base64")}`;
}

function renderFigureBlock(caption, rawPath, fnDefs, slug) {
  const rel = normalizeAssetPath(rawPath);
  if (HIDE_RETAIL && isRetailAsset(rel)) return "";
  verifyAssetExists(rel, slug);
  const altText = caption.replace(/\[\^[a-zA-Z0-9_-]+\]/g, "").replace(/\*\*|\*|`/g, "").trim();
  const capHtml = caption ? `<figcaption class="figure-caption">${renderInline(caption, fnDefs, slug)}</figcaption>` : "";
  const fallbackUrl = PUBLIC_ASSET_BASE + rel;
  return (
    `<figure class="editorial-figure">` +
    `<div class="figure-frame" role="button" tabindex="0" data-zoom-src="${escapeHtml(rel)}" data-zoom-fallback="${escapeHtml(fallbackUrl)}" data-zoom-cap="${escapeHtml(altText)}" aria-label="이미지 확대 보기: ${escapeHtml(altText)}">` +
    `<img src="${escapeHtml(rel)}" data-fallback-src="${escapeHtml(fallbackUrl)}" alt="${escapeHtml(altText)}" loading="lazy" decoding="async">` +
    `<span class="figure-zoom-badge mono-label" aria-hidden="true">확대</span>` +
    `</div>` +
    `${capHtml}` +
    `</figure>`
  );
}

function renderDiagramBlock(diagramId, customCaption, fnDefs, slug) {
  const diag = DIAGRAMS[diagramId];
  if (!diag) {
    throw new Error(`Unknown inline diagram "${diagramId}" referenced in ${slug}`);
  }
  const captionText = customCaption && customCaption.trim() ? customCaption.trim() : diag.caption;
  const altCap = captionText.replace(/\[\^[a-zA-Z0-9_-]+\]/g, "").replace(/\*\*|\*|`/g, "").trim();
  const zoomAria = `도판 확대 보기: ${diag.label} — ${diag.title}`;
  return (
    `<figure class="editorial-diagram" data-diagram-id="${escapeHtml(diagramId)}" data-zoom-cap="${escapeHtml(altCap)}">` +
    `<div class="diagram-head">` +
    `<div class="diagram-head-main">` +
    `<span class="mono-label accent-text">${escapeHtml(diag.label)}</span>` +
    `<span class="diagram-title">${escapeHtml(diag.title)}</span>` +
    `</div>` +
    `<button type="button" class="diagram-zoom-btn mono-label" data-zoom-diagram="${escapeHtml(diagramId)}" aria-label="${escapeHtml(zoomAria)}">확대</button>` +
    `</div>` +
    `<div class="diagram-stage" role="button" tabindex="0" data-zoom-diagram="${escapeHtml(diagramId)}" aria-label="${escapeHtml(zoomAria)}">${diag.svg}</div>` +
    `<figcaption class="figure-caption">${renderInline(captionText, fnDefs, slug)}</figcaption>` +
    `</figure>`
  );
}

function renderCompareBlock(title, items, caption, fnDefs, slug) {
  const visibleItems = items
    .map((item) => {
      const rel = normalizeAssetPath(item.path);
      return { ...item, rel, retail: isRetailAsset(rel) };
    })
    .filter((item) => !(HIDE_RETAIL && item.retail));

  if (visibleItems.length === 0) return "";

  for (const item of visibleItems) {
    verifyAssetExists(item.rel, slug);
  }

  // If retail side was hidden leaving a single image, render cleanly as a standard editorial figure
  if (visibleItems.length === 1) {
    const only = visibleItems[0];
    const singleCap = caption || `${only.label}${title ? ` — ${title}` : ""}`;
    return renderFigureBlock(singleCap, only.rel, fnDefs, slug);
  }

  const headHtml = title
    ? `<div class="compare-head"><span class="mono-label accent-text">전 · 후 비교</span><span class="compare-title">${escapeHtml(title)}</span></div>`
    : `<div class="compare-head"><span class="mono-label accent-text">전 · 후 비교</span><span class="compare-title">단계별 실물 비교</span></div>`;

  const cardsHtml = visibleItems
    .map((item) => {
      const altText = item.label.replace(/\[\^[a-zA-Z0-9_-]+\]/g, "").replace(/\*\*|\*|`/g, "").trim();
      const fallbackUrl = PUBLIC_ASSET_BASE + item.rel;
      return (
        `<div class="compare-card">` +
        `<div class="compare-badge mono-label">${escapeHtml(item.label)}</div>` +
        `<div class="compare-frame" role="button" tabindex="0" data-zoom-src="${escapeHtml(item.rel)}" data-zoom-fallback="${escapeHtml(fallbackUrl)}" data-zoom-cap="${escapeHtml(altText)}" aria-label="비교 이미지 확대 보기: ${escapeHtml(altText)}">` +
        `<img src="${escapeHtml(item.rel)}" data-fallback-src="${escapeHtml(fallbackUrl)}" alt="${escapeHtml(altText)}" loading="lazy" decoding="async">` +
        `<span class="figure-zoom-badge mono-label" aria-hidden="true">확대</span>` +
        `</div>` +
        `</div>`
      );
    })
    .join("");

  const capHtml = caption ? `<figcaption class="figure-caption">${renderInline(caption, fnDefs, slug)}</figcaption>` : "";
  return (
    `<figure class="editorial-compare">` +
    `${headHtml}` +
    `<div class="compare-grid">${cardsHtml}</div>` +
    `${capHtml}` +
    `</figure>`
  );
}

function renderInline(text, fnMap, chapterSlug) {
  let out = escapeHtml(text);

  // Inline code
  out = out.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
  // Bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="prose-strong">$1</strong>');
  // Italic (avoid matching inside tags)
  out = out.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
  // Footnote references [^id]
  out = out.replace(/\[\^([a-zA-Z0-9_-]+)\]/g, (_, id) => {
    const fn = fnMap.get(id);
    if (!fn) {
      throw new Error(`Undefined footnote [^${id}] in ${chapterSlug}`);
    }
    fn.usedCount += 1;
    const refId = `fnref-${chapterSlug}-${id}-${fn.usedCount}`;
    if (!fn.firstRefId) fn.firstRefId = refId;
    return `<button type="button" class="fn-trigger" id="${refId}" data-fn-chapter="${chapterSlug}" data-fn-id="${id}" data-fn-num="${fn.num}" aria-label="각주 ${fn.num} 보기" aria-expanded="false">${fn.num}</button>`;
  });

  return out;
}

function parseChapter(fileName, globalIndex) {
  const raw = fs.readFileSync(path.join(MANUSCRIPT_DIR, fileName), "utf8").replace(/\r\n/g, "\n");
  const slug = fileName.replace(/\.md$/, "");
  const lines = raw.split("\n");

  // 1. Collect footnote definitions
  const fnDefs = new Map();
  const bodyLines = [];
  for (const line of lines) {
    const m = line.match(/^\[\^([a-zA-Z0-9_-]+)\]:\s*(.+)$/);
    if (m) {
      fnDefs.set(m[1], { id: m[1], rawDef: m[2].trim(), num: 0, usedCount: 0, firstRefId: "" });
    } else {
      bodyLines.push(line);
    }
  }

  // 2. Determine footnote numbering in body appearance order
  const orderedFootnotes = [];
  const seenFn = new Set();
  for (const line of bodyLines) {
    const matches = line.matchAll(/\[\^([a-zA-Z0-9_-]+)\]/g);
    for (const m of matches) {
      const id = m[1];
      if (!seenFn.has(id)) {
        seenFn.add(id);
        const fn = fnDefs.get(id);
        if (!fn) throw new Error(`Missing footnote definition [^${id}] in ${fileName}`);
        fn.num = orderedFootnotes.length + 1;
        orderedFootnotes.push(fn);
      }
    }
  }

  // 3. Parse structure (H1, H2, blockquotes, paragraphs) with deterministic data-pid anchors
  let h1 = "";
  const sections = [];
  const htmlBlocks = [];
  const plainChunks = [];
  const pidSources = {};
  let i = 0;
  let pidSeq = 0;
  let currentSecTitle = "";
  const nextPidAttr = (rawMd = "", blockType = "p") => {
    pidSeq += 1;
    const pid = `${slug}-p${String(pidSeq).padStart(2, "0")}`;
    pidSources[pid] = { md: rawMd, type: blockType };
    return `data-pid="${pid}" data-sec="${escapeHtml(currentSecTitle)}"`;
  };

  while (i < bodyLines.length) {
    const line = bodyLines[i].trim();
    if (!line) {
      i++;
      continue;
    }

    if (line.startsWith("# ")) {
      h1 = line.slice(2).trim();
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      const title = line.slice(3).trim();
      const secId = `${slug}-sec-${sections.length + 1}`;
      currentSecTitle = title;
      sections.push({ id: secId, title });
      htmlBlocks.push(`<h2 id="${secId}" class="chapter-h2" ${nextPidAttr(title, "h2")}>${renderInline(title, fnDefs, slug)}</h2>`);
      plainChunks.push(title);
      i++;
      continue;
    }

    if (line.startsWith("### ")) {
      const qTitle = line.slice(4).trim();
      const qMatch = qTitle.match(/^(Q\d+)\.\s*(.+)$/);
      if (qMatch) {
        htmlBlocks.push(
          `<h3 class="faq-q" ${nextPidAttr(qTitle, "h3")}><span class="faq-q-badge mono-label">${escapeHtml(qMatch[1])}</span><span class="faq-q-text">${renderInline(qMatch[2], fnDefs, slug)}</span></h3>`
        );
      } else {
        htmlBlocks.push(`<h3 class="faq-q" ${nextPidAttr(qTitle, "h3")}><span class="faq-q-text">${renderInline(qTitle, fnDefs, slug)}</span></h3>`);
      }
      plainChunks.push(qTitle);
      i++;
      continue;
    }

    if (line.startsWith(":::diagram")) {
      const rest = line.slice(":::diagram".length).trim();
      const [idPart, ...capParts] = rest.split("|");
      const diagId = idPart.trim();
      let customCap = capParts.join("|").trim();
      i++;
      // Optional closing fence if editor wrote multi-line :::diagram ... :::
      if (i < bodyLines.length && bodyLines[i].trim() !== "" && !bodyLines[i].trim().startsWith(":::")) {
        let peek = i;
        const extraLines = [];
        while (peek < bodyLines.length && bodyLines[peek].trim() !== "" && bodyLines[peek].trim() !== ":::") {
          extraLines.push(bodyLines[peek].trim());
          peek++;
        }
        if (peek < bodyLines.length && bodyLines[peek].trim() === ":::") {
          if (!customCap && extraLines.length) customCap = extraLines.join(" ");
          i = peek + 1;
        }
      } else if (i < bodyLines.length && bodyLines[i].trim() === ":::") {
        i++;
      }
      const diagHtml = renderDiagramBlock(diagId, customCap, fnDefs, slug);
      htmlBlocks.push(diagHtml);
      if (DIAGRAMS[diagId]) {
        plainChunks.push(DIAGRAMS[diagId].title, customCap || DIAGRAMS[diagId].caption);
      }
      continue;
    }

    if (line.startsWith(":::coldopen")) {
      const label = line.slice(":::coldopen".length).trim();
      i++;
      const coldParas = [];
      let buf = [];
      while (i < bodyLines.length && bodyLines[i].trim() !== ":::") {
        const sub = bodyLines[i].trim();
        if (!sub) {
          if (buf.length) {
            coldParas.push(buf.join(" "));
            buf = [];
          }
        } else {
          buf.push(sub);
        }
        i++;
      }
      if (buf.length) coldParas.push(buf.join(" "));
      if (i < bodyLines.length && bodyLines[i].trim() === ":::") i++;
      if (coldParas.length) {
        const prevSec = currentSecTitle;
        currentSecTitle = label || "들어가며";
        const innerHtml = coldParas
          .map((p) => {
            plainChunks.push(p);
            return `<p class="coldopen-p" ${nextPidAttr(p, "coldopen")}>${renderInline(p, fnDefs, slug)}</p>`;
          })
          .join("");
        currentSecTitle = prevSec;
        const headHtml = label
          ? `<div class="coldopen-head"><span class="coldopen-stamp">${escapeHtml(label)}</span><span class="coldopen-rule" aria-hidden="true"></span></div>`
          : "";
        htmlBlocks.push(
          `<aside class="coldopen-stage" aria-label="도입 장면">${headHtml}<div class="coldopen-body">${innerHtml}</div></aside>` +
          `<div class="coldopen-cut" aria-hidden="true"><span></span><span></span><span></span></div>`
        );
      }
      continue;
    }

    if (line.startsWith(":::compare")) {
      const compareTitle = line.slice(":::compare".length).trim();
      i++;
      const items = [];
      const capLines = [];
      while (i < bodyLines.length && bodyLines[i].trim() !== ":::") {
        const sub = bodyLines[i].trim();
        if (sub) {
          const imgMatch = sub.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
          if (imgMatch) {
            items.push({ label: imgMatch[1].trim() || `이미지 ${items.length + 1}`, path: imgMatch[2].trim() });
          } else if (/^(?:caption|캡션)\s*:/i.test(sub)) {
            capLines.push(sub.replace(/^(?:caption|캡션)\s*:\s*/i, "").trim());
          } else if (sub.includes("|")) {
            const cleaned = sub.replace(/^(?:left|right|before|after)\s*:\s*/i, "");
            const parts = cleaned.split("|").map((s) => s.trim());
            const a = parts[0] || "";
            const b = parts.slice(1).join(" | ").trim();
            const looksLikePath = (v) => /(?:^|\/)assets\/|\.(?:jpg|jpeg|png|webp|svg)$/i.test(v);
            if (looksLikePath(a) && b) {
              items.push({ label: b, path: a });
            } else if (looksLikePath(b) && a) {
              items.push({ label: a, path: b });
            } else {
              capLines.push(sub);
            }
          } else {
            capLines.push(sub);
          }
        }
        i++;
      }
      if (i < bodyLines.length && bodyLines[i].trim() === ":::") i++;
      const capText = capLines.join(" ").trim();
      const cmpHtml = renderCompareBlock(compareTitle, items, capText, fnDefs, slug);
      if (cmpHtml) {
        htmlBlocks.push(cmpHtml);
        if (compareTitle) plainChunks.push(compareTitle);
        if (capText) plainChunks.push(capText);
      }
      continue;
    }

    const standaloneImg = line.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (standaloneImg) {
      const cap = (standaloneImg[1] || standaloneImg[3] || "").trim();
      const rawPath = standaloneImg[2].trim();
      const figHtml = renderFigureBlock(cap, rawPath, fnDefs, slug);
      if (figHtml) {
        htmlBlocks.push(figHtml);
        if (cap) plainChunks.push(cap);
      }
      i++;
      continue;
    }

    if (line.startsWith(">")) {
      const quoteParas = [];
      let current = [];
      while (i < bodyLines.length && bodyLines[i].trim().startsWith(">")) {
        const stripped = bodyLines[i].trim().replace(/^>\s?/, "");
        if (stripped === "") {
          if (current.length) {
            quoteParas.push(current.join(" "));
            current = [];
          }
        } else {
          current.push(stripped);
        }
        i++;
      }
      if (current.length) quoteParas.push(current.join(" "));
      const inner = quoteParas
        .map((p) => `<p ${nextPidAttr(p, "quote")}>${renderInline(p, fnDefs, slug)}</p>`)
        .join("");
      htmlBlocks.push(`<blockquote class="editorial-quote">${inner}</blockquote>`);
      plainChunks.push(quoteParas.join(" "));
      continue;
    }

    // Normal paragraph (consume consecutive non-empty prose lines)
    const paraLines = [];
    while (
      i < bodyLines.length &&
      bodyLines[i].trim() !== "" &&
      !bodyLines[i].trim().startsWith("# ") &&
      !bodyLines[i].trim().startsWith("## ") &&
      !bodyLines[i].trim().startsWith("### ") &&
      !bodyLines[i].trim().startsWith(">") &&
      !bodyLines[i].trim().startsWith(":::") &&
      !/^!\[[^\]]*\]\([^)\s]+/.test(bodyLines[i].trim())
    ) {
      paraLines.push(bodyLines[i].trim());
      i++;
    }
    const text = paraLines.join(" ");
    plainChunks.push(text);
    const rendered = renderInline(text, fnDefs, slug);
    const isShortBridge = text.length <= 72 && !text.includes("[^") && (text.match(/[.?!]/g) || []).length <= 1;
    const cls = isShortBridge ? "prose-p prose-bridge" : "prose-p";
    htmlBlocks.push(`<p class="${cls}" ${nextPidAttr(text, "p")}>${rendered}</p>`);
  }

  // Render footnote definition HTML
  const footnotes = orderedFootnotes.map((fn) => {
    const defHtml = escapeHtml(fn.rawDef)
      .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
    return {
      id: fn.id,
      num: fn.num,
      firstRefId: fn.firstRefId,
      rawDef: fn.rawDef,
      defHtml,
    };
  });

  const { badge, shortTitle, fullTitle } = splitLabelAndTitle(h1);
  const charCount = raw.length;
  const readMinutes = Math.max(5, Math.round(charCount / 500));
  const part = PARTS.find((p) => p.chapters.includes(fileName));

  return {
    index: globalIndex,
    fileName,
    slug,
    badge,
    shortTitle,
    fullTitle,
    partId: part.id,
    partShort: part.short,
    partTitle: part.title,
    isPartStart: part.dividerBefore === fileName,
    charCount,
    readMinutes,
    sections,
    bodyHtml: htmlBlocks.join("\n"),
    pidSources,
    footnotes,
    searchText: (fullTitle + " " + plainChunks.join(" ")).replace(/\[\^[^\]]+\]/g, "").replace(/\*\*/g, ""),
  };
}

function partDividerSvg(partIndex) {
  const accentStroke = "#D94E34";
  const indigoStroke = "currentColor";
  const svgs = [
    // Part 1: Hex grid & aircraft sight
    `<svg aria-hidden="true" class="part-svg" viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="${indigoStroke}" stroke-width="0.9" opacity="0.28">
        <polygon points="210,50 262,80 262,140 210,170 158,140 158,80"/>
        <polygon points="262,140 314,170 314,230 262,260 210,230 210,170"/>
        <polygon points="158,140 210,170 210,230 158,260 106,230 106,170"/>
        <circle cx="210" cy="170" r="105" stroke-dasharray="4 5"/>
        <line x1="60" y1="170" x2="345" y2="170" stroke-dasharray="2 6"/>
        <line x1="210" y1="25" x2="210" y2="315" stroke-dasharray="2 6"/>
      </g>
      <g stroke="${accentStroke}" stroke-width="1.35">
        <path d="M184 170 L210 155 L236 170 M210 148 L210 188 M198 184 L222 184"/>
      </g>
    </svg>`,
    // Part 2: Caliper arcs & drafting balance rings
    `<svg aria-hidden="true" class="part-svg" viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="${indigoStroke}" stroke-width="0.9" opacity="0.28">
        <circle cx="205" cy="175" r="115"/>
        <circle cx="205" cy="175" r="78" stroke-dasharray="5 5"/>
        <circle cx="205" cy="175" r="40"/>
        <line x1="65" y1="175" x2="345" y2="175"/>
        <line x1="205" y1="35" x2="205" y2="315"/>
        <rect x="135" y="105" width="140" height="140" stroke-dasharray="3 6"/>
      </g>
      <g stroke="${accentStroke}" stroke-width="1.35">
        <path d="M160 220 L250 130 M236 130 L250 130 L250 144"/>
        <circle cx="205" cy="175" r="5" fill="${accentStroke}"/>
      </g>
    </svg>`,
    // Part 3: Print crop marks, bleed lines & box die-line
    `<svg aria-hidden="true" class="part-svg" viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="${indigoStroke}" stroke-width="0.9" opacity="0.28">
        <rect x="95" y="75" width="200" height="200" stroke-dasharray="4 4"/>
        <rect x="115" y="95" width="160" height="160"/>
        <rect x="135" y="115" width="120" height="120" stroke-dasharray="2 5"/>
        <path d="M85 95 H105 M95 85 V105 M285 95 H305 M295 85 V105 M85 255 H105 M95 245 V265 M285 255 H305 M295 245 V265"/>
      </g>
      <g stroke="${accentStroke}" stroke-width="1.35">
        <rect x="155" y="135" width="80" height="80"/>
        <line x1="155" y1="175" x2="235" y2="175" stroke-dasharray="3 3"/>
      </g>
    </svg>`,
    // Part 4: Globe meridian arcs & table coordinates
    `<svg aria-hidden="true" class="part-svg" viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="${indigoStroke}" stroke-width="0.9" opacity="0.28">
        <circle cx="205" cy="175" r="112"/>
        <ellipse cx="205" cy="175" rx="64" ry="112"/>
        <ellipse cx="205" cy="175" rx="112" ry="44" stroke-dasharray="4 4"/>
        <line x1="70" y1="175" x2="340" y2="175"/>
        <line x1="205" y1="45" x2="205" y2="305"/>
      </g>
      <g stroke="${accentStroke}" stroke-width="1.35">
        <circle cx="152" cy="146" r="4" fill="${accentStroke}"/>
        <circle cx="248" cy="134" r="4" fill="${accentStroke}"/>
        <circle cx="268" cy="202" r="4" fill="${accentStroke}"/>
        <path d="M152 146 Q205 110 248 134 Q264 166 268 202" stroke-dasharray="3 3"/>
      </g>
    </svg>`,
  ];
  return svgs[partIndex % svgs.length];
}

function renderPatchInline(text) {
  let out = escapeHtml(text);
  out = out.replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");
  return out;
}

function parsePatchNotes(chapterMap) {
  if (!fs.existsSync(PATCH_NOTES_PATH)) {
    return { latestVersion: "", releases: [] };
  }
  const raw = fs.readFileSync(PATCH_NOTES_PATH, "utf8").replace(/\r\n/g, "\n");
  const lines = raw.split("\n");
  const releases = [];
  let curRelease = null;
  let curGroup = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("# ")) continue;

    if (line.startsWith("## ")) {
      const header = line.slice(3).trim();
      const parts = header.split(/\s*·\s*/);
      const version = (parts[0] || "").trim();
      const date = (parts[1] || "").trim();
      const title = parts.slice(2).join(" · ").trim() || header;
      curRelease = { version, date, title, summary: "", groups: [] };
      releases.push(curRelease);
      curGroup = null;
      continue;
    }

    if (line.startsWith("> ") && curRelease && !curGroup) {
      const q = line.slice(2).trim();
      curRelease.summary = curRelease.summary ? `${curRelease.summary} ${q}` : q;
      continue;
    }

    if (line.startsWith("### ") && curRelease) {
      const gRaw = line.slice(4).trim();
      const m = gRaw.match(/^\[([A-Z]+)\]\s*(.+)$/);
      const tag = m ? m[1] : "UPDATE";
      const label = m ? m[2].trim() : gRaw;
      curGroup = { tag, label, items: [] };
      curRelease.groups.push(curGroup);
      continue;
    }

    if (line.startsWith("- ") && curRelease) {
      if (!curGroup) {
        curGroup = { tag: "UPDATE", label: "변경 사항", items: [] };
        curRelease.groups.push(curGroup);
      }
      let body = line.slice(2).trim();
      const slugs = [];
      const slugMatch = body.match(/^\[([a-z0-9_,\s-]+)\]\s*(.+)$/i);
      if (slugMatch) {
        const candidates = slugMatch[1].split(",").map((s) => s.trim()).filter(Boolean);
        if (candidates.every((s) => chapterMap.has(s))) {
          slugs.push(...candidates);
          body = slugMatch[2].trim();
        }
      }
      curGroup.items.push({ slugs, html: renderPatchInline(body) });
    }
  }

  return {
    latestVersion: releases.length ? releases[0].version : "",
    releases,
  };
}

function buildPatchNotesHtml(patchData, chapterMap) {
  if (!patchData || !patchData.releases.length) return { fabHtml: "", drawerHtml: "" };
  const latest = patchData.releases[0];
  const tagMeta = {
    FEATURE: { text: "FEATURE", cls: "is-feature" },
    FEAT: { text: "FEATURE", cls: "is-feature" },
    NEW: { text: "NEW", cls: "is-new" },
    IMPROVE: { text: "IMPROVE", cls: "is-improve" },
    FIX: { text: "FIX", cls: "is-fix" },
    KEEP: { text: "KEEP", cls: "is-keep" },
    UPDATE: { text: "UPDATE", cls: "is-improve" },
  };

  const filterChipsHtml =
    patchData.releases.length > 1
      ? `<div class="patch-filter-row" role="tablist" aria-label="패치노트 버전 필터">` +
        `<button type="button" class="patch-ver-chip is-active" data-patch-filter="all" role="tab" aria-selected="true">전체 (${patchData.releases.length})</button>` +
        patchData.releases
          .map(
            (r) =>
              `<button type="button" class="patch-ver-chip" data-patch-filter="${escapeHtml(r.version)}" role="tab" aria-selected="false">${escapeHtml(r.version)}</button>`
          )
          .join("") +
        `</div>`
      : "";

  const releasesHtml = patchData.releases
    .map((rel, idx) => {
      const totalItems = rel.groups.reduce((sum, g) => sum + g.items.length, 0);
      const tagCounts = new Map();
      for (const grp of rel.groups) {
        const key = tagMeta[grp.tag] ? grp.tag : "UPDATE";
        tagCounts.set(key, (tagCounts.get(key) || 0) + grp.items.length);
      }
      const tagSummaryHtml = Array.from(tagCounts.entries())
        .map(([tag, count]) => {
          const meta = tagMeta[tag] || tagMeta.UPDATE;
          return `<span class="patch-mini-stat ${meta.cls}">${meta.text} ${count}</span>`;
        })
        .join("");

      const groupsHtml = rel.groups
        .map((grp) => {
          const meta = tagMeta[grp.tag] || tagMeta.UPDATE;
          const itemsHtml = grp.items
            .map((it) => {
              const jumpBtns = it.slugs
                .map((s) => {
                  const ch = chapterMap.get(s);
                  const chipText = ch ? ch.badge || ch.shortTitle : s;
                  return `<button type="button" class="patch-jump-chip" data-patch-jump="${escapeHtml(s)}" title="${escapeHtml(ch ? ch.fullTitle : s)} 바로가기">${escapeHtml(chipText)}</button>`;
                })
                .join("");
              return `<li class="patch-item">${jumpBtns ? `<span class="patch-jump-group">${jumpBtns}</span>` : ""}<span class="patch-item-text">${it.html}</span></li>`;
            })
            .join("");
          return (
            `<section class="patch-group">` +
            `<h4 class="patch-group-head"><span class="patch-tag ${meta.cls}">${meta.text}</span><span class="patch-group-title">${escapeHtml(grp.label)}</span></h4>` +
            `<ul class="patch-item-list">${itemsHtml}</ul>` +
            `</section>`
          );
        })
        .join("");

      return (
        `<details class="patch-release" data-patch-ver="${escapeHtml(rel.version)}">` +
        `<summary class="patch-release-head">` +
        `<div class="patch-release-meta">` +
        `<span class="patch-ver-pill">${escapeHtml(rel.version)}</span>` +
        (idx === 0 ? `<span class="patch-latest-pill">LATEST</span>` : "") +
        (rel.date ? `<span class="mono-label muted-text">${escapeHtml(rel.date)}</span>` : "") +
        `</div>` +
        `<div class="patch-release-title">${escapeHtml(rel.title)}</div>` +
        (rel.summary ? `<div class="patch-release-summary">${renderPatchInline(rel.summary)}</div>` : "") +
        `<div class="patch-release-foot">` +
        `<span class="patch-mini-stats">${tagSummaryHtml}</span>` +
        `<span class="patch-toggle-hint mono-label">` +
        `<span class="patch-label-closed">세부 ${totalItems}건 펼치기</span>` +
        `<span class="patch-label-open">세부 접기</span>` +
        `<span class="patch-chevron" aria-hidden="true">▾</span>` +
        `</span>` +
        `</div>` +
        `</summary>` +
        `<div class="patch-groups">${groupsHtml}</div>` +
        `</details>`
      );
    })
    .join("");

  const fabHtml =
    `<div class="fab-stack-left">` +
    `<button type="button" id="patch-fab" class="patch-fab" aria-haspopup="dialog" aria-controls="patch-drawer" aria-expanded="false" title="피드백 반영 패치노트 보기">` +
    `<span class="patch-fab-dot" aria-hidden="true"></span>` +
    `<span>피드백 반영</span>` +
    `<span class="patch-fab-ver">${escapeHtml(latest.version)}</span>` +
    `</button>` +
    `</div>`;

  const drawerHtml =
    `<div id="patch-backdrop" class="patch-backdrop" hidden></div>` +
    `<aside id="patch-drawer" class="side-drawer side-drawer-left patch-drawer" role="dialog" aria-modal="true" aria-label="피드백 반영 패치노트" hidden>` +
    `<div class="side-drawer-head">` +
    `<div>` +
    `<span class="mono-label accent-text">업데이트 기록</span>` +
    `<h3 class="side-drawer-title">피드백 반영 내역</h3>` +
    `</div>` +
    `<button type="button" id="patch-drawer-close" class="fn-popover-close" aria-label="패치노트 닫기">✕</button>` +
    `</div>` +
    `<div class="side-drawer-bar patch-drawer-bar">` +
    `<span class="hl-privacy-note">베타 피드백 반영 기록입니다.</span>` +
    `${filterChipsHtml}` +
    `</div>` +
    `<div id="patch-drawer-list" class="side-drawer-list patch-drawer-list">${releasesHtml}</div>` +
    `</aside>`;

  return { fabHtml, drawerHtml };
}

function build() {
  const orderedFiles = PARTS.flatMap((p) => p.chapters);
  const chapters = orderedFiles.map((fileName, idx) => parseChapter(fileName, idx));
  const chapterMap = new Map(chapters.map((c) => [c.slug, c]));
  const patchData = parsePatchNotes(chapterMap);
  const { fabHtml: PATCH_FAB_HTML, drawerHtml: PATCH_DRAWER_HTML } = buildPatchNotesHtml(patchData, chapterMap);

  const totalChars = chapters.reduce((s, c) => s + c.charCount, 0);
  const totalFootnotes = chapters.reduce((s, c) => s + c.footnotes.length, 0);
  const totalSections = chapters.reduce((s, c) => s + c.sections.length, 0);

  // Calibrated baseline continuous page numbers (overridden with exact live multi-column counts in book mode)
  let estCursor = 1;
  for (const ch of chapters) {
    const figCount = (ch.bodyHtml.match(/class="editorial-(?:figure|diagram|compare)"/g) || []).length;
    const estPages = Math.max(
      2,
      (ch.isPartStart ? 1 : 0) + Math.ceil((ch.charCount + figCount * 360) / 720)
    );
    ch.estStartPage = estCursor;
    ch.estBodyStartPage = estCursor + (ch.isPartStart ? 1 : 0);
    ch.estPages = estPages;
    const badgeNumMatch = ch.badge.match(/^기록\s*(\d+)$/);
    ch.numLabel = badgeNumMatch ? badgeNumMatch[1] : ch.badge;
    ch.isWordNum = !badgeNumMatch;
    estCursor += estPages;
  }
  const totalEstPages = estCursor - 1;

  // Build footnote lookup dictionary for JS popovers
  const footnotePayload = {};
  const pidSourcePayload = {};
  for (const ch of chapters) {
    footnotePayload[ch.slug] = {};
    for (const fn of ch.footnotes) {
      footnotePayload[ch.slug][fn.id] = {
        num: fn.num,
        id: fn.id,
        defHtml: fn.defHtml,
        chapterBadge: ch.badge,
      };
    }
    Object.assign(pidSourcePayload, ch.pidSources);
  }

  // Build lightweight search & navigation index for JS
  const navPayload = chapters.map((ch) => ({
    index: ch.index,
    slug: ch.slug,
    badge: ch.badge,
    numLabel: ch.numLabel,
    shortTitle: ch.shortTitle,
    fullTitle: ch.fullTitle,
    partId: ch.partId,
    partShort: ch.partShort,
    partTitle: ch.partTitle,
    isPartStart: ch.isPartStart,
    startPage: ch.estStartPage,
    pageCount: ch.estPages,
    sections: ch.sections,
    searchText: ch.searchText,
  }));

  // Render Zone 3: 5-Language Box Front Gallery (Base64 inlined so cover never breaks in any viewer; hidden when EBOOK_HIDE_RETAIL=1)
  const COVER_EDITIONS = [
    {
      lang: "한국어",
      title: "〈도그파이트: 1917〉",
      pub: "Korea Boardgames",
      rel: "assets/retail-box-front.jpg",
      cap: "한국어 정식판 〈도그파이트: 1917〉 — Korea Boardgames (출처: Korea Boardgames)",
    },
    {
      lang: "영어",
      title: "〈Dogfight: 1917〉",
      pub: "Arcane Wonders",
      rel: "assets/retail-en-box-front.jpg",
      cap: "미국 영문판 〈Dogfight: 1917〉 — Arcane Wonders (출처: Arcane Wonders 공식 제품 페이지)",
    },
    {
      lang: "러시아어",
      title: "〈Догфайт 1917〉",
      pub: "Board Zeppelin",
      rel: "assets/retail-ru-box-front.jpg",
      cap: "러시아어판 〈Догфайт 1917〉 — Board Zeppelin (출처: Board Zeppelin 공식 제품 페이지)",
    },
    {
      lang: "체코어",
      title: "〈Rytíři nebes: 1917〉",
      pub: "Old Dawg",
      rel: "assets/retail-cz-box-front.jpg",
      cap: "체코어판 〈Rytíři nebes: 1917〉 — Old Dawg (출처: Old Dawg 공식 제품 페이지)",
    },
    {
      lang: "헝가리어",
      title: "〈Légicsata 1917〉",
      pub: "REGIO Játék",
      rel: "assets/retail-hu-box-front.jpg",
      cap: "헝가리어판 〈Légicsata 1917〉 — REGIO Játék 유통 (출처: REGIO Játék 공식 상품 페이지)",
    },
  ];
  let coverBackEditionsHtml = "";
  if (!HIDE_RETAIL) {
    for (const ed of COVER_EDITIONS) verifyAssetExists(ed.rel, "cover");
    verifyAssetExists("assets/retail-global-5editions.jpg", "cover");
    const edItems = COVER_EDITIONS.map((ed) => {
      const dataUri = inlineAssetDataUri(ed.rel);
      return `
        <figure class="bk-ed-item">
          <div class="bk-ed-thumb" role="button" tabindex="0" data-zoom-self="1" data-zoom-cap="${escapeHtml(ed.cap)}" aria-label="${escapeHtml(ed.cap)} 확대 보기">
            <img src="${dataUri}" alt="${escapeHtml(ed.cap)}" loading="eager" decoding="sync">
          </div>
          <figcaption class="bk-ed-lang">${escapeHtml(ed.lang)}</figcaption>
        </figure>`;
    }).join("");
    coverBackEditionsHtml = `
      <div class="bk-ed-strip" aria-label="5개 언어 정식판">
        <div class="bk-ed-head">
          <span data-pid="cover-p17" data-sec="5개 언어 정식판">5개 언어 정식판</span>
        </div>
        <div class="bk-ed-grid">${edItems}</div>
      </div>`;
  }

  // Render Book-style TOC (split Left/Right pages for analog 2-page spread)
  const renderTocPartBlock = (part) => {
    const items = part.chapters
      .map((f) => {
        const ch = chapters.find((c) => c.fileName === f);
        return `
          <li>
            <button type="button" class="toc-item-btn" data-open-chapter="${ch.slug}">
              <span class="toc-item-left">
                <span class="toc-badge${ch.isWordNum ? " is-word" : ""}">${escapeHtml(ch.numLabel)}</span>
                <span class="toc-item-title">${escapeHtml(ch.shortTitle)}</span>
              </span>
              <span class="toc-leader" aria-hidden="true"></span>
              <span class="toc-item-meta" data-toc-page="${ch.slug}">${ch.estBodyStartPage}p</span>
            </button>
          </li>`;
      })
      .join("");
    return `
      <section class="toc-part-block">
        <h2 class="toc-part-title">${escapeHtml(part.title)}</h2>
        <ol class="toc-part-list">${items}</ol>
      </section>`;
  };
  const tocLeftHtml = PARTS.slice(0, 2).map(renderTocPartBlock).join("\n");
  const tocRightHtml = PARTS.slice(2).map(renderTocPartBlock).join("\n");

  // Render Sidebar TOC
  const sidebarPartsHtml = PARTS.map((part) => {
    const items = part.chapters
      .map((f) => {
        const ch = chapters.find((c) => c.fileName === f);
        const secLinks = ch.sections
          .map(
            (s) =>
              `<li><button type="button" class="side-sec-btn" data-jump-chapter="${ch.slug}" data-jump-sec="${s.id}">${escapeHtml(s.title)}</button></li>`
          )
          .join("");
        return `
          <li class="side-ch-wrap" data-side-slug="${ch.slug}">
            <button type="button" class="side-ch-btn" data-open-chapter="${ch.slug}">
              <span class="side-ch-badge${ch.isWordNum ? " is-word" : ""}">${escapeHtml(ch.numLabel)}</span>
              <span class="side-ch-text">${escapeHtml(ch.shortTitle)}</span>
              <span class="side-read-dot" data-side-dot="${ch.slug}" aria-hidden="true"></span>
            </button>
            <ul class="side-sec-list" data-side-secs="${ch.slug}" hidden>${secLinks}</ul>
          </li>`;
      })
      .join("");
    return `
      <div class="side-part-group">
        <div class="side-part-title">${escapeHtml(part.title)}</div>
        <ul class="side-ch-list">${items}</ul>
      </div>`;
  }).join("\n");

  // Render all 17 Chapters in DOM (with Part Dividers & Footnotes)
  const chaptersHtml = chapters
    .map((ch, idx) => {
      const partObj = PARTS.find((p) => p.id === ch.partId);
      const partIdx = PARTS.indexOf(partObj);
      const partStartIdx = Math.max(0, partObj.chapters.indexOf(partObj.dividerBefore));
      const partChapterObjs = partObj.chapters
        .slice(partStartIdx)
        .map((f) => chapters.find((c) => c.fileName === f))
        .filter(Boolean);
      const partListHtml = partChapterObjs
        .map((c) => {
          return (
            `<li class="part-divider-item">` +
            `<button type="button" class="part-divider-link" data-open-chapter="${c.slug}">` +
            `<span class="part-divider-bullet${c.isWordNum ? " is-word" : ""}">${escapeHtml(c.numLabel)}</span>` +
            `<span class="part-divider-ch-title">${escapeHtml(c.shortTitle)}</span>` +
            `<span class="part-divider-leader" aria-hidden="true"></span>` +
            `<span class="part-divider-page" data-toc-page="${c.slug}">${c.estBodyStartPage}p</span>` +
            `</button>` +
            `</li>`
          );
        })
        .join("");

      const dividerHtml = ch.isPartStart
        ? `
        <section class="part-divider" aria-label="${escapeHtml(partObj.title)}">
          ${partDividerSvg(partIdx)}
          <div class="part-divider-inner">
            <div class="part-divider-kicker">
              <div class="part-divider-meta">
                <span class="part-divider-num accent-text">${escapeHtml(partObj.short)}</span>
                ${partObj.period ? `<span class="part-divider-period">${escapeHtml(partObj.period)}</span>` : ""}
              </div>
              <span class="part-rule" aria-hidden="true"></span>
            </div>
            <h2 class="part-divider-title">${escapeHtml(partObj.name)}</h2>
            <ol class="part-divider-list" aria-label="${escapeHtml(partObj.short)} 수록 편">
              ${partListHtml}
            </ol>
          </div>
        </section>`
        : "";

      const secPillsHtml = ch.sections
        .map(
          (s, sIdx) =>
            `<button type="button" class="chapter-sec-pill" data-scroll-sec="${s.id}"><span class="mono-label">${String(sIdx + 1).padStart(2, "0")}</span> ${escapeHtml(s.title)}</button>`
        )
        .join("");

      const footnotesSectionHtml = ch.footnotes.length
        ? `
        <details class="chapter-footnotes" aria-label="이 편의 각주">
          <summary class="fn-section-head">
            <span class="mono-label accent-text">이 편의 각주 ${ch.footnotes.length}개</span>
            <span class="fn-toggle-hint mono-label">
              <span class="fn-label-closed">펼쳐 보기</span>
              <span class="fn-label-open">접기</span>
              <span class="fn-chevron" aria-hidden="true">▾</span>
            </span>
          </summary>
          <ol class="fn-list">
            ${ch.footnotes
              .map(
                (fn) => `
              <li id="fndef-${ch.slug}-${fn.id}" class="fn-item">
                <span class="fn-item-num mono-label">${fn.num}</span>
                <div class="fn-item-body">
                  <span>${fn.defHtml}</span>
                  <button type="button" class="fn-back-btn" data-back-ref="${fn.firstRefId}" title="본문으로 돌아가기">↩</button>
                </div>
              </li>`
              )
              .join("")}
          </ol>
        </details>`
        : "";

      const prevCh = idx > 0 ? chapters[idx - 1] : null;
      const nextCh = idx < chapters.length - 1 ? chapters[idx + 1] : null;

      return `
      <article class="chapter-article" id="ch-${ch.slug}" data-slug="${ch.slug}" data-index="${ch.index}" hidden>
        ${dividerHtml}
        <header class="chapter-header">
          <div class="chapter-num${ch.isWordNum ? " is-label" : ""}">${escapeHtml(ch.numLabel)}</div>
          <h1 class="chapter-h1">${escapeHtml(ch.shortTitle)}</h1>
          <nav class="chapter-sec-nav" aria-label="이 편의 소절">
            ${secPillsHtml}
          </nav>
        </header>

        <div class="chapter-prose">
          ${ch.bodyHtml}
        </div>

        ${footnotesSectionHtml}

        <nav class="chapter-footer-nav" aria-label="이전·다음 편 이동" data-chapter-nav="${ch.slug}">
          <div class="nav-slot nav-prev">
            ${
              prevCh
                ? `<button type="button" class="nav-card-btn" data-open-chapter="${prevCh.slug}">
                    <span class="mono-label muted-text">← 이전 편</span>
                    <span class="nav-card-title">${escapeHtml(prevCh.fullTitle)}</span>
                  </button>`
                : `<button type="button" class="nav-card-btn" data-open-view="toc">
                    <span class="mono-label muted-text">← 차례로</span>
                    <span class="nav-card-title">전체 차례</span>
                  </button>`
            }
          </div>
          <div class="nav-slot nav-next">
            ${
              nextCh
                ? `<button type="button" class="nav-card-btn nav-card-primary" data-open-chapter="${nextCh.slug}">
                    <span class="mono-label">다음 편 →</span>
                    <span class="nav-card-title">${escapeHtml(nextCh.fullTitle)}</span>
                  </button>`
                : `<button type="button" class="nav-card-btn nav-card-primary" data-open-view="cover">
                    <span class="mono-label">표지로 →</span>
                    <span class="nav-card-title">처음 화면으로</span>
                  </button>`
            }
          </div>
        </nav>
      </article>`;
    })
    .join("\n");

  const FEEDBACK_CSS = String.raw`
    /* =========================================================================
       Highlight & Private Beta-Reader Feedback + Author Review Overlay
       ========================================================================= */
    .side-feedback-tip {
      margin-top: 18px;
      padding: 11px 12px;
      border-radius: 8px;
      background: var(--bg-card);
      border: 1px dashed var(--border);
      font-size: 12px;
      line-height: 1.6;
      color: var(--ink-muted);
    }
    .side-feedback-tip strong { color: var(--ink); font-weight: 600; }

    .hl-mark, .hl-review-mark {
      border-radius: 3px;
      padding: 1px 0;
      cursor: pointer;
      color: inherit;
      transition: background-color 140ms ease-out;
    }
    .hl-mark {
      background: var(--hl-bg);
      border-bottom: 1.5px solid var(--hl-border);
    }
    .hl-mark:hover { background: var(--hl-bg-hover); }
    .hl-review-mark {
      background: var(--hl-review-bg);
      border-bottom: 1.5px dashed var(--hl-review-border);
    }
    .hl-review-mark:hover { background: var(--hl-review-hover); }
    mark.hl-mark mark.hl-mark,
    mark.hl-review-mark mark.hl-review-mark {
      background: transparent;
      border-bottom-style: dotted;
    }
    .hl-viewer-stack {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 62vh;
      max-height: 62dvh;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
    }
    .hl-viewer-entry {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .hl-viewer-entry + .hl-viewer-entry {
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }
    .hl-flash {
      animation: hlPulse 1.5s ease-out;
    }
    @keyframes hlPulse {
      0% { box-shadow: 0 0 0 4px var(--accent-soft); }
      100% { box-shadow: 0 0 0 0 transparent; }
    }

    /* Floating / Mobile-Docked Selection Action Bar */
    .hl-sel-bar {
      position: fixed;
      z-index: 86;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 5px;
      border-radius: 999px;
      background: var(--primary);
      color: var(--on-primary);
      box-shadow: var(--shadow-ambient);
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
      touch-action: manipulation;
      animation: popIn 140ms cubic-bezier(0.2, 0, 0, 1);
    }
    .hl-sel-bar[hidden] { display: none; }
    .hl-sel-bar.is-docked {
      left: 12px !important;
      right: 12px;
      top: auto !important;
      bottom: calc(14px + env(safe-area-inset-bottom, 0px));
      max-width: 520px;
      margin: 0 auto;
      padding: 8px 10px 8px 14px;
      border-radius: 14px;
      justify-content: space-between;
      gap: 10px;
    }
    .hl-sel-bar.is-docked.is-docked-top {
      bottom: auto;
      top: calc(var(--topbar-h) + 10px) !important;
    }
    .hl-sel-preview {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-family: var(--font-ui);
      font-size: 12.5px;
      color: var(--on-primary);
      opacity: 0.88;
      pointer-events: none;
    }
    .hl-sel-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 6px 13px;
      border-radius: 999px;
      font-family: var(--font-ui);
      font-size: 12.5px;
      font-weight: 600;
      color: var(--on-primary);
      white-space: nowrap;
      flex-shrink: 0;
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
      touch-action: manipulation;
    }
    .hl-sel-btn:hover { background: rgba(255, 255, 255, 0.14); }
    .hl-sel-bar.is-docked .hl-sel-btn {
      min-height: 40px;
      padding: 9px 15px;
      border-radius: 10px;
      font-size: 13.5px;
      background: var(--accent);
      color: #FFFFFF;
    }
    .hl-sel-bar.is-docked .hl-sel-btn:hover {
      background: var(--accent);
      filter: brightness(1.06);
    }
    .hl-sel-close {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 14px;
      color: var(--on-primary);
      opacity: 0.78;
      -webkit-user-select: none;
      user-select: none;
      touch-action: manipulation;
    }
    .hl-sel-close:hover { background: rgba(255, 255, 255, 0.14); opacity: 1; }

    /* Highlight Viewer Popover */
    .hl-viewer {
      position: fixed;
      z-index: 85;
      width: min(390px, calc(100vw - 28px));
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-top: 2px solid var(--hl-border);
      border-radius: 10px;
      padding: 15px 17px;
      box-shadow: var(--shadow-ambient);
      display: flex;
      flex-direction: column;
      gap: 10px;
      animation: popIn 150ms cubic-bezier(0.2, 0, 0, 1);
    }
    .hl-viewer[hidden] { display: none; }
    .hl-viewer.is-review { border-top-color: var(--hl-review-border); }
    .hl-viewer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .hl-viewer-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 12px;
      color: var(--ink-muted);
    }
    .hl-cat-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 600;
      background: var(--accent-soft);
      color: var(--accent-ink);
    }
    .hl-sync-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 11px;
      background: var(--bg-container);
      color: var(--ink-muted);
    }
    .hl-sync-badge.is-synced { color: #15803D; background: rgba(22, 163, 74, 0.12); }
    .hl-sync-badge.is-failed { color: #B91C1C; background: rgba(220, 38, 38, 0.12); }
    .hl-viewer-quote {
      margin: 0;
      padding: 8px 10px;
      border-left: 2.5px solid var(--border);
      background: var(--bg-low);
      border-radius: 0 6px 6px 0;
      font-size: 12.5px;
      line-height: 1.55;
      color: var(--ink-muted);
    }
    .hl-viewer-body {
      margin: 0;
      font-size: 13.5px;
      line-height: 1.65;
      color: var(--ink-body);
      white-space: pre-wrap;
      word-break: keep-all;
    }
    .hl-viewer-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 6px;
      border-top: 1px solid var(--border-soft);
    }
    .hl-mini-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 5px 10px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--bg-low);
      font-size: 12px;
      font-weight: 500;
      line-height: 1.35;
      color: var(--ink);
      text-decoration: none;
      white-space: nowrap;
      cursor: pointer;
    }
    .hl-mini-btn:hover { background: var(--bg-container); }
    .hl-mini-btn:disabled { opacity: 0.6; cursor: wait; }
    .hl-mini-btn.is-danger { color: #B91C1C; border-color: rgba(185, 28, 28, 0.3); }
    .hl-mini-btn.is-primary { background: var(--primary); color: var(--on-primary); border-color: var(--primary); }
    .hl-mini-btn.is-primary:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
    .hl-mini-btn.is-ghost {
      padding: 4px 8px;
      font-size: 11.5px;
      background: transparent;
      border-color: var(--border-soft);
      color: var(--ink-muted);
    }
    .hl-mini-btn.is-ghost:hover,
    .hl-mini-btn.is-ghost[aria-expanded="true"] {
      background: var(--bg-container);
      border-color: var(--border);
      color: var(--ink);
    }
    .hl-mini-btn.is-subtle-danger:hover {
      color: #DC2626;
      border-color: rgba(220, 38, 38, 0.35);
      background: rgba(220, 38, 38, 0.08);
    }
    html[data-theme="dark"] .hl-mini-btn.is-subtle-danger:hover {
      color: #F87171;
      border-color: rgba(248, 113, 113, 0.35);
      background: rgba(248, 113, 113, 0.12);
    }

    /* Comment Composer Modal */
    .hl-composer-backdrop {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      inset: 0;
      z-index: 94;
      background: rgba(17, 24, 39, 0.48);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      overscroll-behavior: contain;
    }
    .hl-composer-backdrop[hidden] { display: none; }
    .hl-composer {
      width: min(480px, 100%);
      max-height: 90vh;
      max-height: 90dvh;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px 22px;
      box-shadow: var(--shadow-ambient);
      display: flex;
      flex-direction: column;
      gap: 14px;
      animation: popIn 160ms cubic-bezier(0.2, 0, 0, 1);
    }
    .hl-composer-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .hl-composer-title {
      margin: 2px 0 0;
      font-size: 15.5px;
      font-weight: 700;
      color: var(--ink);
    }
    .hl-cat-row {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .hl-cat-chip {
      padding: 6px 11px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-low);
      font-size: 12px;
      font-weight: 500;
      color: var(--ink-muted);
      transition: all 140ms ease-out;
    }
    .hl-cat-chip:hover { border-color: var(--accent); color: var(--ink); }
    .hl-cat-chip[aria-pressed="true"] {
      background: var(--accent);
      border-color: var(--accent);
      color: #FFFFFF;
      font-weight: 600;
    }
    .hl-textarea, .hl-input, .hl-select {
      width: 100%;
      font-family: var(--font-ui);
      font-size: 13.5px;
      color: var(--ink);
      background: var(--bg-low);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      outline: none;
    }
    .hl-textarea { min-height: 96px; resize: vertical; line-height: 1.6; }
    .hl-textarea:focus, .hl-input:focus, .hl-select:focus {
      border-color: var(--accent);
      background: var(--bg-card);
    }
    .hl-composer-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .hl-privacy-note {
      font-size: 11.5px;
      color: var(--ink-muted);
      line-height: 1.45;
    }
    .hl-hp {
      position: absolute;
      left: -9999px;
      opacity: 0;
      pointer-events: none;
    }

    /* Floating Action Pills (My Notes + Author-Only Review Reopen) */
    .fab-stack {
      position: fixed;
      right: 22px;
      bottom: calc(22px + env(safe-area-inset-bottom, 0px));
      z-index: 78;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
      transition: bottom 150ms ease-out;
    }
    body.hl-dock-bottom-open .fab-stack {
      bottom: calc(82px + env(safe-area-inset-bottom, 0px));
    }
    .notes-fab, .review-fab {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 15px;
      border-radius: 999px;
      background: var(--bg-card);
      color: var(--ink);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-ambient);
      font-size: 12.5px;
      font-weight: 600;
    }
    .notes-fab[hidden], .review-fab[hidden] { display: none; }
    .notes-fab:hover { border-color: var(--accent); color: var(--accent-ink); }
    .review-fab {
      border-color: var(--hl-review-border);
      border-color: color-mix(in srgb, var(--hl-review-border) 50%, var(--border));
    }
    .review-fab:hover { border-color: var(--hl-review-border); color: var(--hl-review-border); }
    .notes-fab-count, .review-fab-count {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      border-radius: 999px;
      background: var(--accent);
      color: #FFFFFF;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
    }
    .review-fab-count { background: var(--hl-review-border); }
    .review-fab-count[hidden] { display: none; }

    /* Bottom-Left Public Patch Notes FAB & Left Slide-Over Drawer */
    .fab-stack-left {
      position: fixed;
      left: 22px;
      bottom: calc(22px + env(safe-area-inset-bottom, 0px));
      z-index: 78;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      transition: bottom 150ms ease-out;
    }
    body.hl-dock-bottom-open .fab-stack-left {
      bottom: calc(82px + env(safe-area-inset-bottom, 0px));
    }
    .patch-fab {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 9px 15px;
      border-radius: 999px;
      background: var(--bg-card);
      color: var(--ink);
      border: 1px solid var(--border);
      box-shadow: var(--shadow-ambient);
      font-size: 12.5px;
      font-weight: 600;
      transition: border-color 150ms ease-out, color 150ms ease-out, transform 150ms ease-out;
    }
    .patch-fab:hover {
      border-color: var(--accent);
      color: var(--accent-ink);
      transform: translateY(-1px);
    }
    .patch-fab-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: var(--accent);
      flex-shrink: 0;
    }
    .patch-fab-ver {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 20px;
      padding: 0 7px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent-ink);
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
    }
    .patch-backdrop {
      position: fixed;
      inset: 0;
      z-index: 88;
      background: rgba(15, 17, 21, 0.42);
      -webkit-backdrop-filter: blur(2px);
      backdrop-filter: blur(2px);
    }
    .patch-backdrop[hidden] { display: none; }
    .side-drawer-left {
      left: 0;
      right: auto;
      border-left: none;
      border-right: 1px solid var(--border);
      width: min(490px, 100vw);
    }
    .patch-drawer-bar { gap: 10px; }
    .patch-filter-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .patch-ver-chip {
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-card);
      color: var(--ink-muted);
      font-family: var(--font-mono);
      font-size: 11.5px;
      font-weight: 700;
      transition: background-color 140ms ease-out, color 140ms ease-out, border-color 140ms ease-out;
    }
    .patch-ver-chip:hover { color: var(--ink); border-color: var(--ink-muted); }
    .patch-ver-chip.is-active {
      background: var(--primary);
      color: var(--on-primary);
      border-color: var(--primary);
    }
    .patch-drawer-list {
      gap: 18px;
      padding: 16px 18px 28px;
    }
    .patch-release {
      flex-shrink: 0;
      background: var(--bg-low);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      transition: border-color 150ms ease-out;
    }
    .patch-release:hover {
      border-color: var(--ink-muted);
    }
    .patch-release[open] {
      border-color: var(--border);
    }
    .patch-release-head {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding: 15px 16px;
      cursor: pointer;
      -webkit-user-select: none;
      user-select: none;
      transition: background-color 150ms ease-out;
    }
    .patch-release-head::-webkit-details-marker { display: none; }
    .patch-release-head:hover {
      background: var(--bg-container);
    }
    .patch-release-head:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: -2px;
      border-radius: 11px;
    }
    .patch-release[open] > .patch-release-head {
      border-bottom: 1px solid var(--border-soft);
    }
    .patch-release-meta {
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }
    .patch-ver-pill {
      display: inline-flex;
      align-items: center;
      padding: 2px 9px;
      border-radius: 999px;
      background: var(--primary);
      color: var(--on-primary);
      font-family: var(--font-mono);
      font-size: 11.5px;
      font-weight: 700;
    }
    .patch-latest-pill {
      display: inline-flex;
      align-items: center;
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent-ink);
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    .patch-release-title {
      margin: 2px 0 0;
      font-family: var(--font-display);
      font-size: 15px;
      font-weight: 700;
      line-height: 1.4;
      color: var(--ink);
    }
    .patch-release-summary {
      margin: 2px 0 0;
      font-size: 12.8px;
      line-height: 1.62;
      color: var(--ink-muted);
    }
    .patch-release-foot {
      margin-top: 6px;
      padding-top: 10px;
      border-top: 1px solid var(--border-soft);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .patch-mini-stats {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-wrap: wrap;
    }
    .patch-mini-stat {
      display: inline-flex;
      align-items: center;
      padding: 1px 6px;
      border-radius: 4px;
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.03em;
    }
    .patch-mini-stat.is-feature { background: rgba(124, 58, 237, 0.13); color: #6D28D9; }
    .patch-mini-stat.is-new { background: rgba(22, 163, 74, 0.14); color: #15803D; }
    .patch-mini-stat.is-improve { background: rgba(37, 99, 235, 0.14); color: #1D4ED8; }
    .patch-mini-stat.is-fix { background: var(--accent-soft); color: var(--accent-ink); }
    .patch-mini-stat.is-keep { background: var(--bg-container); color: var(--ink-muted); }
    html[data-theme="dark"] .patch-mini-stat.is-feature { background: rgba(167, 139, 250, 0.18); color: #C4B5FD; }
    html[data-theme="dark"] .patch-mini-stat.is-new { background: rgba(74, 222, 128, 0.16); color: #86EFAC; }
    html[data-theme="dark"] .patch-mini-stat.is-improve { background: rgba(96, 165, 250, 0.18); color: #93C5FD; }
    .patch-toggle-hint {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: var(--accent-ink);
      font-size: 11.5px;
      font-weight: 700;
      margin-left: auto;
    }
    .patch-label-open { display: none; }
    .patch-release[open] .patch-label-closed { display: none; }
    .patch-release[open] .patch-label-open { display: inline; }
    .patch-chevron {
      display: inline-block;
      font-size: 12px;
      line-height: 1;
      transition: transform 160ms ease-out;
    }
    .patch-release[open] .patch-chevron { transform: rotate(180deg); }
    .patch-groups {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 14px 16px 16px;
    }
    .patch-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .patch-group-head {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .patch-group-title {
      font-size: 13.2px;
      font-weight: 700;
      color: var(--ink);
    }
    .patch-tag {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2px 7px;
      border-radius: 5px;
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      flex-shrink: 0;
    }
    .patch-tag.is-feature { background: rgba(124, 58, 237, 0.13); color: #6D28D9; }
    .patch-tag.is-new { background: rgba(22, 163, 74, 0.14); color: #15803D; }
    .patch-tag.is-improve { background: rgba(37, 99, 235, 0.14); color: #1D4ED8; }
    .patch-tag.is-fix { background: var(--accent-soft); color: var(--accent-ink); }
    .patch-tag.is-keep { background: var(--bg-container); color: var(--ink-muted); }
    html[data-theme="dark"] .patch-tag.is-feature { background: rgba(167, 139, 250, 0.18); color: #C4B5FD; }
    html[data-theme="dark"] .patch-tag.is-new { background: rgba(74, 222, 128, 0.16); color: #86EFAC; }
    html[data-theme="dark"] .patch-tag.is-improve { background: rgba(96, 165, 250, 0.18); color: #93C5FD; }
    .patch-item-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .patch-item {
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 8px;
      padding: 9px 11px;
      font-size: 12.8px;
      line-height: 1.62;
      color: var(--ink-body);
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .patch-jump-group {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-wrap: wrap;
    }
    .patch-jump-chip {
      display: inline-flex;
      align-items: center;
      padding: 1px 7px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-low);
      color: var(--accent-ink);
      font-family: var(--font-mono);
      font-size: 10.5px;
      font-weight: 700;
      transition: background-color 140ms ease-out, border-color 140ms ease-out;
    }
    .patch-jump-chip:hover {
      background: var(--accent-soft);
      border-color: var(--accent);
    }

    /* Slide-over Drawers (My Notes + Author Review) */
    .side-drawer {
      position: fixed;
      top: 0;
      right: 0;
      z-index: 90;
      width: min(440px, 100vw);
      height: 100vh;
      height: 100dvh;
      background: var(--bg-card);
      border-left: 1px solid var(--border);
      box-shadow: var(--shadow-ambient);
      display: flex;
      flex-direction: column;
    }
    .side-drawer[hidden] { display: none; }
    .side-drawer-head {
      padding: 16px 18px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .side-drawer-title { margin: 0; font-size: 15px; font-weight: 700; color: var(--ink); }
    .side-drawer-bar {
      padding: 12px 16px;
      border-bottom: 1px solid var(--border-soft);
      background: var(--bg-low);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .side-drawer-row {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .review-drawer-bar {
      gap: 10px;
    }
    .review-session-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border-soft);
    }
    .review-status-pill {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 12px;
      font-weight: 600;
      color: var(--ink);
      white-space: nowrap;
    }
    .review-status-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #22C55E;
      box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
      flex-shrink: 0;
    }
    .review-session-actions {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }
    .review-auth-panel {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .review-auth-panel.is-inline-config {
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border-soft);
    }
    .review-auth-panel.is-inline-config .hl-mini-btn.is-primary {
      background: var(--bg-card);
      color: var(--ink);
      border-color: var(--border);
    }
    .review-auth-panel.is-inline-config .hl-mini-btn.is-primary:hover {
      background: var(--bg-container);
      border-color: var(--border);
    }
    .review-key-row {
      display: flex;
      align-items: stretch;
      gap: 6px;
    }
    .review-key-row .hl-input {
      flex: 1;
      height: 36px;
      padding: 0 11px;
      font-size: 13px;
    }
    .review-key-row .hl-mini-btn {
      height: 36px;
      padding: 0 14px;
      font-weight: 600;
    }
    .review-endpoint-details {
      border: 1px solid var(--border-soft);
      border-radius: 8px;
      background: var(--bg-card);
      padding: 7px 10px;
    }
    .review-endpoint-summary {
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      cursor: pointer;
      font-size: 11.5px;
      font-weight: 500;
      color: var(--ink-muted);
      -webkit-user-select: none;
      user-select: none;
    }
    .review-endpoint-summary::-webkit-details-marker { display: none; }
    .review-endpoint-summary-left {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .review-endpoint-chevron {
      display: inline-block;
      font-size: 10px;
      transition: transform 140ms ease-out;
    }
    .review-endpoint-details[open] .review-endpoint-chevron {
      transform: rotate(90deg);
    }
    .review-endpoint-host {
      font-size: 11px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 190px;
    }
    .review-endpoint-details .hl-input {
      margin-top: 7px;
      height: 34px;
      padding: 0 10px;
      font-size: 11.5px;
      font-family: var(--font-mono);
    }
    .review-controls {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .review-filter-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 6px;
    }
    .review-filter-grid .hl-select {
      width: 100%;
      height: 34px;
      padding: 0 8px;
      font-size: 12px;
    }
    .review-action-bar {
      display: flex;
      align-items: stretch;
      gap: 8px;
    }
    .review-action-bar .hl-mini-btn {
      height: 36px;
      padding: 0 13px;
      font-size: 12.5px;
    }
    .review-action-bar .hl-mini-btn:not(.is-primary) {
      background: var(--bg-card);
    }
    .review-action-bar .hl-mini-btn:not(.is-primary):hover {
      background: var(--bg-container);
    }
    .review-action-bar .review-primary-action {
      flex: 1;
      font-weight: 600;
    }
    .side-drawer-list {
      flex: 1;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
      padding: 14px 16px calc(28px + env(safe-area-inset-bottom, 0px));
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .note-card {
      padding: 12px 14px;
      border-radius: 8px;
      border: 1px solid var(--border-soft);
      background: var(--bg-low);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .note-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 11.5px;
      color: var(--ink-muted);
    }
    .note-card-quote {
      margin: 0;
      padding: 6px 9px;
      border-left: 2.5px solid var(--hl-border);
      background: var(--bg-card);
      border-radius: 0 5px 5px 0;
      font-size: 12px;
      line-height: 1.5;
      color: var(--ink-muted);
      cursor: pointer;
    }
    .note-card-quote.is-review { border-left-color: var(--hl-review-border); }
    .note-card-quote:hover { color: var(--ink); }
    .note-card-text {
      margin: 0;
      font-size: 13px;
      line-height: 1.6;
      color: var(--ink-body);
      white-space: pre-wrap;
    }
    .note-card-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    /* Toast */
    .hl-toast {
      position: fixed;
      left: 50%;
      bottom: calc(24px + env(safe-area-inset-bottom, 0px));
      transform: translateX(-50%);
      z-index: 100;
      padding: 10px 18px;
      border-radius: 999px;
      background: var(--primary);
      color: var(--on-primary);
      font-size: 13px;
      font-weight: 500;
      box-shadow: var(--shadow-ambient);
      white-space: nowrap;
      max-width: calc(100vw - 32px);
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hl-toast[hidden] { display: none; }

    @media (max-width: 680px) {
      .fab-stack { right: 14px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }
      .fab-stack-left { left: 14px; bottom: calc(16px + env(safe-area-inset-bottom, 0px)); }
      .patch-fab { padding: 8px 12px; font-size: 12px; }
    }
    @media (max-width: 680px), (pointer: coarse) {
      /* iOS Safari는 16px 미만 입력칸 포커스 시 화면을 강제 확대하므로 16px 유지 */
      .hl-textarea, .hl-input, .hl-select {
        font-size: 16px;
      }
      .hl-composer-backdrop {
        align-items: flex-start;
        padding: 12px 12px calc(12px + env(safe-area-inset-bottom, 0px));
        overflow-y: auto;
      }
      .hl-composer {
        margin: auto 0;
        max-height: 100%;
        padding: 16px;
        gap: 11px;
      }
      .hl-textarea { min-height: 82px; }
    }

    /* =========================================================================
       Author Inline Edit Mode, Diff Preview & Edit Queue (Agent Learning Log)
       ========================================================================= */
    :root,
    html[data-theme="light"] {
      --ed-accent: #0F766E;
      --ed-accent-strong: #115E59;
      --ed-soft: rgba(15, 118, 110, 0.09);
      --ed-border: rgba(15, 118, 110, 0.34);
      --ed-del-bg: rgba(220, 38, 38, 0.13);
      --ed-del-ink: #B91C1C;
      --ed-ins-bg: rgba(16, 185, 129, 0.17);
      --ed-ins-ink: #065F46;
    }
    html[data-theme="sepia"] {
      --ed-accent: #146B5E;
      --ed-accent-strong: #0F5147;
      --ed-soft: rgba(20, 107, 94, 0.10);
      --ed-border: rgba(20, 107, 94, 0.35);
      --ed-del-bg: rgba(185, 28, 28, 0.13);
      --ed-del-ink: #991B1B;
      --ed-ins-bg: rgba(15, 118, 110, 0.16);
      --ed-ins-ink: #0F5147;
    }
    html[data-theme="dark"] {
      --ed-accent: #2DD4BF;
      --ed-accent-strong: #5EEAD4;
      --ed-soft: rgba(45, 212, 191, 0.12);
      --ed-border: rgba(45, 212, 191, 0.38);
      --ed-del-bg: rgba(248, 113, 113, 0.20);
      --ed-del-ink: #FCA5A5;
      --ed-ins-bg: rgba(52, 211, 153, 0.20);
      --ed-ins-ink: #6EE7B7;
    }

    /* Author Drawer Tabs */
    .review-tabs {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 6px;
      padding: 8px 16px 0;
      background: var(--bg-low);
      border-bottom: 1px solid var(--border);
    }
    .review-tab-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 10px 10px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink-muted);
      border-bottom: 2px solid transparent;
      margin-bottom: -1px;
      transition: color 140ms ease-out, border-color 140ms ease-out;
    }
    .review-tab-btn:hover { color: var(--ink); }
    .review-tab-btn.is-active {
      color: var(--ink);
      border-bottom-color: var(--accent);
    }
    .review-tab-btn[data-review-tab="edits"].is-active {
      color: var(--ed-accent);
      border-bottom-color: var(--ed-accent);
    }
    .review-tab-count {
      padding: 1px 6px;
      border-radius: 999px;
      background: var(--bg-container);
      color: var(--ink-muted);
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
    }
    .review-tab-btn.is-active .review-tab-count {
      background: var(--accent-soft);
      color: var(--accent-ink);
    }
    .review-tab-btn[data-review-tab="edits"].is-active .review-tab-count {
      background: var(--ed-soft);
      color: var(--ed-accent);
    }
    .review-tab-panel {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }

    /* Editable Blocks & Visual Markers */
    body.is-edit-mode .chapter-prose [data-pid],
    body.is-edit-mode #view-cover [data-pid] {
      cursor: pointer;
      border-radius: 5px;
      transition: background-color 140ms ease-out, outline-color 140ms ease-out;
    }
    body.is-edit-mode .chapter-prose [data-pid]:hover,
    body.is-edit-mode #view-cover [data-pid]:hover {
      background: var(--ed-soft);
      outline: 1.5px dashed var(--ed-border);
      outline-offset: 4px;
    }
    .chapter-prose [data-pid].is-edited-block {
      box-shadow: inset 3px 0 0 var(--ed-accent);
      padding-left: 11px;
      border-radius: 0 5px 5px 0;
    }
    #view-cover [data-pid].is-edited-block {
      outline: 1.5px solid var(--ed-border);
      outline-offset: 3px;
      border-radius: 4px;
    }
    .chapter-prose [data-pid].is-editing-source,
    #view-cover [data-pid].is-editing-source {
      background: var(--ed-soft);
      outline: 2px solid var(--ed-accent);
      outline-offset: 4px;
      border-radius: 6px;
    }
    .ed-diff-del {
      background: var(--ed-del-bg);
      color: var(--ed-del-ink);
      text-decoration: line-through;
      padding: 1px 2px;
      border-radius: 3px;
    }
    .ed-diff-ins {
      background: var(--ed-ins-bg);
      color: var(--ed-ins-ink);
      text-decoration: none;
      padding: 1px 3px;
      border-radius: 3px;
      font-weight: 500;
    }
    .ed-diff-fn {
      display: inline-block;
      padding: 0 5px;
      margin: 0 1px;
      border-radius: 4px;
      background: var(--bg-container);
      border: 1px solid var(--border);
      font-family: var(--font-mono);
      font-size: 0.78em;
      color: var(--ink-muted);
      vertical-align: baseline;
    }

    /* Inline Editor Card (Used inline in Scroll/Mobile and anchored in Book Spread Mode) */
    .ed-inline-host {
      margin: 10px 0 18px;
      scroll-margin-top: 84px;
      scroll-margin-bottom: 112px;
    }
    body.is-edit-mode .hl-toast {
      bottom: calc(76px + env(safe-area-inset-bottom, 0px));
    }
    .ed-popover-backdrop {
      position: fixed;
      inset: 0;
      z-index: 94;
      background: rgba(15, 23, 42, 0.34);
      -webkit-backdrop-filter: blur(2px);
      backdrop-filter: blur(2px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      overflow-y: auto;
    }
    .ed-popover-backdrop .ed-editor-card {
      width: min(680px, 100%);
      max-height: calc(100dvh - 36px);
      overflow-y: auto;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.28);
    }
    .ed-editor-card {
      background: var(--bg-card);
      border: 1.5px solid var(--ed-accent);
      border-radius: 12px;
      padding: 14px 16px;
      box-shadow: var(--shadow-ambient);
      display: flex;
      flex-direction: column;
      gap: 10px;
      font-family: var(--font-ui);
      font-size: 13px;
      line-height: 1.55;
      color: var(--ink);
      text-indent: 0;
    }
    .ed-editor-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .ed-editor-loc {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .ed-pid-pill {
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--ed-soft);
      color: var(--ed-accent);
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
    }
    .ed-fn-notice {
      padding: 6px 10px;
      border-radius: 7px;
      background: var(--bg-low);
      border: 1px solid var(--border-soft);
      font-size: 11.5px;
      color: var(--ink-muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .ed-fn-notice.is-warn {
      background: var(--ed-del-bg);
      border-color: var(--ed-del-ink);
      color: var(--ed-del-ink);
      font-weight: 600;
    }
    .ed-live-diff {
      padding: 10px 12px;
      border-radius: 8px;
      background: var(--bg-low);
      border: 1px solid var(--border);
      font-size: 13.5px;
      line-height: 1.72;
      color: var(--ink-body);
      white-space: pre-wrap;
      word-break: keep-all;
    }
    .ed-textarea {
      width: 100%;
      min-height: 92px;
      padding: 11px 13px;
      border-radius: 8px;
      border: 1.5px solid var(--border);
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font-prose);
      font-size: 15px;
      line-height: 1.78;
      resize: vertical;
      outline: none;
    }
    .ed-textarea:focus {
      border-color: var(--ed-accent);
      box-shadow: 0 0 0 3px var(--ed-soft);
    }
    .ed-meta-label {
      font-size: 11.5px;
      font-weight: 600;
      color: var(--ink-muted);
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ed-chip-row {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }
    .ed-tag-chip, .ed-scope-chip {
      padding: 4px 9px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-low);
      color: var(--ink-muted);
      font-size: 11.5px;
      font-weight: 500;
      transition: all 120ms ease-out;
    }
    .ed-tag-chip:hover, .ed-scope-chip:hover {
      border-color: var(--ed-accent);
      color: var(--ink);
    }
    .ed-tag-chip[aria-pressed="true"],
    .ed-scope-chip[aria-pressed="true"] {
      background: var(--ed-accent);
      border-color: var(--ed-accent);
      color: #FFFFFF;
      font-weight: 600;
    }
    html[data-theme="dark"] .ed-tag-chip[aria-pressed="true"],
    html[data-theme="dark"] .ed-scope-chip[aria-pressed="true"] {
      color: #082F2B;
    }
    .ed-intent-input {
      width: 100%;
      height: 36px;
      padding: 0 11px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg);
      color: var(--ink);
      font-size: 13px;
    }
    .ed-intent-input:focus {
      border-color: var(--ed-accent);
      outline: none;
    }
    .ed-editor-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      padding-top: 4px;
      border-top: 1px solid var(--border-soft);
    }
    .ed-btn-accent {
      background: var(--ed-accent) !important;
      border-color: var(--ed-accent) !important;
      color: #FFFFFF !important;
      font-weight: 600;
    }
    .ed-btn-accent:hover { opacity: 0.92; }
    html[data-theme="dark"] .ed-btn-accent { color: #082F2B !important; }

    /* Floating Edit Mode Control Bar */
    .edit-mode-bar {
      position: fixed;
      left: 50%;
      bottom: calc(18px + env(safe-area-inset-bottom, 0px));
      transform: translateX(-50%);
      z-index: 88;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 10px 7px 13px;
      border-radius: 999px;
      background: var(--bg-card);
      border: 1.5px solid var(--ed-accent);
      box-shadow: 0 14px 36px rgba(15, 23, 42, 0.22);
      max-width: calc(100vw - 24px);
      flex-wrap: wrap;
      justify-content: center;
    }
    .edit-mode-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 700;
      color: var(--ed-accent);
      white-space: nowrap;
    }
    .edit-mode-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--ed-accent);
      box-shadow: 0 0 0 3px var(--ed-soft);
    }
    .ed-seg-group {
      display: inline-flex;
      align-items: center;
      padding: 2px;
      border-radius: 999px;
      background: var(--bg-container);
      border: 1px solid var(--border);
      gap: 2px;
    }
    .ed-seg-btn {
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 500;
      color: var(--ink-muted);
      white-space: nowrap;
    }
    .ed-seg-btn[aria-pressed="true"] {
      background: var(--ed-accent);
      color: #FFFFFF;
      font-weight: 600;
    }
    html[data-theme="dark"] .ed-seg-btn[aria-pressed="true"] { color: #082F2B; }

    /* Edit Queue Panel in Author Drawer */
    .ed-mode-banner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 12px;
      border-radius: 9px;
      background: var(--bg-card);
      border: 1px solid var(--border);
    }
    .ed-mode-banner.is-on {
      background: var(--ed-soft);
      border-color: var(--ed-border);
    }
    .ed-mode-banner-copy {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }
    .ed-mode-banner-title {
      font-size: 12.5px;
      font-weight: 700;
      color: var(--ink);
    }
    .ed-mode-banner-sub {
      font-size: 11px;
      color: var(--ink-muted);
      line-height: 1.4;
    }
    .ed-sync-hint {
      padding: 7px 10px;
      border-radius: 7px;
      background: var(--bg-card);
      border: 1px dashed var(--border);
      font-size: 11.5px;
      line-height: 1.45;
      color: var(--ink-muted);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ed-export-box {
      display: flex;
      flex-direction: column;
      gap: 7px;
      padding: 10px 11px;
      border-radius: 9px;
      background: var(--bg-card);
      border: 1px solid var(--border);
    }
    .ed-export-row {
      display: flex;
      align-items: stretch;
      gap: 6px;
    }
    .ed-export-row .hl-mini-btn {
      height: 34px;
      font-size: 12px;
      padding: 0 11px;
      white-space: nowrap;
    }
    .ed-export-primary {
      flex: 1;
    }
    .ed-select-strip {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      color: var(--ink-muted);
    }
    .ed-card {
      padding: 12px 13px;
      border-radius: 9px;
      border: 1px solid var(--border-soft);
      background: var(--bg-low);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ed-card.is-selected {
      border-color: var(--ed-border);
      box-shadow: inset 3px 0 0 var(--ed-accent);
    }
    .ed-card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ed-card-loc-wrap {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
    }
    .ed-card-chk {
      width: 15px;
      height: 15px;
      accent-color: var(--ed-accent);
      cursor: pointer;
      flex-shrink: 0;
    }
    .ed-card-loc {
      font-size: 12px;
      font-weight: 600;
      color: var(--ink);
      text-align: left;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .ed-card-loc:hover { color: var(--ed-accent); text-decoration: underline; }
    .ed-card-diff {
      margin: 0;
      padding: 8px 10px;
      border-radius: 7px;
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      font-size: 12.5px;
      line-height: 1.64;
      color: var(--ink-body);
      white-space: pre-wrap;
      word-break: keep-all;
      cursor: pointer;
    }
    .ed-card-intent {
      margin: 0;
      padding: 5px 9px;
      border-left: 2.5px solid var(--ed-accent);
      background: var(--ed-soft);
      border-radius: 0 5px 5px 0;
      font-size: 12px;
      line-height: 1.5;
      color: var(--ink-body);
    }
    .ed-card-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .ed-mini-tag {
      padding: 2px 7px;
      border-radius: 999px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      font-size: 11px;
      color: var(--ink-muted);
    }
    .ed-mini-tag.is-scope {
      background: var(--ed-soft);
      border-color: var(--ed-border);
      color: var(--ed-accent);
      font-weight: 600;
    }

    @media (max-width: 680px), (pointer: coarse) {
      .ed-textarea, .ed-intent-input { font-size: 16px; }
      .edit-mode-bar {
        bottom: calc(64px + env(safe-area-inset-bottom, 0px));
        border-radius: 14px;
        padding: 8px 10px;
      }
      body.is-edit-mode .hl-toast {
        bottom: calc(136px + env(safe-area-inset-bottom, 0px));
      }
    }
  `;

  const FEEDBACK_HTML = String.raw`
  <!-- Floating / Mobile-Docked Selection Trigger (Drag or Long-Press to Comment) -->
  <div id="hl-sel-bar" class="hl-sel-bar" hidden>
    <span id="hl-sel-preview" class="hl-sel-preview" hidden></span>
    <button type="button" id="hl-sel-btn" class="hl-sel-btn">💬 코멘트 남기기</button>
    <button type="button" id="hl-sel-close" class="hl-sel-close" aria-label="선택 바 닫기" hidden>✕</button>
  </div>

  <!-- Highlight Viewer Popover (Supports Single & Stacked Overlapping Notes) -->
  <aside id="hl-viewer" class="hl-viewer" role="dialog" aria-label="하이라이트 코멘트" hidden>
    <div class="hl-viewer-head">
      <div id="hl-viewer-meta" class="hl-viewer-meta"></div>
      <button type="button" id="hl-viewer-close" class="fn-popover-close" aria-label="닫기">✕</button>
    </div>
    <div id="hl-viewer-stack" class="hl-viewer-stack"></div>
  </aside>

  <!-- Comment Composer Modal -->
  <div id="hl-composer-backdrop" class="hl-composer-backdrop" hidden>
    <form id="hl-composer" class="hl-composer" role="dialog" aria-modal="true" aria-label="코멘트 남기기">
      <div class="hl-composer-head">
        <div>
          <span id="hl-comp-loc" class="mono-label accent-text"></span>
          <h3 class="hl-composer-title">선택한 구절에 코멘트 남기기</h3>
        </div>
        <button type="button" id="hl-comp-close" class="fn-popover-close" aria-label="닫기">✕</button>
      </div>
      <p id="hl-comp-quote" class="hl-viewer-quote"></p>
      <div class="hl-cat-row" role="group" aria-label="코멘트 유형">
        <button type="button" class="hl-cat-chip" data-hl-cat="오탈자/어색함" aria-pressed="false">오탈자/어색함</button>
        <button type="button" class="hl-cat-chip" data-hl-cat="내용 의견" aria-pressed="true">내용 의견</button>
        <button type="button" class="hl-cat-chip" data-hl-cat="좋아요" aria-pressed="false">좋아요</button>
        <button type="button" class="hl-cat-chip" data-hl-cat="질문" aria-pressed="false">질문</button>
      </div>
      <textarea id="hl-comp-text" class="hl-textarea" placeholder="오탈자, 어색한 표현, 좋았던 점이나 의견을 편하게 적어 주세요." required maxlength="2000"></textarea>
      <input type="text" id="hl-comp-name" class="hl-input" placeholder="닉네임 (선택 · 미입력 시 익명, 한 번 적으면 자동 기억)" maxlength="40">
      <input type="text" id="hl-comp-hp" class="hl-hp" name="hp_confirm_field" tabindex="-1" autocomplete="new-password" aria-hidden="true">
      <div class="hl-composer-foot">
        <span class="hl-privacy-note">내 메모는 이 브라우저에만 표시되고<br>저자에게만 비공개로 전달됩니다.</span>
        <div class="side-drawer-row">
          <button type="button" id="hl-comp-cancel" class="hl-mini-btn">취소</button>
          <button type="submit" id="hl-comp-submit" class="hl-mini-btn is-primary">남기기</button>
        </div>
      </div>
    </form>
  </div>

  <!-- Floating Action Pills (My Notes + Author-Only Review/Edit Reopen) -->
  <div class="fab-stack">
    <button type="button" id="review-fab" class="review-fab" title="저자 리뷰 · 직접 편집 열기 (Alt+Shift+R / 편집 토글 Alt+Shift+E)" hidden>
      <span>저자 도구</span>
      <span id="review-fab-count" class="review-fab-count" hidden>0</span>
    </button>
    <button type="button" id="notes-fab" class="notes-fab" hidden>
      <span>내 메모</span>
      <span id="notes-fab-count" class="notes-fab-count">0</span>
    </button>
  </div>

  <!-- Floating Edit Mode Bar (Visible when Author Inline Edit Mode is ON) -->
  <div id="edit-mode-bar" class="edit-mode-bar" role="region" aria-label="직접 편집 도구 막대" hidden>
    <span class="edit-mode-badge">
      <span class="edit-mode-dot" aria-hidden="true"></span>
      <span>편집 중 · 문단 클릭</span>
    </span>
    <div class="ed-seg-group" role="group" aria-label="편집 미리보기 방식">
      <button type="button" class="ed-seg-btn" data-edit-view="after" aria-pressed="true">수정본</button>
      <button type="button" class="ed-seg-btn" data-edit-view="diff" aria-pressed="false">Diff</button>
      <button type="button" class="ed-seg-btn" data-edit-view="before" aria-pressed="false">원문</button>
    </div>
    <button type="button" id="edit-bar-open-queue" class="hl-mini-btn">편집함 (<span id="edit-bar-count">0</span>)</button>
    <button type="button" id="edit-bar-copy-agent" class="hl-mini-btn ed-btn-accent">에이전트 복사</button>
    <button type="button" id="edit-bar-exit" class="hl-mini-btn">종료</button>
  </div>

  <!-- Book-Spread Floating Inline Editor Host -->
  <div id="edit-inline-popover" class="ed-popover-backdrop" hidden></div>

  <!-- Private Local Notes Drawer (Reader's Own Notes Only) -->
  <aside id="notes-drawer" class="side-drawer" aria-label="내가 남긴 메모" hidden>
    <div class="side-drawer-head">
      <div>
        <span class="mono-label accent-text">MY NOTES</span>
        <h3 class="side-drawer-title">내가 남긴 코멘트 (<span id="notes-drawer-count">0</span>)</h3>
      </div>
      <button type="button" id="notes-drawer-close" class="fn-popover-close" aria-label="닫기">✕</button>
    </div>
    <div class="side-drawer-bar">
      <div class="side-drawer-row" style="justify-content:space-between;">
        <span class="hl-privacy-note">이 브라우저에만 표시되는 내 메모입니다.</span>
        <div class="side-drawer-row">
          <button type="button" id="notes-copy-md-btn" class="hl-mini-btn">Markdown 복사</button>
        </div>
      </div>
    </div>
    <div id="notes-drawer-list" class="side-drawer-list"></div>
  </aside>

  <!-- Author-Only Private Workspace Drawer (?review=1 or Alt+Shift+R) -->
  <aside id="review-drawer" class="side-drawer" aria-label="저자 전용 검토 및 직접 편집" hidden>
    <div class="side-drawer-head">
      <div>
        <span class="mono-label accent-text">AUTHOR WORKSPACE · PRIVATE</span>
        <h3 class="side-drawer-title">저자 검토 · 직접 편집</h3>
      </div>
      <button type="button" id="review-drawer-close" class="fn-popover-close" aria-label="닫기">✕</button>
    </div>

    <div class="review-tabs" role="tablist" aria-label="저자 도구 탭">
      <button type="button" id="review-tab-feedback" class="review-tab-btn is-active" data-review-tab="feedback" role="tab" aria-selected="true">
        <span>베타 피드백</span>
        <span id="review-count" class="review-tab-count">0</span>
      </button>
      <button type="button" id="review-tab-edits" class="review-tab-btn" data-review-tab="edits" role="tab" aria-selected="false">
        <span>직접 편집</span>
        <span id="edit-tab-count" class="review-tab-count">0</span>
      </button>
    </div>

    <!-- Shared Google Sheets Connection Strip -->
    <div class="side-drawer-bar review-drawer-bar" style="padding-bottom:10px;">
      <!-- Zone 1: Connected Session & Sync Strip (visible after unlock) -->
      <div id="review-session-bar" class="review-session-bar" style="padding-bottom:0;border-bottom:none;" hidden>
        <span class="review-status-pill">
          <span class="review-status-dot" aria-hidden="true"></span>
          <span>시트 연결됨</span>
        </span>
        <div class="review-session-actions">
          <button type="button" id="review-refresh-btn" class="hl-mini-btn is-ghost" title="최신 피드백 및 편집로그 다시 불러오기">↻ 새로고침</button>
          <button type="button" id="review-config-btn" class="hl-mini-btn is-ghost" aria-expanded="false" aria-controls="review-auth-panel" title="웹 앱 URL 및 비밀키 설정">설정</button>
          <button type="button" id="review-logout-btn" class="hl-mini-btn is-ghost is-subtle-danger" title="비밀키 및 세션 정보 지우기">키 지우기</button>
        </div>
      </div>

      <!-- Zone 1b: Auth & Endpoint Form (open before unlock, toggled via 설정 after unlock) -->
      <div id="review-auth-panel" class="review-auth-panel">
        <div class="review-key-row">
          <input type="password" id="review-key-input" class="hl-input" placeholder="저자 비밀키 (REVIEW_KEY)" autocomplete="current-password">
          <button type="button" id="review-load-btn" class="hl-mini-btn is-primary">연결</button>
        </div>
        <details id="review-endpoint-wrap" class="review-endpoint-details">
          <summary class="review-endpoint-summary">
            <span class="review-endpoint-summary-left">
              <span class="review-endpoint-chevron" aria-hidden="true">▸</span>
              <span>웹 앱 연결 주소</span>
            </span>
            <span id="review-endpoint-host" class="mono-label muted-text review-endpoint-host"></span>
          </summary>
          <input type="url" id="review-endpoint-input" class="hl-input" placeholder="Google Apps Script 웹 앱 URL (https://script.google.com/.../exec)">
        </details>
      </div>
    </div>

    <!-- Tab Panel 1: Beta Reader Feedback -->
    <div id="review-panel-feedback" class="review-tab-panel">
      <div id="review-controls" class="side-drawer-bar review-controls" hidden>
        <div class="review-filter-grid">
          <select id="review-sort" class="hl-select" aria-label="정렬 기준" title="정렬 기준">
            <option value="date-desc">최신순</option>
            <option value="date-asc">오래된순</option>
            <option value="author-asc">닉네임순</option>
            <option value="chapter-asc">본문순</option>
            <option value="status-asc">상태순</option>
          </select>
          <select id="review-filter-status" class="hl-select" aria-label="처리 상태 필터">
            <option value="all">전체 상태</option>
            <option value="미확인">미확인</option>
            <option value="반영">반영</option>
            <option value="보류">보류</option>
            <option value="제외">제외</option>
          </select>
          <select id="review-filter-cat" class="hl-select" aria-label="코멘트 유형 필터">
            <option value="all">전체 유형</option>
            <option value="오탈자/어색함">오탈자/어색함</option>
            <option value="내용 의견">내용 의견</option>
            <option value="좋아요">좋아요</option>
            <option value="질문">질문</option>
          </select>
        </div>
        <div class="review-action-bar">
          <button type="button" id="review-copy-ai-btn" class="hl-mini-btn is-primary review-primary-action">AI 수정용 Markdown 복사</button>
          <a id="review-open-sheet-btn" class="hl-mini-btn" target="_blank" rel="noopener noreferrer" role="button" tabindex="0" title="연결된 Google 피드백 시트 열기">시트 바로가기 ↗</a>
        </div>
      </div>
      <div id="review-drawer-list" class="side-drawer-list">
        <div class="hl-privacy-note">저자 비밀키를 입력해 연결하면 베타리더 피드백과 Google 시트 편집로그가 함께 불러와집니다. 비밀키 없이도 <strong>직접 편집</strong> 탭에서 로컬 편집·에이전트 내보내기를 바로 쓸 수 있습니다.</div>
      </div>
    </div>

    <!-- Tab Panel 2: Author Inline Edit Queue & Agent Exporter -->
    <div id="review-panel-edits" class="review-tab-panel" hidden>
      <div class="side-drawer-bar" style="gap:9px;">
        <div id="edit-mode-banner" class="ed-mode-banner">
          <div class="ed-mode-banner-copy">
            <span class="ed-mode-banner-title">페이지 문구 직접 편집</span>
            <span id="edit-mode-banner-sub" class="ed-mode-banner-sub">켜면 본문 문단을 클릭해 바로 고치고 Diff를 기록합니다 (Alt+Shift+E)</span>
          </div>
          <button type="button" id="edit-mode-toggle-btn" class="hl-mini-btn ed-btn-accent">편집 켜기</button>
        </div>

        <div class="side-drawer-row" style="justify-content:space-between;">
          <span class="hl-privacy-note">본문 표시</span>
          <div class="ed-seg-group" role="group" aria-label="본문 편집 표시 모드">
            <button type="button" class="ed-seg-btn" data-edit-view="after" aria-pressed="true">수정본</button>
            <button type="button" class="ed-seg-btn" data-edit-view="diff" aria-pressed="false">Diff</button>
            <button type="button" class="ed-seg-btn" data-edit-view="before" aria-pressed="false">원문</button>
          </div>
        </div>

        <div id="edit-sync-hint" class="ed-sync-hint" hidden></div>

        <div class="review-filter-grid">
          <select id="edit-sort" class="hl-select" aria-label="편집 정렬">
            <option value="date-desc">최근 수정순</option>
            <option value="chapter-asc">본문순</option>
            <option value="status-asc">상태순</option>
          </select>
          <select id="edit-filter-status" class="hl-select" aria-label="편집 상태 필터">
            <option value="all">전체 상태</option>
            <option value="대기">대기</option>
            <option value="직접반영완료">직접반영완료</option>
            <option value="학습완료">학습완료</option>
            <option value="보류">보류</option>
            <option value="폐기">폐기</option>
          </select>
          <select id="edit-filter-tag" class="hl-select" aria-label="편집 목적 태그 필터">
            <option value="all">전체 목적</option>
            <option value="직접 반영">직접 반영</option>
            <option value="문체/말투 교정">문체/말투 교정</option>
            <option value="AI 티 제거">AI 티 제거</option>
            <option value="호흡/문장 분리">호흡/문장 분리</option>
            <option value="사실·표현 수정">사실·표현 수정</option>
            <option value="리라이트 기준">리라이트 기준</option>
            <option value="룰 학습용">룰 학습용</option>
          </select>
        </div>

        <div class="ed-export-box">
          <select id="edit-export-mode" class="hl-select" aria-label="에이전트 작업 지시 모드" style="width:100%;height:34px;font-size:12px;">
            <option value="combo">통합 패킷 — 직접 반영 + 룰·프롬프트 학습</option>
            <option value="apply">직접 반영 전용 (Apply) — 원고 .md 그대로 패치</option>
            <option value="rewrite">리라이트 기준 (Rewrite) — 이 톤으로 해당 절/장 재집필</option>
            <option value="learn">룰·프롬프트 학습 전용 (Learn) — 문체 정본·에이전트 규칙 개선</option>
          </select>
          <div class="ed-export-row">
            <button type="button" id="edit-copy-agent-btn" class="hl-mini-btn ed-btn-accent ed-export-primary">에이전트 지시 복사</button>
            <button type="button" id="edit-download-json-btn" class="hl-mini-btn" title="선택/필터된 편집 로그를 JSON 파일로 저장">JSON</button>
            <a id="edit-open-sheet-btn" class="hl-mini-btn" target="_blank" rel="noopener noreferrer" role="button" tabindex="0" title="Google 편집로그 시트 열기">시트 ↗</a>
          </div>
          <div class="ed-select-strip">
            <span id="edit-selection-summary">대기 항목 전체 대상</span>
            <div class="side-drawer-row">
              <button type="button" id="edit-select-all-btn" class="hl-mini-btn is-ghost" style="padding:2px 7px;font-size:11px;">전체 선택</button>
              <button type="button" id="edit-select-clear-btn" class="hl-mini-btn is-ghost" style="padding:2px 7px;font-size:11px;">선택 해제</button>
            </div>
          </div>
        </div>
      </div>

      <div id="edit-drawer-list" class="side-drawer-list">
        <div class="hl-privacy-note">아직 기록된 직접 편집이 없습니다. 위 <strong>편집 켜기</strong>를 누르고 본문 문단을 클릭해 바로 고쳐 보세요.</div>
      </div>
    </div>
  </aside>

  <div id="hl-toast" class="hl-toast" role="status" aria-live="polite" hidden></div>
  `;

  const FEEDBACK_SCRIPT = String.raw`
      // =====================================================================
      // Drag-to-Highlight Comments (Local + Private Author Sheets Collector)
      // =====================================================================
      const LOCAL_NOTES_KEY = "dogfight_ebook_v1_local_notes";
      const AUTHOR_NAME_KEY = "dogfight_ebook_v1_author_name";
      const REVIEW_KEY_SESSION = "dogfight_ebook_v1_review_key";
      const REVIEW_URL_SESSION = "dogfight_ebook_v1_review_url";
      const REVIEW_SHEET_URL_SESSION = "dogfight_ebook_v1_review_sheet_url";
      const REVIEW_SHEET_URL_LOCAL = "dogfight_ebook_v1_review_sheet_url_manual";
      const REVIEW_PREFS_LOCAL = "dogfight_ebook_v1_review_prefs";

      const hlSelBar = $("#hl-sel-bar");
      const hlSelPreview = $("#hl-sel-preview");
      const hlSelBtn = $("#hl-sel-btn");
      const hlSelClose = $("#hl-sel-close");
      const hlViewer = $("#hl-viewer");
      const hlViewerMeta = $("#hl-viewer-meta");
      const hlViewerStack = $("#hl-viewer-stack");
      const hlCompBackdrop = $("#hl-composer-backdrop");
      const hlCompForm = $("#hl-composer");
      const hlCompLoc = $("#hl-comp-loc");
      const hlCompQuote = $("#hl-comp-quote");
      const hlCompText = $("#hl-comp-text");
      const hlCompName = $("#hl-comp-name");
      const hlCompHp = $("#hl-comp-hp");
      const notesFab = $("#notes-fab");
      const notesFabCount = $("#notes-fab-count");
      const reviewFab = $("#review-fab");
      const reviewFabCount = $("#review-fab-count");
      const notesDrawer = $("#notes-drawer");
      const notesDrawerCount = $("#notes-drawer-count");
      const notesDrawerList = $("#notes-drawer-list");
      const reviewDrawer = $("#review-drawer");
      const reviewCount = $("#review-count");
      const reviewSessionBar = $("#review-session-bar");
      const reviewRefreshBtn = $("#review-refresh-btn");
      const reviewConfigBtn = $("#review-config-btn");
      const reviewAuthPanel = $("#review-auth-panel");
      const reviewEndpointWrap = $("#review-endpoint-wrap");
      const reviewEndpointHost = $("#review-endpoint-host");
      const reviewEndpointInput = $("#review-endpoint-input");
      const reviewKeyInput = $("#review-key-input");
      const reviewLoadBtn = $("#review-load-btn");
      const reviewControls = $("#review-controls");
      const reviewOpenSheetBtn = $("#review-open-sheet-btn");
      const reviewDrawerList = $("#review-drawer-list");
      const hlToast = $("#hl-toast");

      const fbState = {
        localNotes: [],
        reviewNotes: [],
        reviewSheetUrl: "",
        reviewActive: false,
        reviewUnlocked: false,
        pendingSelection: null,
        lockedSelection: null,
        selectedCategory: "내용 의견",
        lastSubmitAt: 0,
        lastTriggerAt: 0,
        viewerScrollY: 0,
        toastTimer: null,
        selTimer: null,
        scrollSelTimer: null,
        barPointerDown: false,
        barGuardTimer: null,
        barReleaseTimer: null,
        touchTap: null,
      };

      function formatKstNow() {
        try {
          const s = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" });
          if (s && s.length >= 16) return s;
        } catch (_) {}
        const d = new Date(Date.now() + 9 * 3600 * 1000);
        const p = (n) => String(n).padStart(2, "0");
        return (
          d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(d.getUTCDate()) + " " +
          p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds())
        );
      }

      function getFeedbackEndpoint() {
        try {
          const override = (sessionStorage.getItem(REVIEW_URL_SESSION) || "").trim();
          if (override) return override;
        } catch (_) {}
        return FEEDBACK_ENDPOINT || "";
      }

      function escHtml(s) {
        return String(s || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function showToast(msg, ms = 2600) {
        if (fbState.toastTimer) clearTimeout(fbState.toastTimer);
        hlToast.textContent = msg;
        hlToast.hidden = false;
        fbState.toastTimer = setTimeout(() => { hlToast.hidden = true; }, ms);
      }

      function loadLocalNotes() {
        try {
          const raw = localStorage.getItem(LOCAL_NOTES_KEY);
          fbState.localNotes = raw ? JSON.parse(raw) : [];
          if (!Array.isArray(fbState.localNotes)) fbState.localNotes = [];
        } catch (_) {
          fbState.localNotes = [];
        }
        try {
          hlCompName.value = localStorage.getItem(AUTHOR_NAME_KEY) || "";
        } catch (_) {}
        updateNotesBadge();
      }

      function saveLocalNotes() {
        try {
          localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(fbState.localNotes));
        } catch (_) {}
        updateNotesBadge();
      }

      function updateNotesBadge() {
        const n = fbState.localNotes.length;
        notesFabCount.textContent = String(n);
        notesDrawerCount.textContent = String(n);
        notesFab.hidden = n === 0;
      }

      function getCleanBlockSegments(blockEl) {
        const segments = [];
        let fullText = "";
        const walker = document.createTreeWalker(blockEl, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            if (!node.nodeValue) return NodeFilter.FILTER_REJECT;
            const p = node.parentElement;
            if (p && p.closest(".fn-trigger")) return NodeFilter.FILTER_REJECT;
            return NodeFilter.FILTER_ACCEPT;
          },
        });
        let cur;
        while ((cur = walker.nextNode())) {
          const start = fullText.length;
          fullText += cur.nodeValue;
          segments.push({ node: cur, start, end: fullText.length });
        }
        return { fullText, segments };
      }

      function offsetFromRangePoint(blockEl, container, offset) {
        const range = document.createRange();
        try {
          range.setStart(blockEl, 0);
          range.setEnd(container, offset);
        } catch (_) {
          return -1;
        }
        const frag = range.cloneContents();
        frag.querySelectorAll(".fn-trigger").forEach((el) => el.remove());
        return (frag.textContent || "").length;
      }

      const FEEDBACK_BLOCK_SELECTOR = ".chapter-prose [data-pid], #view-cover [data-pid]";

      function findBlockFromBoundary(container, offset, preferPrev) {
        if (!container) return null;
        if (container.nodeType === 3) {
          return container.parentElement ? container.parentElement.closest(FEEDBACK_BLOCK_SELECTOR) : null;
        }
        if (container.nodeType === 1) {
          const direct = container.closest(FEEDBACK_BLOCK_SELECTOR);
          if (direct) return direct;
          const kids = container.childNodes;
          if (kids && kids.length) {
            const idx = preferPrev
              ? Math.max(0, Math.min(kids.length - 1, offset - 1))
              : Math.max(0, Math.min(kids.length - 1, offset));
            const child = kids[idx];
            if (child) {
              if (child.nodeType === 1) {
                if (child.matches && child.matches(FEEDBACK_BLOCK_SELECTOR)) return child;
                const nested = child.querySelector && child.querySelector("[data-pid]");
                if (nested && nested.closest(".chapter-prose, #view-cover")) return nested;
              } else if (child.parentElement) {
                const p = child.parentElement.closest(FEEDBACK_BLOCK_SELECTOR);
                if (p) return p;
              }
            }
          }
        }
        return null;
      }

      function findIntersectingBlock(range) {
        const common = range.commonAncestorContainer;
        const root = common && (common.nodeType === 1 ? common : common.parentElement);
        if (!root) return null;
        const scope =
          root.closest(".chapter-prose, #view-cover") ||
          (root.querySelector && (root.querySelector("#view-cover") || root.querySelector(".chapter-prose")));
        if (!scope) return null;
        const blocks = $$(FEEDBACK_BLOCK_SELECTOR, scope);
        for (const b of blocks) {
          try {
            const bRange = document.createRange();
            bRange.selectNodeContents(b);
            if (range.compareBoundaryPoints(Range.START_TO_START, bRange) > 0) {
              bRange.setStart(range.startContainer, range.startOffset);
            }
            if (range.compareBoundaryPoints(Range.END_TO_END, bRange) < 0) {
              bRange.setEnd(range.endContainer, range.endOffset);
            }
            if (!bRange.collapsed && bRange.toString().trim().length > 0) {
              return b;
            }
          } catch (_) {}
        }
        return null;
      }

      function captureSelection() {
        const sel = window.getSelection ? window.getSelection() : null;
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
        const range = sel.getRangeAt(0);
        const startEl = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
        const endEl = range.endContainer.nodeType === 1 ? range.endContainer : range.endContainer.parentElement;
        if (!startEl) return null;
        const blockedSel = ".chapter-footnotes, .hl-sel-bar, .hl-composer, .hl-viewer, .side-drawer, .fn-popover, .editorial-figure, .editorial-diagram, .editorial-compare, .img-lightbox, .fab-stack-left, .patch-backdrop, .ed-editor-card, #edit-inline-popover, #edit-mode-bar";
        if (startEl.closest(blockedSel)) return null;
        if (endEl && endEl.closest(blockedSel)) return null;
        // 각주 번호 버튼 단독 선택만 제외하고, 문장 선택 중 각주가 걸친 경우는 허용
        if (startEl.closest(".fn-trigger") && (!endEl || endEl.closest(".fn-trigger"))) return null;

        const computeBlockBounds = (el) => {
          const { fullText } = getCleanBlockSegments(el);
          const s = el.contains(range.startContainer)
            ? offsetFromRangePoint(el, range.startContainer, range.startOffset)
            : 0;
          const e = el.contains(range.endContainer)
            ? offsetFromRangePoint(el, range.endContainer, range.endOffset)
            : fullText.length;
          return { fullText, startOff: s, endOff: e };
        };

        let blockEl = findBlockFromBoundary(range.startContainer, range.startOffset, false);
        let bounds = blockEl ? computeBlockBounds(blockEl) : null;
        if (!bounds || bounds.startOff < 0 || bounds.endOff <= bounds.startOff || !bounds.fullText.slice(bounds.startOff, bounds.endOff).trim()) {
          blockEl = findIntersectingBlock(range) || findBlockFromBoundary(range.endContainer, range.endOffset, true);
          bounds = blockEl ? computeBlockBounds(blockEl) : null;
        }
        if (!blockEl || !bounds || bounds.startOff < 0 || bounds.endOff <= bounds.startOff) return null;
        const containerEl = blockEl.closest(".chapter-article, #view-cover");
        if (!containerEl) return null;

        let { fullText, startOff, endOff } = bounds;

        let rawQuote = fullText.slice(startOff, endOff);
        const leadTrim = rawQuote.length - rawQuote.trimStart().length;
        const trailTrim = rawQuote.length - rawQuote.trimEnd().length;
        startOff += leadTrim;
        endOff -= trailTrim;
        const quote = fullText.slice(startOff, endOff).replace(/\s+/g, " ").trim();
        if (quote.length < 1 || quote.length > 600) return null;

        const prefix = fullText.slice(Math.max(0, startOff - 24), startOff);
        const suffix = fullText.slice(endOff, Math.min(fullText.length, endOff + 24));
        const slug = containerEl.dataset.slug || (containerEl.id === "view-cover" ? "cover" : "");
        if (!slug) return null;
        const isCover = slug === "cover";
        const ch = isCover ? null : CHAPTERS.find((c) => c.slug === slug);
        const clientRects = Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0);
        let rect = clientRects.length ? clientRects[0] : range.getBoundingClientRect();
        let endRect = clientRects.length ? clientRects[clientRects.length - 1] : rect;
        if (!rect || (rect.width === 0 && rect.height === 0)) {
          rect = blockEl.getBoundingClientRect();
          endRect = rect;
        }

        return {
          chapter_slug: slug,
          chapter_title: isCover ? "표지" : (ch ? ch.fullTitle : slug),
          chapter_badge: isCover ? "표지" : (ch ? ch.badge : slug),
          section_title: blockEl.dataset.sec || "",
          pid: blockEl.dataset.pid || "",
          quote,
          prefix,
          suffix,
          rect,
          endRect,
        };
      }

      function hideSelBar() {
        hlSelBar.hidden = true;
        hlSelBar.classList.remove("is-docked", "is-docked-top");
        document.body.classList.remove("hl-dock-bottom-open");
      }

      function isTouchSelectionEnv() {
        return Boolean(
          (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
          ("ontouchstart" in window && navigator.maxTouchPoints > 0 && !(window.matchMedia && window.matchMedia("(pointer: fine)").matches))
        );
      }

      function positionSelBar(cap) {
        const firstRect = cap.rect;
        const lastRect = cap.endRect || firstRect;
        const isTouch = isTouchSelectionEnv();
        if (isTouch) {
          // iOS Safari / 모바일: OS 복사 메뉴·물방울 핸들과 물리적으로 분리된 고정 도크 바 표시
          hlSelBar.classList.add("is-docked");
          hlSelBar.style.top = "";
          hlSelBar.style.left = "";
          const vpH = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
          const dockTop = lastRect.bottom > vpH - 124 && firstRect.top > 130;
          hlSelBar.classList.toggle("is-docked-top", dockTop);
          document.body.classList.toggle("hl-dock-bottom-open", !dockTop);
          if (hlSelPreview) {
            hlSelPreview.textContent = "“" + cap.quote + "”";
            hlSelPreview.hidden = false;
          }
          if (hlSelClose) hlSelClose.hidden = false;
          hlSelBar.hidden = false;
          return;
        }

        hlSelBar.classList.remove("is-docked", "is-docked-top");
        document.body.classList.remove("hl-dock-bottom-open");
        if (hlSelPreview) hlSelPreview.hidden = true;
        if (hlSelClose) hlSelClose.hidden = true;
        hlSelBar.hidden = false;
        const barW = hlSelBar.offsetWidth || 138;
        const barH = hlSelBar.offsetHeight || 38;
        let top = firstRect.top - barH - 8;
        if (top < 64) top = lastRect.bottom + 8;
        if (top + barH > window.innerHeight - 10) top = Math.max(64, window.innerHeight - barH - 10);
        let left = firstRect.left + firstRect.width / 2 - barW / 2;
        left = Math.max(10, Math.min(window.innerWidth - barW - 10, left));
        hlSelBar.style.top = top + "px";
        hlSelBar.style.left = left + "px";
      }

      function checkSelectionAndShowBar() {
        if (!hlCompBackdrop.hidden || fbState.barPointerDown) return;
        const cap = captureSelection();
        if (!cap) {
          hideSelBar();
          fbState.pendingSelection = null;
          return;
        }
        fbState.pendingSelection = cap;
        fbState.lockedSelection = cap;
        if (!isTouchSelectionEnv()) {
          const topEdge = cap.rect.top;
          const bottomEdge = (cap.endRect || cap.rect).bottom;
          if (bottomEdge < 56 || topEdge > window.innerHeight - 8) {
            hideSelBar();
            return;
          }
        }
        positionSelBar(cap);
      }

      function unwrapHighlights(rootEl, cls) {
        const marks = $$("mark." + cls, rootEl);
        marks.forEach((mark) => {
          const parent = mark.parentNode;
          if (!parent) return;
          while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
          parent.removeChild(mark);
          parent.normalize();
        });
      }

      function findQuoteMatch(fullText, quote, prefix, suffix) {
        if (!quote) return -1;
        const idxs = [];
        let pos = fullText.indexOf(quote);
        while (pos !== -1) {
          idxs.push(pos);
          pos = fullText.indexOf(quote, pos + 1);
        }
        if (idxs.length === 0) return -1;
        if (idxs.length === 1) return idxs[0];
        let bestIdx = idxs[0];
        let bestScore = -1;
        for (const idx of idxs) {
          let score = 0;
          if (prefix && fullText.slice(Math.max(0, idx - prefix.length), idx) === prefix) score += 2;
          if (suffix && fullText.slice(idx + quote.length, idx + quote.length + suffix.length) === suffix) score += 2;
          if (score > bestScore) {
            bestScore = score;
            bestIdx = idx;
          }
        }
        return bestIdx;
      }

      function applyHighlightToBlock(blockEl, item, cls, source) {
        const { fullText, segments } = getCleanBlockSegments(blockEl);
        const matchStart = findQuoteMatch(fullText, item.quote, item.prefix || "", item.suffix || "");
        if (matchStart === -1) return false;
        const matchEnd = matchStart + item.quote.length;

        const targets = segments.filter((s) => s.end > matchStart && s.start < matchEnd);
        for (let i = targets.length - 1; i >= 0; i--) {
          const seg = targets[i];
          const localStart = Math.max(0, matchStart - seg.start);
          const localEnd = Math.min(seg.node.nodeValue.length, matchEnd - seg.start);
          if (localEnd <= localStart) continue;
          let targetNode = seg.node;
          if (localStart > 0) targetNode = targetNode.splitText(localStart);
          if (localEnd - localStart < targetNode.nodeValue.length) {
            targetNode.splitText(localEnd - localStart);
          }
          const mark = document.createElement("mark");
          mark.className = cls;
          mark.dataset.hlId = item.id;
          mark.dataset.hlSource = source;
          mark.setAttribute("tabindex", "0");
          mark.setAttribute("title", (item.category ? "[" + item.category + "] " : "") + (item.comment || ""));
          targetNode.parentNode.insertBefore(mark, targetNode);
          mark.appendChild(targetNode);
        }
        return true;
      }

      function renderHighlightsForArticle(containerEl) {
        if (!containerEl) return;
        const slug = containerEl.dataset.slug || (containerEl.id === "view-cover" ? "cover" : "");
        if (!slug) return;
        unwrapHighlights(containerEl, "hl-mark");
        unwrapHighlights(containerEl, "hl-review-mark");

        const renderList = (list, cls, source) => {
          list
            .filter((n) => n.chapter_slug === slug)
            .forEach((item) => {
              let block = item.pid ? containerEl.querySelector('[data-pid="' + item.pid + '"]') : null;
              if (block && applyHighlightToBlock(block, item, cls, source)) return;
              const allBlocks = containerEl.id === "view-cover"
                ? $$("[data-pid]", containerEl)
                : $$(".chapter-prose [data-pid]", containerEl);
              for (const b of allBlocks) {
                if (applyHighlightToBlock(b, item, cls, source)) break;
              }
            });
        };

        if (fbState.reviewActive && fbState.reviewNotes.length) {
          renderList(getFilteredReviewNotes(), "hl-review-mark", "review");
        }
        renderList(fbState.localNotes, "hl-mark", "local");
      }

      function renderVisibleHighlights() {
        if (state.view === "cover") {
          if (viewCover) renderHighlightsForArticle(viewCover);
        } else if (state.view === "full") {
          $$(".chapter-article").forEach(renderHighlightsForArticle);
        } else if (state.view === "reader") {
          const art = document.getElementById("ch-" + state.slug);
          if (art) renderHighlightsForArticle(art);
        }
      }

      function closeHlViewer() {
        hlViewer.hidden = true;
      }

      function openHlViewer(markEl) {
        closePopover();
        const entries = [];
        const seen = new Set();
        let cur = markEl;
        while (cur) {
          const id = cur.dataset.hlId;
          const source = cur.dataset.hlSource;
          const key = source + ":" + id;
          if (id && !seen.has(key)) {
            seen.add(key);
            const item = source === "review"
              ? fbState.reviewNotes.find((n) => n.id === id)
              : fbState.localNotes.find((n) => n.id === id);
            if (item) entries.push({ source, item });
          }
          cur = cur.parentElement ? cur.parentElement.closest("mark.hl-mark, mark.hl-review-mark") : null;
        }
        if (!entries.length) return;

        const hasReview = entries.some((e) => e.source === "review");
        hlViewer.classList.toggle("is-review", hasReview && entries.every((e) => e.source === "review"));

        if (entries.length === 1) {
          const { source, item } = entries[0];
          const syncText = source === "review"
            ? (item.status || "미확인")
            : item.syncStatus === "synced"
              ? "저자 전달됨 ✓"
              : item.syncStatus === "sending"
                ? "전송 중…"
                : item.syncStatus === "failed"
                  ? "전송 실패"
                  : "이 브라우저에 저장됨";
          const syncCls = item.syncStatus === "synced" ? " is-synced" : item.syncStatus === "failed" ? " is-failed" : "";
          hlViewerMeta.innerHTML =
            '<span class="hl-cat-badge">' + escHtml(item.category || "내용 의견") + "</span>" +
            "<span>" + escHtml(item.author_name || "익명") + "</span>" +
            "<span>·</span>" +
            "<span>" + escHtml((item.created_at || "").slice(0, 16)) + "</span>" +
            '<span class="hl-sync-badge' + syncCls + '">' + escHtml(syncText) + "</span>";
        } else {
          hlViewerMeta.innerHTML =
            '<span class="hl-cat-badge">겹친 코멘트 ' + entries.length + "건</span>" +
            "<span>같은 구절에 남긴 메모를 모아 봅니다</span>";
        }

        const statuses = ["미확인", "반영", "보류", "제외"];
        hlViewerStack.innerHTML = entries
          .map(({ source, item }) => {
            const syncText = source === "review"
              ? (item.status || "미확인")
              : item.syncStatus === "synced"
                ? "저자 전달됨 ✓"
                : item.syncStatus === "sending"
                  ? "전송 중…"
                  : item.syncStatus === "failed"
                    ? "전송 실패"
                    : "이 브라우저에 저장됨";
            const syncCls = item.syncStatus === "synced" ? " is-synced" : item.syncStatus === "failed" ? " is-failed" : "";
            const entryHead = entries.length > 1
              ? '<div class="hl-viewer-meta">' +
                '<span class="hl-cat-badge">' + escHtml(item.category || "내용 의견") + "</span>" +
                "<span>" + escHtml(item.author_name || "익명") + "</span>" +
                "<span>·</span>" +
                "<span>" + escHtml((item.created_at || "").slice(0, 16)) + "</span>" +
                '<span class="hl-sync-badge' + syncCls + '">' + escHtml(syncText) + "</span>" +
                "</div>"
              : "";
            const actionsHtml = source === "review"
              ? '<select class="hl-select" data-review-status-id="' + escHtml(item.id) + '" style="width:auto;padding:5px 8px;font-size:12px;">' +
                statuses.map((st) => '<option value="' + st + '"' + ((item.status || "미확인") === st ? " selected" : "") + ">" + st + "</option>").join("") +
                "</select>" +
                '<button type="button" class="hl-mini-btn" data-copy-single-review="' + escHtml(item.id) + '">이 항목 복사</button>'
              : '<div class="side-drawer-row">' +
                (Boolean(getFeedbackEndpoint()) && item.syncStatus !== "synced"
                  ? '<button type="button" class="hl-mini-btn" data-retry-local="' + escHtml(item.id) + '">재전송</button>'
                  : "") +
                "</div>" +
                '<button type="button" class="hl-mini-btn is-danger" data-delete-local="' + escHtml(item.id) + '">삭제</button>';

            return (
              '<div class="hl-viewer-entry">' +
              entryHead +
              '<p class="hl-viewer-quote">“' + escHtml(item.quote) + "”</p>" +
              '<p class="hl-viewer-body">' + escHtml(item.comment) + "</p>" +
              '<div class="hl-viewer-actions">' + actionsHtml + "</div>" +
              "</div>"
            );
          })
          .join("");

        hlViewer.hidden = false;
        fbState.viewerScrollY = window.scrollY;
        const rect = markEl.getBoundingClientRect();
        const popRect = hlViewer.getBoundingClientRect();
        const vpH = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
        let top = rect.bottom + 10;
        if (top + popRect.height > vpH - 16) {
          top = Math.max(68, rect.top - popRect.height - 10);
        }
        top = Math.max(68, Math.min(vpH - popRect.height - 12, top));
        let left = rect.left + rect.width / 2 - popRect.width / 2;
        left = Math.max(14, Math.min(window.innerWidth - popRect.width - 14, left));
        hlViewer.style.top = top + "px";
        hlViewer.style.left = left + "px";
      }

      function syncComposerViewport() {
        if (hlCompBackdrop.hidden || !window.visualViewport) return;
        const vv = window.visualViewport;
        hlCompBackdrop.style.height = vv.height + "px";
        hlCompBackdrop.style.top = vv.offsetTop + "px";
        hlCompBackdrop.style.bottom = "auto";
      }

      function resetComposerViewport() {
        hlCompBackdrop.style.height = "";
        hlCompBackdrop.style.top = "";
        hlCompBackdrop.style.bottom = "";
      }

      function openComposer(overrideCap) {
        const cap = overrideCap || fbState.pendingSelection || fbState.lockedSelection;
        if (!cap) return;
        fbState.pendingSelection = cap;
        fbState.lockedSelection = cap;
        hideSelBar();
        closePopover();
        closeHlViewer();
        hlCompLoc.textContent = cap.chapter_badge + (cap.section_title ? " · " + cap.section_title : "");
        hlCompQuote.textContent = "“" + cap.quote + "”";
        hlCompText.value = "";
        hlCompHp.value = "";
        hlCompBackdrop.hidden = false;
        syncComposerViewport();
        if (isTouchSelectionEnv()) {
          try { window.getSelection().removeAllRanges(); } catch (_) {}
        }
        try {
          hlCompText.focus({ preventScroll: true });
        } catch (_) {
          try { hlCompText.focus(); } catch (_) {}
        }
      }

      function closeComposer() {
        hlCompBackdrop.hidden = true;
        fbState.pendingSelection = null;
        fbState.lockedSelection = null;
        resetComposerViewport();
      }

      async function sendNoteToServer(note, opts = {}) {
        const endpoint = getFeedbackEndpoint();
        if (!endpoint) {
          note.syncStatus = "local";
          saveLocalNotes();
          renderNotesDrawer();
          return false;
        }
        note.syncStatus = "sending";
        saveLocalNotes();
        renderNotesDrawer();
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              action: "create",
              id: note.id,
              chapter_slug: note.chapter_slug,
              chapter_title: note.chapter_title,
              section_title: note.section_title,
              pid: note.pid,
              quote: note.quote,
              prefix: note.prefix,
              suffix: note.suffix,
              category: note.category,
              comment: note.comment,
              author_name: note.author_name,
              page_url: note.page_url,
              website: typeof opts.honeypotValue === "string" ? opts.honeypotValue : "",
            }),
          });
          const data = await res.json().catch(() => null);
          if (res.ok && data && data.ok === true && !data.ignored) {
            note.syncStatus = "synced";
            saveLocalNotes();
            renderNotesDrawer();
            showToast("저자에게 비공개로 전달되었습니다 ✓");
            return true;
          }
          throw new Error((data && (data.error || (data.ignored ? "ignored" : ""))) || ("http_" + res.status));
        } catch (err) {
          try { console.warn("[E-Book Feedback] submit failed:", err && err.message ? err.message : err); } catch (_) {}
          note.syncStatus = "failed";
          saveLocalNotes();
          renderNotesDrawer();
          showToast("내 브라우저에 저장됨 (전송 실패 · 내 메모에서 재전송 가능)", 3400);
          return false;
        }
      }

      function formatNotesAsMarkdown(items) {
        return items
          .map((it, idx) => {
            const locFile = it.chapter_slug === "cover"
              ? "표지 (build-ebook.mjs #view-cover)"
              : it.chapter_slug + ".md";
            const lines = [
              "### " + (idx + 1) + ". [" + (it.category || "내용 의견") + "] " + (it.chapter_title || it.chapter_slug) + (it.section_title ? " — " + it.section_title : ""),
              "- **위치**: " + locFile + " (" + (it.pid || "-") + ") · **작성자**: " + (it.author_name || "익명") + " · **상태**: " + (it.status || it.syncStatus || "미확인"),
              "> " + it.quote,
              "- **코멘트**: " + it.comment,
            ];
            return lines.join("\n");
          })
          .join("\n\n");
      }

      async function copyText(str, okMsg) {
        try {
          await navigator.clipboard.writeText(str);
          showToast(okMsg);
        } catch (_) {
          const ta = document.createElement("textarea");
          ta.value = str;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          showToast(okMsg);
        }
      }

      function jumpToNote(item) {
        const isCover = item.chapter_slug === "cover";
        if (isCover) {
          openView("cover");
        } else if (state.view !== "full") {
          openChapter(item.chapter_slug);
        }
        setTimeout(() => {
          const container = isCover ? viewCover : document.getElementById("ch-" + item.chapter_slug);
          if (!container) return;
          const mark = container.querySelector('mark[data-hl-id="' + item.id + '"]');
          const target = mark || (item.pid ? container.querySelector('[data-pid="' + item.pid + '"]') : null);
          if (target) {
            if (!isCover && typeof jumpToBookElement === "function" && typeof isBookReaderActive === "function" && isBookReaderActive()) {
              jumpToBookElement(target, false);
            } else {
              target.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            target.classList.remove("hl-flash");
            void target.offsetWidth;
            target.classList.add("hl-flash");
          }
        }, 60);
      }

      function renderNotesDrawer() {
        updateNotesBadge();
        if (!fbState.localNotes.length) {
          notesDrawerList.innerHTML = '<div class="hl-privacy-note">아직 남긴 메모가 없습니다. 표지나 본문 문장을 드래그(모바일은 길게 눌러 선택)해 코멘트를 남겨 보세요.</div>';
          return;
        }
        notesDrawerList.innerHTML = fbState.localNotes
          .slice()
          .reverse()
          .map((n) => {
            const st = n.syncStatus === "synced" ? "전달됨 ✓" : n.syncStatus === "failed" ? "전송 실패" : n.syncStatus === "sending" ? "전송 중…" : "로컬 저장";
            const stCls = n.syncStatus === "synced" ? " is-synced" : n.syncStatus === "failed" ? " is-failed" : "";
            const canRetry = Boolean(getFeedbackEndpoint()) && n.syncStatus !== "synced";
            return (
              '<article class="note-card">' +
              '<div class="note-card-head"><span>' + escHtml(n.chapter_badge || n.chapter_slug) + (n.section_title ? " · " + escHtml(n.section_title) : "") + '</span><span class="hl-sync-badge' + stCls + '">' + st + "</span></div>" +
              '<p class="note-card-quote" data-jump-local="' + escHtml(n.id) + '">“' + escHtml(n.quote) + "”</p>" +
              '<p class="note-card-text">' + escHtml(n.comment) + "</p>" +
              '<div class="note-card-foot"><span class="hl-cat-badge">' + escHtml(n.category || "내용 의견") + '</span><div class="side-drawer-row">' +
              (canRetry ? '<button type="button" class="hl-mini-btn" data-retry-local="' + escHtml(n.id) + '">재전송</button>' : "") +
              '<button type="button" class="hl-mini-btn is-danger" data-delete-local="' + escHtml(n.id) + '">삭제</button></div></div>' +
              "</article>"
            );
          })
          .join("");
      }

      // Author Review Mode
      const REVIEW_STATUS_ORDER = { "미확인": 0, "반영": 1, "보류": 2, "제외": 3 };
      const REVIEW_CHAPTER_ORDER = new Map([["cover", -1], ...CHAPTERS.map((c, idx) => [c.slug, idx])]);

      function parseReviewTime(raw) {
        const s = String(raw || "").trim();
        if (!s) return 0;
        const normalized = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}/.test(s) ? s.replace(" ", "T") : s;
        const ts = Date.parse(normalized);
        return Number.isNaN(ts) ? 0 : ts;
      }

      function parseReviewPidNum(pid) {
        const m = String(pid || "").match(/-p(\d+)$/i);
        return m ? parseInt(m[1], 10) : 999999;
      }

      function getFilteredReviewNotes() {
        const sortBy = ($("#review-sort") && $("#review-sort").value) || "date-desc";
        const status = ($("#review-filter-status") && $("#review-filter-status").value) || "all";
        const cat = ($("#review-filter-cat") && $("#review-filter-cat").value) || "all";
        const filtered = fbState.reviewNotes.filter((n) => {
          if (status !== "all" && (n.status || "미확인") !== status) return false;
          if (cat !== "all" && (n.category || "내용 의견") !== cat) return false;
          return true;
        });

        const compareTimeDesc = (a, b) => {
          const diff = parseReviewTime(b.created_at) - parseReviewTime(a.created_at);
          if (diff !== 0) return diff;
          return String(b.id || "").localeCompare(String(a.id || ""));
        };

        return filtered.slice().sort((a, b) => {
          if (sortBy === "date-asc") {
            const diff = parseReviewTime(a.created_at) - parseReviewTime(b.created_at);
            if (diff !== 0) return diff;
            return String(a.id || "").localeCompare(String(b.id || ""));
          }
          if (sortBy === "author-asc") {
            const nameA = String(a.author_name || "").trim();
            const nameB = String(b.author_name || "").trim();
            const anonA = !nameA || nameA === "익명";
            const anonB = !nameB || nameB === "익명";
            if (anonA !== anonB) return anonA ? 1 : -1;
            const nameDiff = (anonA ? "익명" : nameA).localeCompare(anonB ? "익명" : nameB, "ko", {
              sensitivity: "base",
              numeric: true,
            });
            if (nameDiff !== 0) return nameDiff;
            return compareTimeDesc(a, b);
          }
          if (sortBy === "chapter-asc") {
            const chA = REVIEW_CHAPTER_ORDER.has(a.chapter_slug) ? REVIEW_CHAPTER_ORDER.get(a.chapter_slug) : 999;
            const chB = REVIEW_CHAPTER_ORDER.has(b.chapter_slug) ? REVIEW_CHAPTER_ORDER.get(b.chapter_slug) : 999;
            if (chA !== chB) return chA - chB;
            const pidDiff = parseReviewPidNum(a.pid) - parseReviewPidNum(b.pid);
            if (pidDiff !== 0) return pidDiff;
            return compareTimeDesc(a, b);
          }
          if (sortBy === "status-asc") {
            const stA = Object.prototype.hasOwnProperty.call(REVIEW_STATUS_ORDER, a.status || "미확인")
              ? REVIEW_STATUS_ORDER[a.status || "미확인"]
              : 99;
            const stB = Object.prototype.hasOwnProperty.call(REVIEW_STATUS_ORDER, b.status || "미확인")
              ? REVIEW_STATUS_ORDER[b.status || "미확인"]
              : 99;
            if (stA !== stB) return stA - stB;
            return compareTimeDesc(a, b);
          }
          return compareTimeDesc(a, b);
        });
      }

      function updateReviewFab() {
        const hasEdits = typeof editState !== "undefined" && editState.edits.length > 0;
        const canShow = (fbState.reviewUnlocked || hasEdits) && reviewDrawer.hidden;
        reviewFab.hidden = !canShow;
        const fbCount = fbState.reviewActive ? getFilteredReviewNotes().length : 0;
        const pendingEdits = typeof editState !== "undefined"
          ? editState.edits.filter((x) => (x.status || "대기") === "대기").length
          : 0;
        const totalBadge = fbCount + pendingEdits;
        if (totalBadge > 0) {
          reviewFabCount.textContent = String(totalBadge);
          reviewFabCount.hidden = false;
        } else {
          reviewFabCount.hidden = true;
        }
      }

      function renderReviewDrawer() {
        const filtered = getFilteredReviewNotes();
        reviewCount.textContent = String(filtered.length);
        updateReviewFab();
        if (!fbState.reviewActive) return;
        if (!filtered.length) {
          reviewDrawerList.innerHTML = '<div class="hl-privacy-note">조건에 맞는 피드백이 없습니다.</div>';
          return;
        }
        const statuses = ["미확인", "반영", "보류", "제외"];
        reviewDrawerList.innerHTML = filtered
          .map((n) => {
            return (
              '<article class="note-card">' +
              '<div class="note-card-head"><span>' + escHtml(n.chapter_title || n.chapter_slug) + '</span><span>' + escHtml((n.created_at || "").slice(5, 16)) + "</span></div>" +
              '<p class="note-card-quote is-review" data-jump-review="' + escHtml(n.id) + '">“' + escHtml(n.quote) + "”</p>" +
              '<p class="note-card-text">' + escHtml(n.comment) + "</p>" +
              '<div class="note-card-foot"><div class="side-drawer-row"><span class="hl-cat-badge">' + escHtml(n.category || "내용 의견") + '</span><span style="font-size:12px;color:var(--ink-muted);">' + escHtml(n.author_name || "익명") + '</span></div>' +
              '<select class="hl-select" data-review-status-id="' + escHtml(n.id) + '" style="width:auto;padding:4px 8px;font-size:12px;">' +
              statuses.map((st) => '<option value="' + st + '"' + ((n.status || "미확인") === st ? " selected" : "") + ">" + st + "</option>").join("") +
              "</select></div>" +
              "</article>"
            );
          })
          .join("");
      }

      function sanitizeSheetUrl(raw) {
        const s = String(raw || "").trim();
        if (!s) return "";
        try {
          const u = new URL(s);
          if (u.protocol === "https:" && u.hostname === "docs.google.com" && u.pathname.startsWith("/spreadsheets/")) {
            return u.toString();
          }
        } catch (_) {}
        return "";
      }

      function getReviewSheetUrl() {
        const fromState = sanitizeSheetUrl(fbState.reviewSheetUrl);
        if (fromState) return fromState;
        try {
          const fromSession = sanitizeSheetUrl(sessionStorage.getItem(REVIEW_SHEET_URL_SESSION));
          if (fromSession) return fromSession;
        } catch (_) {}
        try {
          const fromLocal = sanitizeSheetUrl(localStorage.getItem(REVIEW_SHEET_URL_LOCAL));
          if (fromLocal) return fromLocal;
        } catch (_) {}
        return "";
      }

      function syncReviewSheetButton() {
        const url = getReviewSheetUrl();
        if (url) {
          reviewOpenSheetBtn.href = url;
          reviewOpenSheetBtn.removeAttribute("role");
          reviewOpenSheetBtn.removeAttribute("tabindex");
          reviewOpenSheetBtn.title = "Google 피드백 시트 열기 (새 탭)";
        } else {
          reviewOpenSheetBtn.removeAttribute("href");
          reviewOpenSheetBtn.setAttribute("role", "button");
          reviewOpenSheetBtn.setAttribute("tabindex", "0");
          reviewOpenSheetBtn.title = "Google 피드백 시트 열기 (Apps Script 재배포 시 자동 연결, 또는 클릭해 시트 주소 등록)";
        }
      }

      function syncReviewEndpointSummary() {
        const raw = (reviewEndpointInput.value || "").trim();
        if (!raw) {
          reviewEndpointHost.textContent = "미설정";
          return;
        }
        try {
          const u = new URL(raw);
          reviewEndpointHost.textContent = u.hostname;
        } catch (_) {
          reviewEndpointHost.textContent = "주소 확인 필요";
        }
      }

      function syncReviewChrome(opts = {}) {
        const active = fbState.reviewActive;
        const onEditsTab = typeof editState !== "undefined" && editState.activeTab === "edits";
        reviewSessionBar.hidden = !active;
        reviewControls.hidden = !active;
        const showAuth = (!active && !onEditsTab) || Boolean(opts.showConfig);
        reviewAuthPanel.hidden = !showAuth;
        reviewAuthPanel.classList.toggle("is-inline-config", (active || onEditsTab) && showAuth);
        reviewConfigBtn.setAttribute("aria-expanded", active && showAuth ? "true" : "false");
        if (!reviewEndpointInput.value.trim()) {
          reviewEndpointWrap.open = true;
        }
        syncReviewEndpointSummary();
        syncReviewSheetButton();
        if (typeof syncEditSheetButton === "function") syncEditSheetButton();
      }

      function openReviewDrawer(targetTab) {
        fbState.reviewUnlocked = true;
        notesDrawer.hidden = true;
        reviewDrawer.hidden = false;
        reviewEndpointInput.value = getFeedbackEndpoint();
        try {
          reviewKeyInput.value = sessionStorage.getItem(REVIEW_KEY_SESSION) || "";
        } catch (_) {}
        reviewEndpointWrap.open = !reviewEndpointInput.value.trim();
        if (targetTab && typeof switchAuthorTab === "function") {
          switchAuthorTab(targetTab);
        } else {
          syncReviewChrome({ showConfig: false });
        }
        updateReviewFab();
      }

      function closeReviewDrawer() {
        reviewDrawer.hidden = true;
        updateReviewFab();
      }

      async function loadAuthorReviewNotes(opts) {
        const silent = Boolean(opts && opts.silent === true);
        const url = reviewEndpointInput.value.trim();
        const key = reviewKeyInput.value.trim();
        if (!url || !key) {
          if (!url) reviewEndpointWrap.open = true;
          syncReviewChrome({ showConfig: true });
          showToast("웹 앱 URL과 저자 비밀키를 모두 입력해 주세요.");
          return;
        }
        try {
          sessionStorage.setItem(REVIEW_URL_SESSION, url);
          sessionStorage.setItem(REVIEW_KEY_SESSION, key);
        } catch (_) {}
        reviewLoadBtn.disabled = true;
        reviewRefreshBtn.disabled = true;
        reviewRefreshBtn.textContent = "갱신 중…";
        reviewDrawerList.innerHTML = '<div class="hl-privacy-note">피드백을 불러오는 중…</div>';
        try {
          const sep = url.includes("?") ? "&" : "?";
          const res = await fetch(url + sep + "key=" + encodeURIComponent(key));
          const data = await res.json().catch(() => null);
          if (!res.ok || !data || data.ok !== true) {
            syncReviewChrome({ showConfig: true });
            reviewDrawerList.innerHTML = '<div class="hl-privacy-note" style="color:#B91C1C;">인증 실패: 비밀키가 일치하지 않거나 Apps Script REVIEW_KEY가 설정되지 않았습니다.</div>';
            return;
          }
          fbState.reviewNotes = Array.isArray(data.items) ? data.items : [];
          const remoteSheetUrl = sanitizeSheetUrl(data.sheet_url);
          fbState.reviewSheetUrl = remoteSheetUrl;
          try {
            if (remoteSheetUrl) sessionStorage.setItem(REVIEW_SHEET_URL_SESSION, remoteSheetUrl);
            else sessionStorage.removeItem(REVIEW_SHEET_URL_SESSION);
          } catch (_) {}
          fbState.reviewActive = true;
          if (typeof handleRemoteEditsPayload === "function") {
            handleRemoteEditsPayload(data);
          }
          reviewEndpointWrap.open = false;
          syncReviewChrome({ showConfig: false });
          renderReviewDrawer();
          if (typeof renderEditDrawer === "function") renderEditDrawer();
          if (typeof renderVisibleEdits === "function") renderVisibleEdits();
          renderVisibleHighlights();
          if (!silent) {
            const edMsg = data.supports_edits === true
              ? " · 편집로그 " + (Array.isArray(data.edits) ? data.edits.length : 0) + "건"
              : "";
            showToast("피드백 " + fbState.reviewNotes.length + "건" + edMsg + "을 불러왔습니다 ✓");
          }
        } catch (_) {
          syncReviewChrome({ showConfig: true });
          reviewDrawerList.innerHTML = '<div class="hl-privacy-note" style="color:#B91C1C;">불러오기 실패: 웹 앱 URL과 배포 권한(모든 사용자)을 확인해 주세요.</div>';
        } finally {
          reviewLoadBtn.disabled = false;
          reviewRefreshBtn.disabled = false;
          reviewRefreshBtn.textContent = "↻ 새로고침";
        }
      }

      async function updateRemoteReviewStatus(id, nextStatus) {
        const url = getFeedbackEndpoint();
        let key = "";
        try { key = sessionStorage.getItem(REVIEW_KEY_SESSION) || ""; } catch (_) {}
        if (!url || !key) return;
        const target = fbState.reviewNotes.find((n) => n.id === id);
        if (target) target.status = nextStatus;
        renderReviewDrawer();
        renderVisibleHighlights();
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "updateStatus", key, id, status: nextStatus }),
          });
          const data = await res.json().catch(() => null);
          if (res.ok && data && data.ok === true) showToast("상태가 '" + nextStatus + "'(으)로 저장되었습니다.");
          else showToast("상태 저장 실패 (권한 확인 필요)");
        } catch (_) {
          showToast("네트워크 오류로 상태를 저장하지 못했습니다.");
        }
      }

      // Event bindings for Highlight / Feedback / Author Review
      function lockSelectionSnapshot() {
        const fresh = captureSelection();
        const cap = fresh || fbState.pendingSelection || fbState.lockedSelection;
        if (cap) {
          fbState.pendingSelection = cap;
          fbState.lockedSelection = cap;
        }
        return cap;
      }

      function setBarGuard(active) {
        if (fbState.barGuardTimer) {
          clearTimeout(fbState.barGuardTimer);
          fbState.barGuardTimer = null;
        }
        if (fbState.barReleaseTimer) {
          clearTimeout(fbState.barReleaseTimer);
          fbState.barReleaseTimer = null;
        }
        fbState.barPointerDown = active;
        if (active) {
          fbState.barGuardTimer = setTimeout(() => {
            fbState.barPointerDown = false;
            fbState.barGuardTimer = null;
          }, 600);
        }
      }

      function releaseBarGuardDelayed(ms) {
        if (!fbState.barPointerDown) return;
        if (fbState.barReleaseTimer) clearTimeout(fbState.barReleaseTimer);
        fbState.barReleaseTimer = setTimeout(() => {
          fbState.barReleaseTimer = null;
          setBarGuard(false);
        }, ms);
      }

      function triggerOpenComposerFromBar() {
        const now = Date.now();
        if (now - fbState.lastTriggerAt < 350) return;
        const cap = lockSelectionSnapshot();
        if (!cap) return;
        fbState.lastTriggerAt = now;
        setBarGuard(false);
        openComposer(cap);
      }

      hlSelBtn.addEventListener("touchstart", (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        const t = e.touches[0];
        const cap = lockSelectionSnapshot();
        if (!cap) return;
        setBarGuard(true);
        fbState.touchTap = { x: t.clientX, y: t.clientY, cap };
        // iOS Safari가 텍스트 선택 해제/네이티브 메뉴 닫기로 탭을 가로채지 못하도록 선점
        e.preventDefault();
        e.stopPropagation();
      }, { passive: false });

      hlSelBtn.addEventListener("touchend", (e) => {
        const tap = fbState.touchTap;
        fbState.touchTap = null;
        if (!tap) return;
        e.preventDefault();
        e.stopPropagation();
        const t = e.changedTouches && e.changedTouches[0];
        const moved = t ? Math.hypot(t.clientX - tap.x, t.clientY - tap.y) : 0;
        if (moved < 28) {
          fbState.pendingSelection = tap.cap;
          fbState.lockedSelection = tap.cap;
          triggerOpenComposerFromBar();
        } else {
          setBarGuard(false);
        }
      }, { passive: false });

      hlSelBtn.addEventListener("touchcancel", () => {
        const tap = fbState.touchTap;
        fbState.touchTap = null;
        if (tap && tap.cap) {
          fbState.pendingSelection = tap.cap;
          fbState.lockedSelection = tap.cap;
          triggerOpenComposerFromBar();
        } else {
          setBarGuard(false);
        }
      });

      hlSelBtn.addEventListener("pointerdown", (e) => {
        lockSelectionSnapshot();
        setBarGuard(true);
        if (e.pointerType === "mouse") e.preventDefault();
      });
      hlSelBtn.addEventListener("mousedown", (e) => {
        lockSelectionSnapshot();
        setBarGuard(true);
        e.preventDefault();
      });
      window.addEventListener("pointerup", () => {
        releaseBarGuardDelayed(260);
      }, { passive: true });
      window.addEventListener("pointercancel", () => {
        // iOS Safari에서 선택 전환 중 pointercancel이 와도 즉시 잠금을 풀지 않고 260ms 유지
        releaseBarGuardDelayed(260);
      }, { passive: true });
      hlSelBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        triggerOpenComposerFromBar();
      });

      if (hlSelClose) {
        const dismissSelBar = (e) => {
          e.preventDefault();
          e.stopPropagation();
          setBarGuard(false);
          fbState.touchTap = null;
          fbState.pendingSelection = null;
          fbState.lockedSelection = null;
          hideSelBar();
          try { window.getSelection().removeAllRanges(); } catch (_) {}
        };
        hlSelClose.addEventListener("touchstart", dismissSelBar, { passive: false });
        hlSelClose.addEventListener("click", dismissSelBar);
      }

      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", syncComposerViewport);
        window.visualViewport.addEventListener("scroll", syncComposerViewport);
      }

      document.addEventListener("mouseup", (e) => {
        if (e.target && e.target.closest && e.target.closest(".hl-sel-bar, .hl-composer, .hl-viewer, .side-drawer, .fab-stack-left, .patch-backdrop, .ed-editor-card, #edit-inline-popover, #edit-mode-bar")) return;
        setTimeout(checkSelectionAndShowBar, 10);
      });
      document.addEventListener("touchend", (e) => {
        if (e.target && e.target.closest && e.target.closest(".hl-sel-bar, .hl-composer, .hl-viewer, .side-drawer, .fab-stack-left, .patch-backdrop, .ed-editor-card, #edit-inline-popover, #edit-mode-bar")) return;
        if (!hlCompBackdrop.hidden || fbState.barPointerDown) return;
        if (fbState.selTimer) clearTimeout(fbState.selTimer);
        fbState.selTimer = setTimeout(checkSelectionAndShowBar, 160);
      }, { passive: true });
      document.addEventListener("selectionchange", () => {
        if (!hlCompBackdrop.hidden || fbState.barPointerDown) return;
        if (fbState.selTimer) clearTimeout(fbState.selTimer);
        fbState.selTimer = setTimeout(checkSelectionAndShowBar, 180);
      });

      $$("[data-hl-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          fbState.selectedCategory = btn.dataset.hlCat;
          $$("[data-hl-cat]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
        });
      });

      $("#hl-comp-close").addEventListener("click", closeComposer);
      $("#hl-comp-cancel").addEventListener("click", closeComposer);
      hlCompBackdrop.addEventListener("click", (e) => {
        if (Date.now() - fbState.lastTriggerAt < 400) return;
        if (e.target === hlCompBackdrop) closeComposer();
      });
      hlCompText.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          if (typeof hlCompForm.requestSubmit === "function") {
            hlCompForm.requestSubmit();
          } else {
            hlCompForm.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
          }
        }
      });

      hlCompForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const cap = fbState.pendingSelection || fbState.lockedSelection;
        const comment = hlCompText.value.trim();
        if (!cap || !comment) return;
        const now = Date.now();
        if (now - fbState.lastSubmitAt < 2500) {
          showToast("잠시 후 다시 남겨 주세요.");
          return;
        }
        fbState.lastSubmitAt = now;

        const authorName = hlCompName.value.trim() || "익명";
        try {
          if (hlCompName.value.trim()) localStorage.setItem(AUTHOR_NAME_KEY, hlCompName.value.trim());
        } catch (_) {}

        const note = {
          id: "hl_" + now.toString(36) + "_" + Math.random().toString(36).slice(2, 7),
          created_at: formatKstNow(),
          chapter_slug: cap.chapter_slug,
          chapter_title: cap.chapter_title,
          chapter_badge: cap.chapter_badge,
          section_title: cap.section_title,
          pid: cap.pid,
          quote: cap.quote,
          prefix: cap.prefix,
          suffix: cap.suffix,
          category: fbState.selectedCategory,
          comment,
          author_name: authorName,
          page_url: location.href,
          syncStatus: getFeedbackEndpoint() ? "sending" : "local",
        };

        fbState.localNotes.push(note);
        saveLocalNotes();
        closeComposer();
        try { window.getSelection().removeAllRanges(); } catch (_) {}
        renderVisibleHighlights();
        renderNotesDrawer();

        if (getFeedbackEndpoint()) {
          await sendNoteToServer(note, { honeypotValue: hlCompHp.value || "" });
        } else {
          showToast("내 브라우저에 하이라이트 저장됨 ✓");
        }
      });

      $("#hl-viewer-close").addEventListener("click", closeHlViewer);
      reviewFab.addEventListener("click", openReviewDrawer);
      notesFab.addEventListener("click", () => {
        closeReviewDrawer();
        notesDrawer.hidden = !notesDrawer.hidden;
        if (!notesDrawer.hidden) renderNotesDrawer();
      });
      $("#notes-drawer-close").addEventListener("click", () => { notesDrawer.hidden = true; });
      $("#notes-copy-md-btn").addEventListener("click", () => {
        if (!fbState.localNotes.length) return;
        copyText(formatNotesAsMarkdown(fbState.localNotes), "내 메모를 Markdown으로 복사했습니다.");
      });

      $("#review-drawer-close").addEventListener("click", closeReviewDrawer);
      reviewLoadBtn.addEventListener("click", loadAuthorReviewNotes);
      reviewRefreshBtn.addEventListener("click", loadAuthorReviewNotes);
      reviewConfigBtn.addEventListener("click", () => {
        const willOpen = reviewAuthPanel.hidden;
        syncReviewChrome({ showConfig: willOpen });
        if (willOpen) reviewKeyInput.focus();
      });
      reviewEndpointInput.addEventListener("input", syncReviewEndpointSummary);
      reviewEndpointInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); loadAuthorReviewNotes(); }
      });
      reviewKeyInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); loadAuthorReviewNotes(); }
      });
      function saveReviewPrefs() {
        try {
          const prefs = {
            sort: ($("#review-sort") && $("#review-sort").value) || "date-desc",
            status: ($("#review-filter-status") && $("#review-filter-status").value) || "all",
            cat: ($("#review-filter-cat") && $("#review-filter-cat").value) || "all",
          };
          localStorage.setItem(REVIEW_PREFS_LOCAL, JSON.stringify(prefs));
        } catch (_) {}
      }

      function loadReviewPrefs() {
        try {
          const raw = localStorage.getItem(REVIEW_PREFS_LOCAL);
          if (!raw) return;
          const prefs = JSON.parse(raw);
          if (!prefs || typeof prefs !== "object") return;
          const applySelect = (id, val) => {
            const el = $(id);
            if (!el || !val) return;
            if (Array.from(el.options).some((o) => o.value === val)) {
              el.value = val;
            }
          };
          applySelect("#review-sort", prefs.sort);
          applySelect("#review-filter-status", prefs.status);
          applySelect("#review-filter-cat", prefs.cat);
        } catch (_) {}
      }

      $("#review-sort").addEventListener("change", () => {
        saveReviewPrefs();
        renderReviewDrawer();
      });
      ["#review-filter-status", "#review-filter-cat"].forEach((sel) => {
        $(sel).addEventListener("change", () => {
          saveReviewPrefs();
          renderReviewDrawer();
          renderVisibleHighlights();
        });
      });
      $("#review-copy-ai-btn").addEventListener("click", () => {
        const list = getFilteredReviewNotes();
        if (!list.length) { showToast("복사할 피드백이 없습니다."); return; }
        copyText(formatNotesAsMarkdown(list), "필터링된 피드백 " + list.length + "건을 AI 수정용 Markdown으로 복사했습니다.");
      });
      function handleOpenReviewSheet(e) {
        const existing = getReviewSheetUrl();
        if (existing) {
          reviewOpenSheetBtn.href = existing;
          if (e.detail > 0) reviewOpenSheetBtn.blur();
          return;
        }
        e.preventDefault();
        const input = window.prompt(
          "연결된 Google 시트 주소가 아직 없습니다.\n\n" +
          "• Apps Script를 최신 feedback-apps-script.gs로 새 버전 배포하면 자동 연결됩니다.\n" +
          "• 바로 열려면 Google 시트 주소(https://docs.google.com/spreadsheets/...)를 붙여넣어 주세요. (이 브라우저에만 저장)",
          ""
        );
        if (e.detail > 0) reviewOpenSheetBtn.blur();
        if (input === null) return;
        const valid = sanitizeSheetUrl(input);
        if (!valid) {
          showToast("올바른 Google Sheets 주소(https://docs.google.com/spreadsheets/...)를 입력해 주세요.", 3400);
          return;
        }
        fbState.reviewSheetUrl = valid;
        try { localStorage.setItem(REVIEW_SHEET_URL_LOCAL, valid); } catch (_) {}
        syncReviewSheetButton();
        window.open(valid, "_blank", "noopener,noreferrer");
        showToast("시트 주소를 저장하고 새 탭에서 열었습니다 ✓");
      }
      reviewOpenSheetBtn.addEventListener("click", handleOpenReviewSheet);
      reviewOpenSheetBtn.addEventListener("keydown", (e) => {
        if (!reviewOpenSheetBtn.getAttribute("href") && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleOpenReviewSheet(e);
        }
      });
      $("#review-logout-btn").addEventListener("click", () => {
        try {
          sessionStorage.removeItem(REVIEW_KEY_SESSION);
          sessionStorage.removeItem(REVIEW_SHEET_URL_SESSION);
          localStorage.removeItem(REVIEW_SHEET_URL_LOCAL);
          sessionStorage.removeItem(EDIT_SHEET_URL_SESSION);
        } catch (_) {}
        fbState.reviewNotes = [];
        fbState.reviewSheetUrl = "";
        fbState.reviewActive = false;
        editState.editSheetUrl = "";
        editState.remoteSupportsEdits = null;
        fbState.reviewUnlocked = (() => {
          try { return new URLSearchParams(location.search).get("review") === "1"; } catch (_) { return false; }
        })();
        reviewKeyInput.value = "";
        reviewCount.textContent = "0";
        syncReviewChrome({ showConfig: false });
        reviewDrawerList.innerHTML = '<div class="hl-privacy-note">비밀키가 삭제되고 시트 연결이 해제되었습니다. 로컬에 저장된 직접 편집 기록은 유지됩니다.</div>';
        renderEditDrawer();
        renderVisibleEdits();
        renderVisibleHighlights();
        updateReviewFab();
        showToast("시트 연결이 종료되었습니다.");
      });

      // =====================================================================
      // Author Inline Edit Mode, Diff Preview, Sheets Sync & Agent Exporter
      // =====================================================================
      const LOCAL_EDITS_KEY = "dogfight_ebook_v1_author_edits";
      const EDIT_PREFS_KEY = "dogfight_ebook_v1_edit_prefs";
      const EDIT_SHEET_URL_SESSION = "dogfight_ebook_v1_edit_sheet_url";
      const EDIT_TAGS = [
        "직접 반영",
        "문체/말투 교정",
        "AI 티 제거",
        "호흡/문장 분리",
        "사실·표현 수정",
        "리라이트 기준",
        "룰 학습용",
      ];
      const EDIT_SCOPES = ["이 문장만", "이 장 전체 톤", "전권 룰·프롬프트"];
      const EDIT_STATUSES = ["대기", "직접반영완료", "학습완료", "보류", "폐기"];
      const EDIT_STATUS_ORDER = { "대기": 0, "보류": 1, "직접반영완료": 2, "학습완료": 3, "폐기": 4 };
      const FN_TOKEN_RE = new RegExp("\\[" + "\\^([a-zA-Z0-9_-]+)\\]", "g");
      const INLINE_CODE_RE = new RegExp(
        String.fromCharCode(96) + "([^" + String.fromCharCode(96) + "]+)" + String.fromCharCode(96),
        "g"
      );

      const editTabCount = $("#edit-tab-count");
      const reviewPanelFeedback = $("#review-panel-feedback");
      const reviewPanelEdits = $("#review-panel-edits");
      const editModeBanner = $("#edit-mode-banner");
      const editModeBannerSub = $("#edit-mode-banner-sub");
      const editModeToggleBtn = $("#edit-mode-toggle-btn");
      const editSyncHint = $("#edit-sync-hint");
      const editDrawerList = $("#edit-drawer-list");
      const editExportModeSel = $("#edit-export-mode");
      const editCopyAgentBtn = $("#edit-copy-agent-btn");
      const editDownloadJsonBtn = $("#edit-download-json-btn");
      const editOpenSheetBtn = $("#edit-open-sheet-btn");
      const editSelectionSummary = $("#edit-selection-summary");
      const editModeBar = $("#edit-mode-bar");
      const editBarCount = $("#edit-bar-count");
      const editInlinePopover = $("#edit-inline-popover");

      const editOrigMap = new Map(); // pid -> { html, text }
      const editState = {
        edits: [],
        activeTab: "feedback",
        editMode: false,
        viewMode: "after", // after | diff | before
        selectedIds: new Set(),
        editingPid: null,
        editingEl: null,
        inlineHost: null,
        editSheetUrl: "",
        remoteSupportsEdits: null,
      };

      function loadLocalEdits() {
        try {
          const raw = localStorage.getItem(LOCAL_EDITS_KEY);
          const parsed = raw ? JSON.parse(raw) : [];
          editState.edits = Array.isArray(parsed) ? parsed : [];
        } catch (_) {
          editState.edits = [];
        }
        try {
          const rawPrefs = localStorage.getItem(EDIT_PREFS_KEY);
          if (rawPrefs) {
            const p = JSON.parse(rawPrefs);
            if (p && typeof p === "object") {
              if (p.viewMode === "after" || p.viewMode === "diff" || p.viewMode === "before") {
                editState.viewMode = p.viewMode;
              }
              const applySel = (id, val) => {
                const el = $(id);
                if (el && val && Array.from(el.options).some((o) => o.value === val)) el.value = val;
              };
              applySel("#edit-sort", p.sort);
              applySel("#edit-filter-status", p.status);
              applySel("#edit-filter-tag", p.tag);
              applySel("#edit-export-mode", p.exportMode);
            }
          }
        } catch (_) {}
        syncEditViewButtons();
      }

      function saveLocalEdits() {
        try {
          localStorage.setItem(LOCAL_EDITS_KEY, JSON.stringify(editState.edits));
        } catch (_) {}
        updateEditBadges();
        updateReviewFab();
      }

      function saveEditPrefs() {
        try {
          localStorage.setItem(
            EDIT_PREFS_KEY,
            JSON.stringify({
              viewMode: editState.viewMode,
              sort: ($("#edit-sort") && $("#edit-sort").value) || "date-desc",
              status: ($("#edit-filter-status") && $("#edit-filter-status").value) || "all",
              tag: ($("#edit-filter-tag") && $("#edit-filter-tag").value) || "all",
              exportMode: (editExportModeSel && editExportModeSel.value) || "combo",
            })
          );
        } catch (_) {}
      }

      function normalizeEditTags(raw) {
        if (Array.isArray(raw)) {
          return raw.map((s) => String(s || "").trim()).filter(Boolean);
        }
        return String(raw || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }

      function updateEditBadges() {
        const pending = editState.edits.filter((x) => (x.status || "대기") === "대기").length;
        const total = editState.edits.length;
        if (editTabCount) editTabCount.textContent = String(total);
        if (editBarCount) editBarCount.textContent = String(pending || total);
      }

      function syncEditViewButtons() {
        $$("[data-edit-view]").forEach((btn) => {
          btn.setAttribute("aria-pressed", btn.dataset.editView === editState.viewMode ? "true" : "false");
        });
      }

      function syncEditSheetButton() {
        let url = sanitizeSheetUrl(editState.editSheetUrl);
        if (!url) {
          try { url = sanitizeSheetUrl(sessionStorage.getItem(EDIT_SHEET_URL_SESSION)); } catch (_) {}
        }
        if (!url) url = getReviewSheetUrl();
        if (!editOpenSheetBtn) return;
        if (url) {
          editOpenSheetBtn.href = url;
          editOpenSheetBtn.removeAttribute("role");
          editOpenSheetBtn.removeAttribute("tabindex");
          editOpenSheetBtn.title = "Google 편집로그 시트 열기 (새 탭)";
        } else {
          editOpenSheetBtn.removeAttribute("href");
          editOpenSheetBtn.setAttribute("role", "button");
          editOpenSheetBtn.setAttribute("tabindex", "0");
          editOpenSheetBtn.title = "비밀키로 시트 연결 후 바로 열 수 있습니다";
        }
      }

      function switchAuthorTab(tabName) {
        editState.activeTab = tabName === "edits" ? "edits" : "feedback";
        $$("[data-review-tab]").forEach((btn) => {
          const active = btn.dataset.reviewTab === editState.activeTab;
          btn.classList.toggle("is-active", active);
          btn.setAttribute("aria-selected", active ? "true" : "false");
        });
        if (reviewPanelFeedback) reviewPanelFeedback.hidden = editState.activeTab !== "feedback";
        if (reviewPanelEdits) reviewPanelEdits.hidden = editState.activeTab !== "edits";
        syncReviewChrome({ showConfig: false });
        if (editState.activeTab === "edits") {
          renderEditDrawer();
        }
      }

      function setEditMode(enabled, opts = {}) {
        const next = Boolean(enabled);
        editState.editMode = next;
        if (next) fbState.reviewUnlocked = true;
        document.body.classList.toggle("is-edit-mode", next);
        if (editModeBar) editModeBar.hidden = !next;
        if (editModeBanner) editModeBanner.classList.toggle("is-on", next);
        if (editModeToggleBtn) {
          editModeToggleBtn.textContent = next ? "편집 끄기" : "편집 켜기";
        }
        if (editModeBannerSub) {
          editModeBannerSub.textContent = next
            ? "활성화됨 · 페이지 문단을 클릭해 바로 수정하세요 (Alt+Shift+E)"
            : "켜면 본문 문단을 클릭해 바로 고치고 Diff를 기록합니다 (Alt+Shift+E)";
        }
        if (!next) {
          closeInlineEditor();
        } else {
          hideSelBar();
          closeHlViewer();
        }
        updateReviewFab();
        if (!opts.silent) {
          showToast(next ? "직접 편집 모드 ON · 본문 문단을 클릭해 수정하세요" : "직접 편집 모드 OFF");
        }
      }

      function extractFnIds(text) {
        const ids = [];
        const seen = new Set();
        FN_TOKEN_RE.lastIndex = 0;
        let m;
        while ((m = FN_TOKEN_RE.exec(String(text || ""))) !== null) {
          if (!seen.has(m[1])) {
            seen.add(m[1]);
            ids.push(m[1]);
          }
        }
        return ids;
      }

      function captureOrigBlock(blockEl) {
        if (!blockEl) return { html: "", text: "" };
        const pid = blockEl.dataset.pid || "";
        if (pid && editOrigMap.has(pid)) return editOrigMap.get(pid);
        const clone = blockEl.cloneNode(true);
        clone.querySelectorAll("mark.hl-mark, mark.hl-review-mark").forEach((mark) => {
          const p = mark.parentNode;
          if (!p) return;
          while (mark.firstChild) p.insertBefore(mark.firstChild, mark);
          p.removeChild(mark);
        });
        clone.normalize();
        const html = clone.innerHTML;
        const cleanClone = clone.cloneNode(true);
        cleanClone.querySelectorAll(".fn-trigger").forEach((el) => el.remove());
        const text = (cleanClone.textContent || "").replace(/\s+/g, " ").trim();
        const entry = { html, text };
        if (pid) editOrigMap.set(pid, entry);
        return entry;
      }

      function getBlockOriginalMd(pid, blockEl) {
        if (pid && typeof PID_SOURCES !== "undefined" && PID_SOURCES[pid] && typeof PID_SOURCES[pid].md === "string") {
          return PID_SOURCES[pid].md;
        }
        const orig = captureOrigBlock(blockEl);
        return orig.text;
      }

      function getBlockType(pid, blockEl) {
        if (pid && typeof PID_SOURCES !== "undefined" && PID_SOURCES[pid] && PID_SOURCES[pid].type) {
          return PID_SOURCES[pid].type;
        }
        if (blockEl && blockEl.tagName === "H2") return "h2";
        if (blockEl && blockEl.tagName === "H3") return "h3";
        return "p";
      }

      function renderInlineMdHtml(mdText, slug, blockType) {
        const renderText = (raw) => {
          let out = escHtml(raw);
          out = out.replace(INLINE_CODE_RE, '<code class="inline-code">$1</code>');
          out = out.replace(/\*\*([^*]+)\*\*/g, '<strong class="prose-strong">$1</strong>');
          out = out.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
          out = out.replace(FN_TOKEN_RE, (_, id) => {
            const fn = FOOTNOTES[slug] && FOOTNOTES[slug][id];
            if (!fn) {
              return '<span class="ed-diff-fn">' + escHtml(id) + "</span>";
            }
            return (
              '<button type="button" class="fn-trigger" data-fn-chapter="' +
              escHtml(slug) +
              '" data-fn-' + 'id="' +
              escHtml(id) +
              '" data-fn-num="' +
              fn.num +
              '" aria-label="각주 ' +
              fn.num +
              ' 보기" aria-expanded="false">' +
              fn.num +
              "</button>"
            );
          });
          return out.replace(/\n/g, "<br>");
        };

        if (blockType === "h3") {
          const qm = String(mdText || "").match(/^(Q\d+)\.\s*(.+)$/);
          if (qm) {
            return (
              '<span class="faq-q-badge mono-label">' +
              escHtml(qm[1]) +
              '</span><span class="faq-q-text">' +
              renderText(qm[2]) +
              "</span>"
            );
          }
          return '<span class="faq-q-text">' + renderText(mdText) + "</span>";
        }
        return renderText(mdText);
      }

      function formatDiffFragment(raw, slug) {
        let out = escHtml(raw);
        out = out.replace(FN_TOKEN_RE, (_, id) => {
          const fn = slug && FOOTNOTES[slug] && FOOTNOTES[slug][id];
          const label = fn ? "각주 " + fn.num : "각주:" + id;
          return '<span class="ed-diff-fn">' + escHtml(label) + "</span>";
        });
        return out.replace(/\n/g, "<br>");
      }

      function tokenizeForDiff(str) {
        return String(str || "").match(/\s+|[^\s,.!?;:()\[\]“”‘’'"·—-]+|[,.!?;:()\[\]“”‘’'"·—-]/g) || [];
      }

      function computeDiffHtml(beforeText, afterText, slug) {
        const a = tokenizeForDiff(beforeText);
        const b = tokenizeForDiff(afterText);
        if (a.length * b.length > 90000) {
          return (
            '<del class="ed-diff-del">' + formatDiffFragment(beforeText, slug) + "</del> " +
            '<ins class="ed-diff-ins">' + formatDiffFragment(afterText, slug) + "</ins>"
          );
        }
        const m = a.length;
        const n = b.length;
        const dp = new Array(m + 1);
        for (let i = 0; i <= m; i++) dp[i] = new Uint16Array(n + 1);
        for (let i = m - 1; i >= 0; i--) {
          for (let j = n - 1; j >= 0; j--) {
            dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
          }
        }
        const ops = [];
        let i = 0;
        let j = 0;
        while (i < m && j < n) {
          if (a[i] === b[j]) {
            ops.push({ t: "eq", v: a[i] });
            i++;
            j++;
          } else if (dp[i + 1][j] >= dp[i][j + 1]) {
            ops.push({ t: "del", v: a[i] });
            i++;
          } else {
            ops.push({ t: "ins", v: b[j] });
            j++;
          }
        }
        while (i < m) ops.push({ t: "del", v: a[i++] });
        while (j < n) ops.push({ t: "ins", v: b[j++] });

        // Merge consecutive ops of the same type for clean rendering
        const merged = [];
        for (const op of ops) {
          const last = merged[merged.length - 1];
          if (last && last.t === op.t) last.v += op.v;
          else merged.push({ t: op.t, v: op.v });
        }
        return merged
          .map((seg) => {
            const safe = formatDiffFragment(seg.v, slug);
            if (seg.t === "del") return '<del class="ed-diff-del">' + safe + "</del>";
            if (seg.t === "ins") return '<ins class="ed-diff-ins">' + safe + "</ins>";
            return safe;
          })
          .join("");
      }

      function getActiveEditForPid(pid) {
        if (!pid) return null;
        const matches = editState.edits.filter((e) => e.pid === pid && (e.status || "대기") !== "폐기");
        if (!matches.length) return null;
        const pending = matches.find((e) => (e.status || "대기") === "대기" || e.status === "보류");
        if (pending) return pending;
        return matches.slice().sort((a, b) => parseReviewTime(b.updated_at || b.created_at) - parseReviewTime(a.updated_at || a.created_at))[0];
      }

      function renderEditsForContainer(containerEl) {
        if (!containerEl) return;
        const slug = containerEl.dataset.slug || (containerEl.id === "view-cover" ? "cover" : "");
        if (!slug) return;
        const blocks = containerEl.id === "view-cover"
          ? $$("[data-pid]", containerEl)
          : $$(".chapter-prose [data-pid]", containerEl);
        blocks.forEach((blockEl) => {
          const pid = blockEl.dataset.pid || "";
          if (!pid) return;
          const orig = captureOrigBlock(blockEl);
          const edit = getActiveEditForPid(pid);
          if (!edit) {
            if (blockEl.classList.contains("is-edited-block")) {
              blockEl.innerHTML = orig.html;
              blockEl.classList.remove("is-edited-block");
              blockEl.removeAttribute("data-edit-id");
            }
            return;
          }
          blockEl.classList.add("is-edited-block");
          blockEl.dataset.editId = edit.id;
          const blockType = getBlockType(pid, blockEl);
          if (editState.viewMode === "before") {
            blockEl.innerHTML = orig.html;
          } else if (editState.viewMode === "diff") {
            blockEl.innerHTML = computeDiffHtml(edit.before_text, edit.after_text, slug);
          } else {
            blockEl.innerHTML = renderInlineMdHtml(edit.after_text, slug, blockType);
          }
        });
      }

      function renderVisibleEdits() {
        if (state.view === "cover") {
          if (viewCover) renderEditsForContainer(viewCover);
        } else if (state.view === "full") {
          $$(".chapter-article").forEach(renderEditsForContainer);
        } else if (state.view === "reader") {
          const art = document.getElementById("ch-" + state.slug);
          if (art) renderEditsForContainer(art);
        }
        if (typeof isBookReaderActive === "function" && isBookReaderActive() && typeof recalcBookLayout === "function") {
          recalcBookLayout({ spreadIdx: book.spreadIdx, instant: true });
        }
      }

      function closeInlineEditor() {
        if (editState.editingEl) {
          editState.editingEl.classList.remove("is-editing-source");
        }
        if (editState.inlineHost && editState.inlineHost.parentNode) {
          editState.inlineHost.parentNode.removeChild(editState.inlineHost);
        }
        if (editInlinePopover) {
          editInlinePopover.hidden = true;
          editInlinePopover.innerHTML = "";
        }
        editState.editingPid = null;
        editState.editingEl = null;
        editState.inlineHost = null;
      }

      function autoResizeTextarea(ta) {
        if (!ta) return;
        ta.style.height = "auto";
        ta.style.height = Math.min(340, Math.max(92, ta.scrollHeight + 4)) + "px";
      }

      function openInlineEditor(blockEl) {
        if (!blockEl) return;
        const pid = blockEl.dataset.pid || "";
        if (!pid) return;
        const containerEl = blockEl.closest(".chapter-article, #view-cover");
        if (!containerEl) return;
        const slug = containerEl.dataset.slug || (containerEl.id === "view-cover" ? "cover" : "");
        if (!slug) return;
        const isCover = slug === "cover";
        const ch = isCover ? null : CHAPTERS.find((c) => c.slug === slug);
        const chapterTitle = isCover ? "표지" : (ch ? ch.fullTitle : slug);
        const chapterBadge = isCover ? "표지" : (ch ? ch.badge : slug);
        const sectionTitle = blockEl.dataset.sec || "";

        closeInlineEditor();
        hideSelBar();
        closePopover();
        closeHlViewer();

        const origMd = getBlockOriginalMd(pid, blockEl);
        const existing = getActiveEditForPid(pid);
        const initAfter = existing ? existing.after_text : origMd;
        const initTags = existing ? normalizeEditTags(existing.tags) : ["직접 반영"];
        const initScope = (existing && existing.scope) || "이 문장만";
        const initIntent = (existing && existing.intent_note) || "";
        const origFnIds = extractFnIds(origMd);

        const card = document.createElement("form");
        card.className = "ed-editor-card";
        card.setAttribute("role", "dialog");
        card.setAttribute("aria-label", "문단 직접 편집");

        const fnNoticeHtml = origFnIds.length
          ? '<div class="ed-fn-notice" data-ed-fn-notice><span>각주 토큰 보존됨: <strong>' +
            origFnIds.map((id) => escHtml(id)).join(", ") +
            '</strong></span><span>삭제하면 경고가 표시됩니다</span></div>'
          : "";

        card.innerHTML =
          '<div class="ed-editor-head">' +
          '<div class="ed-editor-loc">' +
          '<span class="ed-pid-pill">' + escHtml(pid) + "</span>" +
          '<span class="mono-label muted-text">' + escHtml(chapterBadge + (sectionTitle ? " · " + sectionTitle : "")) + "</span>" +
          "</div>" +
          '<div class="side-drawer-row">' +
          '<button type="button" class="hl-mini-btn" data-ed-toggle-diff aria-pressed="true">실시간 Diff</button>' +
          '<button type="button" class="fn-popover-close" data-ed-cancel aria-label="편집 닫기">✕</button>' +
          "</div>" +
          "</div>" +
          fnNoticeHtml +
          '<div class="ed-live-diff" data-ed-live-diff></div>' +
          '<textarea class="ed-textarea" data-ed-input spellcheck="false" placeholder="이 문단을 원하는 문장으로 직접 고쳐 써 보세요."></textarea>' +
          '<div>' +
          '<div class="ed-meta-label"><span>활용 목적 태그 (복수 선택 · 에이전트 학습 신호)</span></div>' +
          '<div class="ed-chip-row">' +
          EDIT_TAGS.map(
            (t) =>
              '<button type="button" class="ed-tag-chip" data-ed-tag="' +
              escHtml(t) +
              '" aria-pressed="' +
              (initTags.includes(t) ? "true" : "false") +
              '">' +
              escHtml(t) +
              "</button>"
          ).join("") +
          "</div>" +
          "</div>" +
          '<div>' +
          '<div class="ed-meta-label"><span>적용 범위 힌트</span></div>' +
          '<div class="ed-chip-row">' +
          EDIT_SCOPES.map(
            (sc) =>
              '<button type="button" class="ed-scope-chip" data-ed-scope="' +
              escHtml(sc) +
              '" aria-pressed="' +
              (initScope === sc ? "true" : "false") +
              '">' +
              escHtml(sc) +
              "</button>"
          ).join("") +
          "</div>" +
          "</div>" +
          '<input type="text" class="ed-intent-input" data-ed-intent maxlength="1500" placeholder="한 줄 의도 (선택 · 예: AI 특유의 추상 비유 제거, 건조하게 끊고 싶음)">' +
          '<div class="ed-editor-foot">' +
          '<div class="side-drawer-row">' +
          (existing
            ? '<button type="button" class="hl-mini-btn is-danger" data-ed-delete>원문 복원</button>'
            : '<span class="hl-privacy-note">Ctrl+Enter 저장 · Esc 닫기</span>') +
          "</div>" +
          '<div class="side-drawer-row">' +
          '<button type="button" class="hl-mini-btn" data-ed-cancel>취소</button>' +
          '<button type="submit" class="hl-mini-btn ed-btn-accent">편집 기록 저장</button>' +
          "</div>" +
          "</div>";

        const ta = card.querySelector("[data-ed-input]");
        const intentInput = card.querySelector("[data-ed-intent]");
        const liveDiffEl = card.querySelector("[data-ed-live-diff]");
        const diffToggleBtn = card.querySelector("[data-ed-toggle-diff]");
        const fnNoticeEl = card.querySelector("[data-ed-fn-notice]");

        ta.value = initAfter;
        intentInput.value = initIntent;

        const refreshLiveDiff = () => {
          autoResizeTextarea(ta);
          const curVal = ta.value;
          if (liveDiffEl && !liveDiffEl.hidden) {
            if (curVal.trim() === origMd.trim()) {
              liveDiffEl.innerHTML = '<span class="muted-text">원문과 동일합니다. 문구를 고치면 변경점(Diff)이 실시간 표시됩니다.</span>';
            } else {
              liveDiffEl.innerHTML = computeDiffHtml(origMd, curVal, slug);
            }
          }
          if (fnNoticeEl && origFnIds.length) {
            const curIds = new Set(extractFnIds(curVal));
            const missing = origFnIds.filter((id) => !curIds.has(id));
            fnNoticeEl.classList.toggle("is-warn", missing.length > 0);
            fnNoticeEl.innerHTML = missing.length
              ? "<span>⚠️ 각주 토큰 누락: <strong>" + missing.map(escHtml).join(", ") + "</strong> — 본문 각주 연결 유지를 위해 보존을 권장합니다</span>"
              : "<span>각주 토큰 보존됨: <strong>" + origFnIds.map(escHtml).join(", ") + "</strong></span><span>정상</span>";
          }
        };

        ta.addEventListener("input", refreshLiveDiff);
        ta.addEventListener("keydown", (ev) => {
          if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
            ev.preventDefault();
            if (typeof card.requestSubmit === "function") card.requestSubmit();
            else card.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
          }
        });
        intentInput.addEventListener("keydown", (ev) => {
          if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
            ev.preventDefault();
            if (typeof card.requestSubmit === "function") card.requestSubmit();
            else card.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
          }
        });

        diffToggleBtn.addEventListener("click", () => {
          const show = liveDiffEl.hidden;
          liveDiffEl.hidden = !show;
          diffToggleBtn.setAttribute("aria-pressed", show ? "true" : "false");
          if (show) refreshLiveDiff();
        });

        card.querySelectorAll("[data-ed-tag]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const cur = btn.getAttribute("aria-pressed") === "true";
            btn.setAttribute("aria-pressed", cur ? "false" : "true");
            // Auto-hint scope when '룰 학습용' is turned on
            if (!cur && btn.dataset.edTag === "룰 학습용") {
              const scopeBtns = card.querySelectorAll("[data-ed-scope]");
              const curScopeBtn = Array.from(scopeBtns).find((b) => b.getAttribute("aria-pressed") === "true");
              if (curScopeBtn && curScopeBtn.dataset.edScope === "이 문장만") {
                scopeBtns.forEach((b) =>
                  b.setAttribute("aria-pressed", b.dataset.edScope === "전권 룰·프롬프트" ? "true" : "false")
                );
              }
            }
          });
        });

        card.querySelectorAll("[data-ed-scope]").forEach((btn) => {
          btn.addEventListener("click", () => {
            card.querySelectorAll("[data-ed-scope]").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
          });
        });

        card.querySelectorAll("[data-ed-cancel]").forEach((btn) => {
          btn.addEventListener("click", () => closeInlineEditor());
        });

        const delBtn = card.querySelector("[data-ed-delete]");
        if (delBtn && existing) {
          delBtn.addEventListener("click", () => {
            deleteEditRecord(existing.id);
            closeInlineEditor();
          });
        }

        card.addEventListener("submit", async (ev) => {
          ev.preventDefault();
          const afterVal = ta.value.replace(/\r\n/g, "\n").trim();
          if (!afterVal) {
            showToast("수정할 문구를 입력해 주세요.");
            return;
          }
          if (afterVal === origMd.trim()) {
            showToast("원문과 달라진 내용이 없습니다. 원문으로 되돌리려면 '원문 복원'을 눌러 주세요.");
            return;
          }
          const pickedTags = Array.from(card.querySelectorAll('[data-ed-tag][aria-pressed="true"]')).map((b) => b.dataset.edTag);
          const pickedScopeBtn = card.querySelector('[data-ed-scope][aria-pressed="true"]');
          const pickedScope = (pickedScopeBtn && pickedScopeBtn.dataset.edScope) || "이 문장만";
          const intentVal = intentInput.value.trim();
          const nowStr = formatKstNow();

          let record;
          if (existing) {
            existing.before_text = origMd;
            existing.after_text = afterVal;
            existing.tags = pickedTags.length ? pickedTags : ["직접 반영"];
            existing.scope = pickedScope;
            existing.intent_note = intentVal;
            existing.updated_at = nowStr;
            existing.page_url = location.href;
            if (existing.status === "폐기") existing.status = "대기";
            existing.syncStatus = isRemoteEditSyncReady() ? "sending" : "local";
            record = existing;
          } else {
            record = {
              id: "ed_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7),
              created_at: nowStr,
              updated_at: nowStr,
              chapter_slug: slug,
              chapter_title: chapterTitle,
              chapter_badge: chapterBadge,
              section_title: sectionTitle,
              pid,
              before_text: origMd,
              after_text: afterVal,
              tags: pickedTags.length ? pickedTags : ["직접 반영"],
              scope: pickedScope,
              intent_note: intentVal,
              status: "대기",
              page_url: location.href,
              syncStatus: isRemoteEditSyncReady() ? "sending" : "local",
            };
            editState.edits.push(record);
          }

          saveLocalEdits();
          closeInlineEditor();
          renderVisibleEdits();
          renderVisibleHighlights();
          renderEditDrawer();

          if (isRemoteEditSyncReady()) {
            await syncEditToServer(record);
          } else {
            showToast("편집 기록 저장됨 (로컬 보관 · 편집함에서 에이전트 복사 가능) ✓");
          }
        });

        editState.editingPid = pid;
        editState.editingEl = blockEl;
        blockEl.classList.add("is-editing-source");

        const usePopover = (typeof isBookReaderActive === "function" && isBookReaderActive()) || isCover;
        if (usePopover && editInlinePopover) {
          editInlinePopover.innerHTML = "";
          editInlinePopover.appendChild(card);
          editInlinePopover.hidden = false;
        } else {
          const host = document.createElement("div");
          host.className = "ed-inline-host";
          host.appendChild(card);
          blockEl.insertAdjacentElement("afterend", host);
          editState.inlineHost = host;
          host.scrollIntoView({ behavior: "smooth", block: "center" });
        }

        refreshLiveDiff();
        try {
          ta.focus({ preventScroll: true });
          ta.setSelectionRange(ta.value.length, ta.value.length);
        } catch (_) {
          try { ta.focus(); } catch (_) {}
        }
      }

      function isRemoteEditSyncReady() {
        let key = "";
        try { key = sessionStorage.getItem(REVIEW_KEY_SESSION) || ""; } catch (_) {}
        return Boolean(fbState.reviewActive && getFeedbackEndpoint() && key && editState.remoteSupportsEdits !== false);
      }

      function handleRemoteEditsPayload(data) {
        if (!data || data.supports_edits !== true) {
          editState.remoteSupportsEdits = false;
          editState.editSheetUrl = "";
          return;
        }
        editState.remoteSupportsEdits = true;
        const remoteEditUrl = sanitizeSheetUrl(data.edit_sheet_url);
        editState.editSheetUrl = remoteEditUrl;
        try {
          if (remoteEditUrl) sessionStorage.setItem(EDIT_SHEET_URL_SESSION, remoteEditUrl);
          else sessionStorage.removeItem(EDIT_SHEET_URL_SESSION);
        } catch (_) {}

        const remoteList = Array.isArray(data.edits) ? data.edits : [];
        const byId = new Map();
        editState.edits.forEach((loc) => byId.set(loc.id, loc));

        remoteList.forEach((r) => {
          if (!r || !r.id) return;
          const ch = r.chapter_slug === "cover" ? null : CHAPTERS.find((c) => c.slug === r.chapter_slug);
          const normalized = {
            id: String(r.id),
            created_at: String(r.created_at || ""),
            updated_at: String(r.updated_at || r.created_at || ""),
            chapter_slug: String(r.chapter_slug || ""),
            chapter_title: String(r.chapter_title || (ch ? ch.fullTitle : r.chapter_slug)),
            chapter_badge: r.chapter_slug === "cover" ? "표지" : (ch ? ch.badge : r.chapter_slug),
            section_title: String(r.section_title || ""),
            pid: String(r.pid || ""),
            before_text: String(r.before_text || ""),
            after_text: String(r.after_text || ""),
            tags: normalizeEditTags(r.tags),
            scope: String(r.scope || "이 문장만"),
            intent_note: String(r.intent_note || ""),
            status: String(r.status || "대기"),
            page_url: String(r.page_url || ""),
            syncStatus: "synced",
          };
          const existing = byId.get(normalized.id);
          if (!existing) {
            byId.set(normalized.id, normalized);
          } else {
            const locTs = parseReviewTime(existing.updated_at || existing.created_at);
            const remTs = parseReviewTime(normalized.updated_at || normalized.created_at);
            if (remTs >= locTs || existing.syncStatus === "synced") {
              byId.set(normalized.id, normalized);
            }
          }
        });

        editState.edits = Array.from(byId.values());
        saveLocalEdits();
      }

      async function syncEditToServer(record, opts = {}) {
        const url = getFeedbackEndpoint();
        let key = "";
        try { key = sessionStorage.getItem(REVIEW_KEY_SESSION) || ""; } catch (_) {}
        if (!url || !key) {
          record.syncStatus = "local";
          saveLocalEdits();
          renderEditDrawer();
          return false;
        }
        record.syncStatus = "sending";
        saveLocalEdits();
        renderEditDrawer();
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              action: "saveEdit",
              key,
              id: record.id,
              chapter_slug: record.chapter_slug,
              chapter_title: record.chapter_title,
              section_title: record.section_title,
              pid: record.pid,
              before_text: record.before_text,
              after_text: record.after_text,
              tags: normalizeEditTags(record.tags).join(", "),
              scope: record.scope,
              intent_note: record.intent_note,
              status: record.status || "대기",
              page_url: record.page_url || location.href,
            }),
          });
          const data = await res.json().catch(() => null);
          if (res.ok && data && data.ok === true) {
            record.syncStatus = "synced";
            if (data.updated_at) record.updated_at = data.updated_at;
            if (data.edit_sheet_url) {
              const cleanUrl = sanitizeSheetUrl(data.edit_sheet_url);
              if (cleanUrl) {
                editState.editSheetUrl = cleanUrl;
                try { sessionStorage.setItem(EDIT_SHEET_URL_SESSION, cleanUrl); } catch (_) {}
                syncEditSheetButton();
              }
            }
            saveLocalEdits();
            renderEditDrawer();
            if (!opts.silent) showToast("편집 기록이 Google 시트 '편집로그' 탭에 동기화되었습니다 ✓");
            return true;
          }
          if (data && data.error === "missing_required_fields") {
            editState.remoteSupportsEdits = false;
          }
          throw new Error((data && data.error) || ("http_" + res.status));
        } catch (_) {
          record.syncStatus = "failed";
          saveLocalEdits();
          renderEditDrawer();
          if (!opts.silent) showToast("로컬에 저장됨 (시트 동기화 실패 · Apps Script 배포 확인 필요)", 3400);
          return false;
        }
      }

      async function updateEditStatus(id, nextStatus) {
        const target = editState.edits.find((e) => e.id === id);
        if (!target) return;
        target.status = nextStatus;
        target.updated_at = formatKstNow();
        if (isRemoteEditSyncReady()) target.syncStatus = "sending";
        saveLocalEdits();
        renderEditDrawer();
        renderVisibleEdits();
        renderVisibleHighlights();
        if (!isRemoteEditSyncReady()) {
          showToast("상태가 '" + nextStatus + "'(으)로 변경되었습니다.");
          return;
        }
        const url = getFeedbackEndpoint();
        let key = "";
        try { key = sessionStorage.getItem(REVIEW_KEY_SESSION) || ""; } catch (_) {}
        try {
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "updateEditStatus", key, id, status: nextStatus }),
          });
          const data = await res.json().catch(() => null);
          if (res.ok && data && data.ok === true) {
            target.syncStatus = "synced";
            saveLocalEdits();
            renderEditDrawer();
            showToast("상태가 '" + nextStatus + "'(으)로 시트에 저장되었습니다.");
          } else {
            await syncEditToServer(target, { silent: true });
          }
        } catch (_) {
          target.syncStatus = "failed";
          saveLocalEdits();
          renderEditDrawer();
          showToast("로컬 상태 반영됨 (시트 동기화 실패)");
        }
      }

      async function deleteEditRecord(id) {
        const existing = editState.edits.find((e) => e.id === id);
        if (!existing) return;
        editState.edits = editState.edits.filter((e) => e.id !== id);
        editState.selectedIds.delete(id);
        saveLocalEdits();
        renderEditDrawer();
        renderVisibleEdits();
        renderVisibleHighlights();
        showToast("편집 기록을 삭제하고 원문으로 복원했습니다.");
        if (!isRemoteEditSyncReady() || existing.syncStatus !== "synced") return;
        const url = getFeedbackEndpoint();
        let key = "";
        try { key = sessionStorage.getItem(REVIEW_KEY_SESSION) || ""; } catch (_) {}
        try {
          await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "deleteEdit", key, id }),
          });
        } catch (_) {}
      }

      async function pushAllUnsyncedEdits() {
        if (!isRemoteEditSyncReady()) {
          syncReviewChrome({ showConfig: true });
          showToast("먼저 저자 비밀키로 시트를 연결해 주세요.");
          return;
        }
        const unsynced = editState.edits.filter((e) => e.syncStatus !== "synced");
        if (!unsynced.length) {
          showToast("모든 편집 기록이 이미 시트와 동기화되어 있습니다.");
          return;
        }
        let okCount = 0;
        for (const rec of unsynced) {
          const ok = await syncEditToServer(rec, { silent: true });
          if (ok) okCount += 1;
        }
        renderEditDrawer();
        showToast("로컬 편집 " + okCount + "/" + unsynced.length + "건을 시트에 올렸습니다 ✓");
      }

      function getFilteredEdits() {
        const sortBy = ($("#edit-sort") && $("#edit-sort").value) || "date-desc";
        const stFilter = ($("#edit-filter-status") && $("#edit-filter-status").value) || "all";
        const tagFilter = ($("#edit-filter-tag") && $("#edit-filter-tag").value) || "all";
        const filtered = editState.edits.filter((e) => {
          if (stFilter !== "all" && (e.status || "대기") !== stFilter) return false;
          if (tagFilter !== "all" && !normalizeEditTags(e.tags).includes(tagFilter)) return false;
          return true;
        });
        const byTimeDesc = (a, b) =>
          parseReviewTime(b.updated_at || b.created_at) - parseReviewTime(a.updated_at || a.created_at);
        return filtered.slice().sort((a, b) => {
          if (sortBy === "chapter-asc") {
            const chA = REVIEW_CHAPTER_ORDER.has(a.chapter_slug) ? REVIEW_CHAPTER_ORDER.get(a.chapter_slug) : 999;
            const chB = REVIEW_CHAPTER_ORDER.has(b.chapter_slug) ? REVIEW_CHAPTER_ORDER.get(b.chapter_slug) : 999;
            if (chA !== chB) return chA - chB;
            const pidDiff = parseReviewPidNum(a.pid) - parseReviewPidNum(b.pid);
            if (pidDiff !== 0) return pidDiff;
            return byTimeDesc(a, b);
          }
          if (sortBy === "status-asc") {
            const stA = Object.prototype.hasOwnProperty.call(EDIT_STATUS_ORDER, a.status || "대기")
              ? EDIT_STATUS_ORDER[a.status || "대기"]
              : 99;
            const stB = Object.prototype.hasOwnProperty.call(EDIT_STATUS_ORDER, b.status || "대기")
              ? EDIT_STATUS_ORDER[b.status || "대기"]
              : 99;
            if (stA !== stB) return stA - stB;
            return byTimeDesc(a, b);
          }
          return byTimeDesc(a, b);
        });
      }

      function getTargetEditsForExport() {
        const filtered = getFilteredEdits();
        const checked = filtered.filter((e) => editState.selectedIds.has(e.id));
        if (checked.length) return checked;
        const pending = filtered.filter((e) => (e.status || "대기") === "대기");
        return pending.length ? pending : filtered;
      }

      function renderEditSyncHint() {
        if (!editSyncHint) return;
        const unsynced = editState.edits.filter((e) => e.syncStatus !== "synced").length;
        if (fbState.reviewActive && editState.remoteSupportsEdits === false) {
          editSyncHint.innerHTML =
            '<span>Apps Script가 구버전이라 로컬에만 저장 중입니다. 최신 <strong>feedback-apps-script.gs</strong>로 새 버전 배포하면 시트 <strong>편집로그</strong> 탭에 동기화됩니다.</span>';
          editSyncHint.hidden = false;
          return;
        }
        if (fbState.reviewActive && unsynced > 0) {
          editSyncHint.innerHTML =
            "<span>미동기화 로컬 편집 <strong>" + unsynced + "건</strong>이 있습니다.</span>" +
            '<button type="button" class="hl-mini-btn ed-btn-accent" data-edit-push-all>시트에 올리기</button>';
          editSyncHint.hidden = false;
          return;
        }
        if (!fbState.reviewActive) {
          editSyncHint.innerHTML =
            '<span>현재 브라우저 로컬 저장 모드입니다. PC·모바일 공유가 필요하면 시트를 연결하세요.</span>' +
            '<button type="button" class="hl-mini-btn" data-edit-open-auth>시트 연결</button>';
          editSyncHint.hidden = false;
          return;
        }
        editSyncHint.hidden = true;
      }

      function renderEditDrawer() {
        updateEditBadges();
        syncEditViewButtons();
        syncEditSheetButton();
        renderEditSyncHint();

        const filtered = getFilteredEdits();
        const target = getTargetEditsForExport();
        const checkedCount = filtered.filter((e) => editState.selectedIds.has(e.id)).length;
        if (editSelectionSummary) {
          editSelectionSummary.textContent = checkedCount
            ? "직접 선택한 " + checkedCount + "건 내보내기"
            : "내보내기 대상: " + target.length + "건 (체크 없으면 대기 항목 자동 선택)";
        }
        if (editCopyAgentBtn) {
          editCopyAgentBtn.textContent = "에이전트 지시 복사 (" + target.length + "건)";
        }

        if (!editDrawerList) return;
        if (!filtered.length) {
          editDrawerList.innerHTML =
            '<div class="hl-privacy-note">' +
            (editState.edits.length
              ? "현재 필터 조건에 맞는 편집 기록이 없습니다."
              : "아직 기록된 직접 편집이 없습니다. 위 <strong>편집 켜기</strong>를 누르고 본문 문단을 클릭해 바로 고쳐 보세요.") +
            "</div>";
          return;
        }

        editDrawerList.innerHTML = filtered
          .map((item) => {
            const isSel = editState.selectedIds.has(item.id);
            const tags = normalizeEditTags(item.tags);
            const syncLabel =
              item.syncStatus === "synced"
                ? "시트 ✓"
                : item.syncStatus === "sending"
                  ? "동기화…"
                  : item.syncStatus === "failed"
                    ? "전송 실패"
                    : "로컬";
            const syncCls =
              item.syncStatus === "synced" ? " is-synced" : item.syncStatus === "failed" ? " is-failed" : "";
            const locLabel =
              (item.chapter_badge || item.chapter_slug) +
              (item.section_title ? " · " + item.section_title : "");
            return (
              '<article class="ed-card' + (isSel ? " is-selected" : "") + '">' +
              '<div class="ed-card-top">' +
              '<div class="ed-card-loc-wrap">' +
              '<input type="checkbox" class="ed-card-chk" data-edit-select="' + escHtml(item.id) + '"' + (isSel ? " checked" : "") + ' aria-label="에이전트 내보내기 선택">' +
              '<button type="button" class="ed-card-loc" data-jump-edit="' + escHtml(item.id) + '" title="' + escHtml(locLabel + " (" + item.pid + ")") + '">' +
              escHtml(locLabel) +
              "</button>" +
              "</div>" +
              '<span class="hl-sync-badge' + syncCls + '">' + syncLabel + "</span>" +
              "</div>" +
              '<div class="ed-card-diff" data-jump-edit="' + escHtml(item.id) + '">' +
              computeDiffHtml(item.before_text, item.after_text, item.chapter_slug) +
              "</div>" +
              (item.intent_note
                ? '<p class="ed-card-intent">의도: ' + escHtml(item.intent_note) + "</p>"
                : "") +
              '<div class="ed-card-badges">' +
              '<span class="ed-mini-tag is-scope">' + escHtml(item.scope || "이 문장만") + "</span>" +
              tags.map((t) => '<span class="ed-mini-tag">' + escHtml(t) + "</span>").join("") +
              "</div>" +
              '<div class="note-card-foot">' +
              '<select class="hl-select" data-edit-status-id="' + escHtml(item.id) + '" style="width:auto;padding:4px 8px;font-size:12px;">' +
              EDIT_STATUSES.map(
                (st) => '<option value="' + st + '"' + ((item.status || "대기") === st ? " selected" : "") + ">" + st + "</option>"
              ).join("") +
              "</select>" +
              '<div class="side-drawer-row">' +
              '<button type="button" class="hl-mini-btn" data-reedit-id="' + escHtml(item.id) + '">수정</button>' +
              '<button type="button" class="hl-mini-btn" data-copy-single-edit="' + escHtml(item.id) + '">복사</button>' +
              '<button type="button" class="hl-mini-btn is-danger" data-delete-edit="' + escHtml(item.id) + '">삭제</button>' +
              "</div>" +
              "</div>" +
              "</article>"
            );
          })
          .join("");
      }

      function formatEditsForAgent(items, mode) {
        const BT = String.fromCharCode(96);
        const q = (s) => BT + s + BT;
        const modeInfo = {
          combo: {
            title: "통합 처리 (직접 반영 + 룰·프롬프트 학습)",
            guide: [
              "1. " + q("edit-log-learn") + " 스킬 절차에 따라 아래 저자 직접 편집 로그(Before → After)를 처리해 주세요.",
              "2. " + q("직접 반영") + " 태그가 있는 항목은 해당 " + q(".md") + " 파일의 정확한 " + q("pid") + "/원문 위치에 반영하고 " + q("lint-manuscript.mjs") + "로 검증하세요.",
              "3. " + q("리라이트 기준") + " 또는 " + q("이 장 전체 톤") + " 범위 항목은 저자 수정본의 호흡·어휘를 기준으로 해당 절/장의 나머지 문장도 같은 결로 다듬어 주세요.",
              "4. " + q("룰 학습용") + " 또는 " + q("전권 룰·프롬프트") + " 범위 항목과 반복 수정 패턴을 추출해 " + q("AGENTS.md") + ", " + q("author-edit-learnings.md") + ", " + q(".agents/agents/copyeditor.md") + " 개선안을 표로 제시해 주세요.",
            ],
          },
          apply: {
            title: "직접 반영 전용 (Apply)",
            guide: [
              "1. " + q("edit-log-learn") + " 스킬의 Track A(직접 반영) 절차로 아래 " + q("Before → After") + " 수정본을 해당 " + q(".md") + " 원고에 정확히 패치해 주세요.",
              "2. 원문과 불일치하는 항목은 임의로 덮어쓰지 말고 위치를 대조해 보고하세요.",
              "3. 반영 후 " + q("lint-manuscript.mjs") + " 및 " + q("build-ebook.mjs") + " + " + q("verify-ebook.mjs") + "까지 검증해 주세요.",
            ],
          },
          rewrite: {
            title: "리라이트 기준 적용 (Rewrite)",
            guide: [
              "1. 아래 저자 직접 편집 사례(Before → After)를 **문체·호흡·어휘의 1차 기준 샘플(Few-Shot)**로 삼아 주세요.",
              "2. 지정된 문장 반영과 함께, 해당 절 또는 챕터의 나머지 문장도 저자가 고친 결과 같은 리듬·온도로 리라이트해 주세요.",
              "3. " + q("AGENTS.md") + " 절대 가드레일(사실 무창작, 분량·구조 보존, 각주 87/87 보존)을 준수하세요.",
            ],
          },
          learn: {
            title: "룰·프롬프트 학습 전용 (Learn & Distill)",
            guide: [
              "1. 본문 원고는 아직 수정하지 말고, " + q("edit-log-learn") + " 스킬의 Track C(룰·프롬프트 학습) 절차만 실행해 주세요.",
              "2. 아래 " + q("Before → After") + " 쌍에서 반복되는 AI 습관과 저자 고유 육성/선호 패턴을 4개 축(어휘·호흡·태도·정보밀도)으로 클러스터링하세요.",
              "3. 1회성 문맥 수정은 제외하고 일반화 가능한 규칙·Few-Shot 예시만 뽑아 " + q("AGENTS.md") + ", " + q("author-edit-learnings.md") + ", " + q(".agents/agents/copyeditor.md") + " 업그레이드 제안을 표로 보여주세요.",
            ],
          },
        };
        const spec = modeInfo[mode] || modeInfo.combo;
        const header = [
          "# 저자 직접 편집 로그 (Edit Log → Agent)",
          "- **작업 모드**: " + spec.title,
          "- **건수**: " + items.length + "건 · **추출 시각**: " + formatKstNow(),
          "",
          "## 실행 지시",
          ...spec.guide,
          "",
          "---",
          "",
        ];
        const body = items.map((it, idx) => {
          const locFile =
            it.chapter_slug === "cover"
              ? "표지 (ver 3.0/ebook/build-ebook.mjs #view-cover)"
              : "ver 3.0/manuscript/" + it.chapter_slug + ".md";
          const tags = normalizeEditTags(it.tags);
          const lines = [
            "### " +
              (idx + 1) +
              ". [" +
              (tags.join(" · ") || "직접 반영") +
              " | " +
              (it.scope || "이 문장만") +
              "] " +
              (it.chapter_title || it.chapter_slug) +
              (it.section_title ? " — " + it.section_title : ""),
            "- **파일 / PID**: " + locFile + " (" + q(it.pid || "-") + ")" + " · **ID**: " + it.id + " · **상태**: " + (it.status || "대기"),
            "- **Before (원문)**:",
            "> " + String(it.before_text || "").replace(/\n/g, "\n> "),
            "- **After (저자 수정본)**:",
            "> " + String(it.after_text || "").replace(/\n/g, "\n> "),
          ];
          if (it.intent_note) {
            lines.push("- **수정 의도**: " + it.intent_note);
          }
          return lines.join("\n");
        });
        return header.join("\n") + body.join("\n\n");
      }

      function downloadEditsJson(items, mode) {
        const payload = {
          schema: "ebook-author-edit-log/v1",
          exported_at: formatKstNow(),
          mode: mode || "combo",
          count: items.length,
          items: items.map((it) => ({
            id: it.id,
            created_at: it.created_at,
            updated_at: it.updated_at,
            file: it.chapter_slug === "cover" ? "ver 3.0/ebook/build-ebook.mjs" : "ver 3.0/manuscript/" + it.chapter_slug + ".md",
            chapter_slug: it.chapter_slug,
            chapter_title: it.chapter_title,
            section_title: it.section_title,
            pid: it.pid,
            before_text: it.before_text,
            after_text: it.after_text,
            tags: normalizeEditTags(it.tags),
            scope: it.scope || "이 문장만",
            intent_note: it.intent_note || "",
            status: it.status || "대기",
          })),
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        const stamp = formatKstNow().replace(/[-:\s]/g, "").slice(0, 12);
        a.href = url;
        a.download = "edit-log-" + stamp + ".json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("편집 로그 " + items.length + "건을 JSON 파일로 저장했습니다 ✓");
      }

      function jumpToEdit(item, openEditorAfter) {
        const isCover = item.chapter_slug === "cover";
        if (isCover) {
          openView("cover");
        } else if (state.view !== "full") {
          openChapter(item.chapter_slug);
        }
        setTimeout(() => {
          const container = isCover ? viewCover : document.getElementById("ch-" + item.chapter_slug);
          if (!container) return;
          const target = item.pid ? container.querySelector('[data-pid="' + item.pid + '"]') : null;
          if (!target) return;
          if (!isCover && typeof jumpToBookElement === "function" && typeof isBookReaderActive === "function" && isBookReaderActive()) {
            jumpToBookElement(target, false);
          } else {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          target.classList.remove("hl-flash");
          void target.offsetWidth;
          target.classList.add("hl-flash");
          if (openEditorAfter) {
            setEditMode(true, { silent: true });
            closeReviewDrawer();
            setTimeout(() => openInlineEditor(target), 120);
          }
        }, 70);
      }

      // Edit UI Event Bindings
      $$("[data-review-tab]").forEach((btn) => {
        btn.addEventListener("click", () => switchAuthorTab(btn.dataset.reviewTab));
      });
      if (editModeToggleBtn) {
        editModeToggleBtn.addEventListener("click", () => {
          const next = !editState.editMode;
          setEditMode(next);
          if (next) closeReviewDrawer();
        });
      }
      $$("[data-edit-view]").forEach((btn) => {
        btn.addEventListener("click", () => {
          editState.viewMode = btn.dataset.editView;
          saveEditPrefs();
          syncEditViewButtons();
          renderVisibleEdits();
          renderVisibleHighlights();
        });
      });
      ["#edit-sort", "#edit-filter-status", "#edit-filter-tag", "#edit-export-mode"].forEach((sel) => {
        const el = $(sel);
        if (el) {
          el.addEventListener("change", () => {
            saveEditPrefs();
            renderEditDrawer();
          });
        }
      });
      if ($("#edit-select-all-btn")) {
        $("#edit-select-all-btn").addEventListener("click", () => {
          getFilteredEdits().forEach((e) => editState.selectedIds.add(e.id));
          renderEditDrawer();
        });
      }
      if ($("#edit-select-clear-btn")) {
        $("#edit-select-clear-btn").addEventListener("click", () => {
          editState.selectedIds.clear();
          renderEditDrawer();
        });
      }
      if (editCopyAgentBtn) {
        editCopyAgentBtn.addEventListener("click", () => {
          const list = getTargetEditsForExport();
          if (!list.length) {
            showToast("복사할 편집 기록이 없습니다.");
            return;
          }
          const mode = (editExportModeSel && editExportModeSel.value) || "combo";
          copyText(
            formatEditsForAgent(list, mode),
            "편집 로그 " + list.length + "건을 에이전트 지시 패킷으로 복사했습니다 ✓"
          );
        });
      }
      if (editDownloadJsonBtn) {
        editDownloadJsonBtn.addEventListener("click", () => {
          const list = getTargetEditsForExport();
          if (!list.length) {
            showToast("내보낼 편집 기록이 없습니다.");
            return;
          }
          const mode = (editExportModeSel && editExportModeSel.value) || "combo";
          downloadEditsJson(list, mode);
        });
      }
      if (editOpenSheetBtn) {
        editOpenSheetBtn.addEventListener("click", (e) => {
          if (editOpenSheetBtn.getAttribute("href")) return;
          e.preventDefault();
          syncReviewChrome({ showConfig: true });
          showToast("비밀키로 시트를 연결하면 편집로그 시트가 자동 연결됩니다.");
        });
      }
      if ($("#edit-bar-open-queue")) {
        $("#edit-bar-open-queue").addEventListener("click", () => openReviewDrawer("edits"));
      }
      if ($("#edit-bar-copy-agent")) {
        $("#edit-bar-copy-agent").addEventListener("click", () => {
          const list = getTargetEditsForExport();
          if (!list.length) {
            showToast("아직 기록된 편집이 없습니다. 문단을 클릭해 수정해 보세요.");
            return;
          }
          const mode = (editExportModeSel && editExportModeSel.value) || "combo";
          copyText(
            formatEditsForAgent(list, mode),
            "편집 로그 " + list.length + "건을 에이전트 지시 패킷으로 복사했습니다 ✓"
          );
        });
      }
      if ($("#edit-bar-exit")) {
        $("#edit-bar-exit").addEventListener("click", () => setEditMode(false));
      }
      if (editInlinePopover) {
        editInlinePopover.addEventListener("click", (e) => {
          if (e.target === editInlinePopover) closeInlineEditor();
        });
      }

      document.addEventListener("click", (e) => {
        // Edit Mode inline block click handler
        if (editState.editMode) {
          const clickedBlock = e.target.closest(FEEDBACK_BLOCK_SELECTOR);
          if (
            clickedBlock &&
            !e.target.closest(".fn-trigger, .ed-editor-card, #edit-inline-popover, #edit-mode-bar, .side-drawer, .hl-sel-bar, .hl-viewer, .hl-composer")
          ) {
            const curSel = window.getSelection ? window.getSelection() : null;
            if (!curSel || curSel.isCollapsed || !curSel.toString().trim()) {
              e.preventDefault();
              e.stopPropagation();
              openInlineEditor(clickedBlock);
              return;
            }
          }
        }

        const pushAllBtn = e.target.closest("[data-edit-push-all]");
        if (pushAllBtn) {
          pushAllUnsyncedEdits();
          return;
        }
        const openAuthBtn = e.target.closest("[data-edit-open-auth]");
        if (openAuthBtn) {
          syncReviewChrome({ showConfig: true });
          if (reviewKeyInput) reviewKeyInput.focus();
          return;
        }
        const jumpEditBtn = e.target.closest("[data-jump-edit]");
        if (jumpEditBtn) {
          const rec = editState.edits.find((x) => x.id === jumpEditBtn.dataset.jumpEdit);
          if (rec) jumpToEdit(rec, false);
          return;
        }
        const reeditBtn = e.target.closest("[data-reedit-id]");
        if (reeditBtn) {
          const rec = editState.edits.find((x) => x.id === reeditBtn.dataset.reeditId);
          if (rec) jumpToEdit(rec, true);
          return;
        }
        const copySingleEditBtn = e.target.closest("[data-copy-single-edit]");
        if (copySingleEditBtn) {
          const rec = editState.edits.find((x) => x.id === copySingleEditBtn.dataset.copySingleEdit);
          if (rec) {
            const mode = (editExportModeSel && editExportModeSel.value) || "combo";
            copyText(formatEditsForAgent([rec], mode), "선택한 편집 1건을 에이전트 지시 패킷으로 복사했습니다.");
          }
          return;
        }
        const delEditBtn = e.target.closest("[data-delete-edit]");
        if (delEditBtn) {
          deleteEditRecord(delEditBtn.dataset.deleteEdit);
          return;
        }

        const mark = e.target.closest("mark.hl-mark, mark.hl-review-mark");
        if (mark) {
          const curSel = window.getSelection ? window.getSelection() : null;
          if (curSel && !curSel.isCollapsed && curSel.toString().trim().length > 0) return;
          e.stopPropagation();
          openHlViewer(mark);
          return;
        }
        const delBtn = e.target.closest("[data-delete-local]");
        if (delBtn) {
          const id = delBtn.dataset.deleteLocal;
          fbState.localNotes = fbState.localNotes.filter((n) => n.id !== id);
          saveLocalNotes();
          closeHlViewer();
          renderVisibleHighlights();
          renderNotesDrawer();
          showToast("내 메모에서 삭제했습니다.");
          return;
        }
        const retryBtn = e.target.closest("[data-retry-local]");
        if (retryBtn) {
          const note = fbState.localNotes.find((n) => n.id === retryBtn.dataset.retryLocal);
          if (note) sendNoteToServer(note);
          return;
        }
        const jumpLocal = e.target.closest("[data-jump-local]");
        if (jumpLocal) {
          const note = fbState.localNotes.find((n) => n.id === jumpLocal.dataset.jumpLocal);
          if (note) { notesDrawer.hidden = true; jumpToNote(note); }
          return;
        }
        const jumpReview = e.target.closest("[data-jump-review]");
        if (jumpReview) {
          const note = fbState.reviewNotes.find((n) => n.id === jumpReview.dataset.jumpReview);
          if (note) { jumpToNote(note); }
          return;
        }
        const copySingle = e.target.closest("[data-copy-single-review]");
        if (copySingle) {
          const note = fbState.reviewNotes.find((n) => n.id === copySingle.dataset.copySingleReview);
          if (note) copyText(formatNotesAsMarkdown([note]), "선택한 피드백을 복사했습니다.");
          return;
        }
        if (!hlViewer.hidden && !e.target.closest("#hl-viewer")) {
          closeHlViewer();
        }
      });

      document.addEventListener("change", (e) => {
        const stSel = e.target.closest("[data-review-status-id]");
        if (stSel) {
          updateRemoteReviewStatus(stSel.dataset.reviewStatusId, stSel.value);
          return;
        }
        const edStSel = e.target.closest("[data-edit-status-id]");
        if (edStSel) {
          updateEditStatus(edStSel.dataset.editStatusId, edStSel.value);
          return;
        }
        const edChk = e.target.closest("[data-edit-select]");
        if (edChk) {
          const id = edChk.dataset.editSelect;
          if (edChk.checked) editState.selectedIds.add(id);
          else editState.selectedIds.delete(id);
          renderEditDrawer();
        }
      });

      document.addEventListener("keydown", (e) => {
        if (e.altKey && e.shiftKey && e.key.toLowerCase() === "r") {
          e.preventDefault();
          if (reviewDrawer.hidden) openReviewDrawer();
          else closeReviewDrawer();
          return;
        }
        if (e.altKey && e.shiftKey && e.key.toLowerCase() === "e") {
          e.preventDefault();
          setEditMode(!editState.editMode);
          return;
        }
        if (e.key === "Escape") {
          if (editState.editingPid) {
            closeInlineEditor();
            return;
          }
          closeComposer();
          closeHlViewer();
          hideSelBar();
          notesDrawer.hidden = true;
          closeReviewDrawer();
        }
      });

      loadLocalNotes();
      loadLocalEdits();
      loadReviewPrefs();
      let isReviewUrl = false;
      try { isReviewUrl = new URLSearchParams(location.search).get("review") === "1"; } catch (_) {}
      let hasSessionReviewKey = false;
      try { hasSessionReviewKey = Boolean(sessionStorage.getItem(REVIEW_KEY_SESSION)); } catch (_) {}
      if (isReviewUrl || hasSessionReviewKey || editState.edits.length > 0) {
        if (isReviewUrl || hasSessionReviewKey) fbState.reviewUnlocked = true;
        reviewDrawer.hidden = true;
        reviewEndpointInput.value = getFeedbackEndpoint();
        try {
          reviewKeyInput.value = sessionStorage.getItem(REVIEW_KEY_SESSION) || "";
        } catch (_) {}
        syncReviewChrome({ showConfig: false });
        renderEditDrawer();
        updateReviewFab();
        if (reviewEndpointInput.value && reviewKeyInput.value) {
          loadAuthorReviewNotes({ silent: true });
        }
      }
  `;

  const html = `<!DOCTYPE html>
<html lang="ko" data-theme="light" data-font="sans" data-size="md">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>게임 기획자, 보드게임을 출시하다 — 공솔</title>
  <meta name="description" content="15년 차 게임 기획자 공솔의 〈도그파이트: 1917〉 보드게임 제작기.">
  <meta name="author" content="공솔">
  <meta name="theme-color" content="#FAF9F7" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#141518" media="(prefers-color-scheme: dark)">
  <meta property="og:type" content="book">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:site_name" content="게임 기획자, 보드게임을 출시하다">
  <meta property="og:title" content="게임 기획자, 보드게임을 출시하다 — 공솔">
  <meta property="og:description" content="15년 차 게임 기획자 공솔의 〈도그파이트: 1917〉 보드게임 제작기. 코리아보드게임즈 공모전 우수작 · 월간 판매율 3위 · 슈필 에센 출품 · 5개 언어 출시.">
  <meta property="og:url" content="https://kongsol-83.github.io/E-Book/">
  ${HIDE_RETAIL ? "" : '<meta property="og:image" content="https://kongsol-83.github.io/E-Book/assets/retail-global-5editions.jpg">'}
  <meta name="twitter:card" content="${HIDE_RETAIL ? "summary" : "summary_large_image"}">
  <meta name="twitter:title" content="게임 기획자, 보드게임을 출시하다 — 공솔">
  <meta name="twitter:description" content="15년 차 게임 기획자 공솔의 〈도그파이트: 1917〉 보드게임 제작기. 코리아보드게임즈 공모전 우수작 · 월간 판매율 3위 · 슈필 에센 출품 · 5개 언어 출시.">
  ${HIDE_RETAIL ? "" : '<meta name="twitter:image" content="https://kongsol-83.github.io/E-Book/assets/retail-global-5editions.jpg">'}
  <link rel="canonical" href="https://kongsol-83.github.io/E-Book/">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%23111827'/%3E%3Cpolygon points='32,9 51,20 51,44 32,55 13,44 13,20' fill='none' stroke='%23D94E34' stroke-width='3'/%3E%3Cpath d='M32 18 L45 36 L35 34 L32 45 L29 34 L19 36 Z' fill='%23FAF9F7'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/sun-typeface/SUIT@2/fonts/static/woff2/SUIT.css">
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
  <style>
    /* =========================================================================
       게임 기획자, 보드게임을 출시하다 — Modern Sans-Serif Editorial Design System
       ========================================================================= */
    :root,
    html[data-theme="light"] {
      --bg: #FAF9F7;
      --bg-low: #F3F2EE;
      --bg-card: #FFFFFF;
      --bg-container: #EAE8E3;
      --bg-high: #E2DFD9;
      --ink: #141619;
      --ink-body: #23262B;
      --ink-muted: #5A606A;
      --primary: #111827;
      --primary-hover: #273244;
      --on-primary: #FFFFFF;
      --accent: #D94E34;
      --accent-ink: #B33A22;
      --accent-soft: #FDECE8;
      --border: #DCD9D2;
      --border-soft: #EAE7E1;
      --shadow-ambient: 0 12px 32px rgba(17, 24, 39, 0.08), 0 2px 6px rgba(17, 24, 39, 0.04);
      --svg-ink: #1F2937;
      --quote-bg: rgba(17, 24, 39, 0.032);
      --hl-bg: rgba(245, 188, 66, 0.30);
      --hl-bg-hover: rgba(245, 188, 66, 0.50);
      --hl-border: #D99616;
      --hl-review-bg: rgba(59, 130, 246, 0.20);
      --hl-review-hover: rgba(59, 130, 246, 0.34);
      --hl-review-border: #2563EB;
      /* Unified Analog Book Desk & Spread Paper Tokens */
      --desk-bg: #E5E7E3;
      --paper-bg: #FAF9F5;
      --paper-edge: #EAE7DF;
      --paper-border: rgba(19, 49, 40, 0.14);
      --paper-rule: rgba(19, 49, 40, 0.12);
      --paper-accent: #133128;
      --paper-brass: #B58E4C;
      --paper-shadow: 0 28px 64px -20px rgba(18, 26, 22, 0.28), 0 6px 18px -6px rgba(18, 26, 22, 0.12);
      --gutter-shadow: linear-gradient(90deg, transparent 0%, rgba(18, 26, 22, 0.04) 24%, rgba(18, 26, 22, 0.11) 48%, rgba(255, 255, 255, 0.35) 51%, rgba(18, 26, 22, 0.05) 74%, transparent 100%);
    }

    html[data-theme="sepia"] {
      --bg: #F3E9D2;
      --bg-low: #EADDC0;
      --bg-card: #F8F1E1;
      --bg-container: #E2D2B0;
      --bg-high: #D9C69E;
      --ink: #3A2B1C;
      --ink-body: #3E2E1E;
      --ink-muted: #66523C;
      --primary: #632312;
      --primary-hover: #7E2B17;
      --on-primary: #FDF9F1;
      --accent: #9E422C;
      --accent-ink: #7E2B17;
      --accent-soft: #E8D2BE;
      --border: #CBB791;
      --border-soft: #D9C8A6;
      --shadow-ambient: 0 12px 32px rgba(58, 43, 28, 0.12), 0 2px 6px rgba(58, 43, 28, 0.06);
      --svg-ink: #66523C;
      --quote-bg: rgba(126, 43, 23, 0.045);
      --hl-bg: rgba(217, 146, 38, 0.26);
      --hl-bg-hover: rgba(217, 146, 38, 0.44);
      --hl-border: #B37212;
      --hl-review-bg: rgba(37, 99, 235, 0.16);
      --hl-review-hover: rgba(37, 99, 235, 0.28);
      --hl-review-border: #2563EB;
      --desk-bg: #E5DCC9;
      --paper-bg: #F6EFE0;
      --paper-edge: #E9DEC6;
      --paper-border: rgba(99, 35, 18, 0.16);
      --paper-rule: rgba(99, 35, 18, 0.13);
      --paper-accent: #632312;
      --paper-brass: #9E422C;
      --paper-shadow: 0 28px 64px -20px rgba(58, 43, 28, 0.28), 0 6px 18px -6px rgba(58, 43, 28, 0.14);
      --gutter-shadow: linear-gradient(90deg, transparent 0%, rgba(58, 43, 28, 0.05) 24%, rgba(58, 43, 28, 0.12) 48%, rgba(255, 250, 240, 0.28) 51%, rgba(58, 43, 28, 0.06) 74%, transparent 100%);
    }

    html[data-theme="dark"] {
      color-scheme: dark;
      --bg: #14130F;
      --bg-low: #1C1C17;
      --bg-card: #20201B;
      --bg-container: #282722;
      --bg-high: #32312B;
      --ink: #E6E2DA;
      --ink-body: #DCD7CE;
      --ink-muted: #A9A69D;
      --primary: #B0C7F1;
      --primary-hover: #D5E3FF;
      --on-primary: #141C2B;
      --accent: #E28772;
      --accent-ink: #FFB4A3;
      --accent-soft: #3D221B;
      --border: #3B3A33;
      --border-soft: #2B2A24;
      --shadow-ambient: 0 14px 36px rgba(0, 0, 0, 0.45), 0 2px 8px rgba(0, 0, 0, 0.3);
      --svg-ink: #8FA8D6;
      --quote-bg: rgba(176, 199, 241, 0.05);
      --hl-bg: rgba(245, 188, 66, 0.24);
      --hl-bg-hover: rgba(245, 188, 66, 0.40);
      --hl-border: #E5B44C;
      --hl-review-bg: rgba(96, 165, 250, 0.22);
      --hl-review-hover: rgba(96, 165, 250, 0.36);
      --hl-review-border: #60A5FA;
      --desk-bg: #0E1015;
      --paper-bg: #171A21;
      --paper-edge: #111319;
      --paper-border: rgba(246, 244, 238, 0.11);
      --paper-rule: rgba(246, 244, 238, 0.10);
      --paper-accent: #B0C7F1;
      --paper-brass: #7EA6E0;
      --paper-shadow: 0 34px 72px -18px rgba(0, 0, 0, 0.72), 0 8px 22px -6px rgba(0, 0, 0, 0.45);
      --gutter-shadow: linear-gradient(90deg, transparent 0%, rgba(0, 0, 0, 0.20) 26%, rgba(0, 0, 0, 0.48) 49%, rgba(255, 255, 255, 0.05) 52%, rgba(0, 0, 0, 0.18) 76%, transparent 100%);
    }

    :root {
      --font-prose: "Pretendard Variable", "Pretendard", "SUIT", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
      --font-display: "SUIT", "Pretendard Variable", "Pretendard", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
      --font-ui: "Pretendard Variable", "Pretendard", "SUIT", "Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif;
      --font-mono: "Space Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
      --sidebar-w: 292px;
      --topbar-h: 58px;
    }

    html[data-size="sm"] { --prose-size: 15.5px; --prose-lh: 1.82; }
    html[data-size="md"] { --prose-size: 17px; --prose-lh: 1.86; }
    html[data-size="lg"] { --prose-size: 19px; --prose-lh: 1.88; }
    html[data-size="xl"] { --prose-size: 21px; --prose-lh: 1.90; }

    *, *::before, *::after { box-sizing: border-box; }

    html {
      scroll-behavior: smooth;
      background: var(--bg);
      color: var(--ink);
      overflow-x: clip;
    }

    body {
      margin: 0;
      font-family: var(--font-ui);
      background: var(--bg);
      color: var(--ink);
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
      transition: background-color 160ms ease-out, color 160ms ease-out;
      min-height: 100vh;
      overflow-x: clip;
    }

    @media (pointer: coarse) {
      html, body {
        overscroll-behavior-y: contain;
      }
    }

    [hidden] { display: none !important; }

    button {
      font: inherit;
      color: inherit;
      background: none;
      border: none;
      cursor: pointer;
      touch-action: manipulation;
    }

    button:focus-visible, a:focus-visible, input:focus-visible, [role="button"]:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    .mono-label {
      font-family: var(--font-mono);
      font-size: 12px;
      line-height: 1.35;
      letter-spacing: 0.04em;
      font-variant-numeric: tabular-nums;
    }
    .accent-text { color: var(--accent-ink); }
    .muted-text { color: var(--ink-muted); }

    /* Reading Progress Bar */
    .progress-track {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: var(--border-soft);
      z-index: 60;
    }
    .progress-fill {
      height: 100%;
      width: 0%;
      background: var(--accent);
      transition: width 120ms ease-out;
    }

    /* Sticky Top Editorial Header */
    .topbar {
      position: -webkit-sticky;
      position: sticky;
      top: 3px;
      z-index: 50;
      height: var(--topbar-h);
      background: var(--bg);
      background: color-mix(in srgb, var(--bg) 94%, transparent);
      -webkit-backdrop-filter: blur(8px);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      transition: background-color 160ms ease-out, border-color 160ms ease-out;
    }
    .topbar-inner {
      max-width: 1360px;
      height: 100%;
      margin: 0 auto;
      padding: 0 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .topbar-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .icon-btn {
      width: 36px;
      height: 36px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-low);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: background-color 150ms ease-out, border-color 150ms ease-out;
    }
    .icon-btn:hover { background: var(--bg-container); }
    .brand-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px 6px;
      border-radius: 6px;
      white-space: nowrap;
      min-width: 0;
      overflow: hidden;
    }
    .brand-title {
      font-family: var(--font-display);
      font-size: 15px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--primary);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .topbar-nav {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }
    .nav-tab {
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 500;
      color: var(--ink-muted);
      white-space: nowrap;
      flex-shrink: 0;
      transition: background-color 150ms ease-out, color 150ms ease-out;
    }
    .nav-tab:hover { color: var(--primary); background: var(--bg-low); }
    .nav-tab[aria-current="page"] {
      color: var(--primary);
      background: var(--bg-container);
      font-weight: 600;
    }

    .topbar-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .pill-group {
      display: inline-flex;
      align-items: center;
      padding: 3px;
      border-radius: 999px;
      background: var(--bg-container);
      border: 1px solid var(--border);
      gap: 2px;
    }
    .pill-btn {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 500;
      color: var(--ink-muted);
      transition: background-color 150ms ease-out, color 150ms ease-out;
    }
    .pill-btn:hover { color: var(--ink); }
    .pill-btn[aria-pressed="true"] {
      background: var(--primary);
      color: var(--on-primary);
    }
    .ctrl-mini {
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-low);
      font-size: 12px;
      font-weight: 500;
      color: var(--ink);
      transition: background-color 150ms ease-out;
    }
    .ctrl-mini:hover { background: var(--bg-container); }

    /* Active Reading Path Ribbon */
    .path-ribbon {
      background: var(--bg-low);
      border-bottom: 1px solid var(--border);
      padding: 10px 20px;
    }
    .path-ribbon-inner {
      max-width: 1180px;
      margin: 0 auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .path-ribbon-steps {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .path-step-pill {
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-card);
      font-size: 12px;
      color: var(--ink-muted);
      transition: all 140ms ease-out;
    }
    .path-step-pill:hover { border-color: var(--primary); color: var(--primary); }
    .path-step-pill.is-active {
      background: var(--accent);
      border-color: var(--accent);
      color: #FFFFFF;
      font-weight: 600;
    }
    .path-clear-btn {
      font-size: 12px;
      color: var(--accent-ink);
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--bg-card);
    }
    .path-clear-btn:hover { background: var(--accent-soft); }

    /* =========================================================================
       VIEW 1: ANALOG BOOK JACKET SPREAD (Shingukpan 152x225mm · A-2 Light / A-3 Dark)
       ========================================================================= */
    .cover-view {
      --bk-desk: #E5E7E3;
      --bk-cover-bg: #F8F7F3;
      --bk-cover-ink: #133128;
      --bk-cover-muted: #4D6059;
      --bk-spine-bg: #133128;
      --bk-spine-ink: #F5F2EA;
      --bk-spine-author: #D2B275;
      --bk-flap-bg: #F3F1EB;
      --bk-flap-ink: #182721;
      --bk-flap-muted: #55645E;
      --bk-flap-border: rgba(19, 49, 40, 0.14);
      --bk-flap-kicker: #133128;
      --bk-accent: #B58E4C;
      --bk-art-bg: #ECECE5;
      --bk-art-border: rgba(19, 49, 40, 0.18);
      --bk-art-ink: #3D554C;
      --bk-obi-bg: #133128;
      --bk-obi-ink: #FAF8F2;
      --bk-obi-sub: rgba(250, 248, 242, 0.8);
      --bk-obi-dot: #D2B275;
      --bk-obi-spine: #D2B275;
      --bk-obi-div: rgba(255, 255, 255, 0.14);
      --bk-shadow: 0 32px 68px -22px rgba(18, 26, 22, 0.32), 0 8px 20px -6px rgba(18, 26, 22, 0.14);

      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      overflow-x: clip;
      background: var(--bk-desk);
      padding: 34px 24px 64px;
      min-height: calc(100vh - var(--topbar-h) - 3px);
      gap: 24px;
    }
    html[data-theme="sepia"] .cover-view {
      --bk-desk: #E7DFCE;
      --bk-cover-bg: #F7F2E6;
      --bk-flap-bg: #F1EADA;
      --bk-art-bg: #EAE2D0;
    }
    html[data-theme="dark"] .cover-view {
      --bk-desk: #0E1015;
      --bk-cover-bg: #14171E;
      --bk-cover-ink: #F6F4EE;
      --bk-cover-muted: rgba(246, 244, 238, 0.72);
      --bk-spine-bg: #0C0E14;
      --bk-spine-ink: #F6F4EE;
      --bk-spine-author: #93B4E8;
      --bk-flap-bg: #1A1F2B;
      --bk-flap-ink: #EDEBE5;
      --bk-flap-muted: rgba(237, 235, 229, 0.68);
      --bk-flap-border: rgba(246, 244, 238, 0.14);
      --bk-flap-kicker: #93B4E8;
      --bk-accent: #7EA6E0;
      --bk-art-bg: #1B202B;
      --bk-art-border: rgba(246, 244, 238, 0.22);
      --bk-art-ink: rgba(246, 244, 238, 0.76);
      --bk-obi-bg: #1E3E6E;
      --bk-obi-ink: #FFFFFF;
      --bk-obi-sub: rgba(255, 255, 255, 0.82);
      --bk-obi-dot: #9EC2F7;
      --bk-obi-spine: #C6DCFF;
      --bk-obi-div: rgba(255, 255, 255, 0.16);
      --bk-shadow: 0 36px 76px -18px rgba(0, 0, 0, 0.72), 0 10px 24px -6px rgba(0, 0, 0, 0.48);
    }

    .book-spread-wrap {
      width: 100%;
      max-width: 1180px;
      min-width: 0;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 22px;
    }

    /* Full Physical Jacket Spread: Back (152) + Spine (18) + Front (152) + Front Flap (94) */
    .book-spread {
      display: grid;
      grid-template-columns: minmax(0, 152fr) 46px minmax(0, 152fr) minmax(0, 96fr);
      width: 100%;
      min-width: 0;
      min-height: 628px;
      position: relative;
      box-shadow: var(--bk-shadow);
      font-family: "SUIT", var(--font-ui);
    }

    .bk-panel {
      position: relative;
      min-width: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .bk-back  { background: var(--bk-cover-bg); color: var(--bk-cover-ink); }
    .bk-spine { background: var(--bk-spine-bg); color: var(--bk-spine-ink); }
    .bk-front { background: var(--bk-cover-bg); color: var(--bk-cover-ink); }
    .bk-flap  { background: var(--bk-flap-bg);  color: var(--bk-flap-ink); }

    /* Physical Fold / Crease Shading */
    .bk-back::after {
      content: "";
      position: absolute;
      inset: 0 0 0 auto;
      width: 16px;
      background: linear-gradient(270deg, rgba(0, 0, 0, 0.14), transparent);
      pointer-events: none;
      z-index: 25;
    }
    .bk-spine::before {
      content: "";
      position: absolute;
      inset: 0 auto 0 0;
      width: 6px;
      background: linear-gradient(90deg, rgba(0, 0, 0, 0.24), transparent);
      pointer-events: none;
      z-index: 25;
    }
    .bk-spine::after {
      content: "";
      position: absolute;
      inset: 0 0 0 auto;
      width: 6px;
      background: linear-gradient(270deg, rgba(0, 0, 0, 0.24), transparent);
      pointer-events: none;
      z-index: 25;
    }
    .bk-front::before {
      content: "";
      position: absolute;
      inset: 0 auto 0 0;
      width: 16px;
      background: linear-gradient(90deg, rgba(0, 0, 0, 0.13), rgba(255, 255, 255, 0.05) 36%, transparent);
      pointer-events: none;
      z-index: 25;
    }
    .bk-front::after {
      content: "";
      position: absolute;
      inset: 0 0 0 auto;
      width: 10px;
      background: linear-gradient(270deg, rgba(0, 0, 0, 0.1), transparent);
      pointer-events: none;
      z-index: 25;
    }
    .bk-flap::before {
      content: "";
      position: absolute;
      inset: 0 auto 0 0;
      width: 14px;
      background: linear-gradient(90deg, rgba(0, 0, 0, 0.12), transparent);
      pointer-events: none;
      z-index: 25;
    }

    /* Spine */
    .bk-spine-inner {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding: 46px 0 24px;
    }
    .bk-spine-title {
      writing-mode: vertical-rl;
      font-family: var(--font-display);
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.1em;
      white-space: nowrap;
    }

    /* Panel Content Areas (above Obi) */
    .bk-back-main {
      flex: 1;
      padding: 46px 36px 32px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 24px;
    }
    .bk-front-main {
      flex: 1;
      padding: 46px 36px 26px 42px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 24px;
    }
    .bk-flap-main {
      flex: 1;
      padding: 46px 26px 30px 30px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 18px;
    }

    /* Front Cover Typography & Illustration Area (Bestseller Editorial Proportions) */
    .bk-title-block {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .bk-h1 {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(27px, 2.45vw, 33px);
      font-weight: 700;
      line-height: 1.28;
      letter-spacing: -0.04em;
      color: var(--bk-cover-ink);
      word-break: keep-all;
    }
    .bk-h1-lead {
      display: block;
      font-size: 0.78em;
      font-weight: 500;
      letter-spacing: -0.025em;
      margin-bottom: 4px;
      opacity: 0.86;
    }
    .bk-comma {
      font-size: 0.82em;
      opacity: 0.45;
      margin-left: 1px;
    }
    .bk-sub {
      margin: 0;
      font-size: 13px;
      font-weight: 400;
      line-height: 1.5;
      letter-spacing: -0.01em;
      color: var(--bk-cover-muted);
      word-break: keep-all;
    }
    .bk-author-inline {
      margin: 0;
      align-self: flex-end;
      text-align: right;
      font-size: 12.5px;
      font-weight: 500;
      line-height: 1.4;
      letter-spacing: 0.14em;
      color: var(--bk-cover-ink);
      opacity: 0.84;
      white-space: nowrap;
    }

    /* Quiet Reserved Illustration Area (124x85mm ratio) */
    .bk-art-space {
      width: 100%;
      aspect-ratio: 124 / 85;
      background: var(--bk-art-bg);
      color: var(--bk-art-ink);
      border: 1px solid var(--bk-art-border);
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 16px;
    }
    .bk-crop {
      position: absolute;
      width: 9px;
      height: 9px;
      pointer-events: none;
      color: var(--bk-accent);
      opacity: 0.75;
    }
    .bk-crop.tl { top: -1px; left: -1px; border-top: 1px solid currentColor; border-left: 1px solid currentColor; }
    .bk-crop.tr { top: -1px; right: -1px; border-top: 1px solid currentColor; border-right: 1px solid currentColor; }
    .bk-crop.bl { bottom: -1px; left: -1px; border-bottom: 1px solid currentColor; border-left: 1px solid currentColor; }
    .bk-crop.br { bottom: -1px; right: -1px; border-bottom: 1px solid currentColor; border-right: 1px solid currentColor; }
    .bk-art-dim {
      font-size: 10.5px;
      font-weight: 400;
      letter-spacing: 0.04em;
      opacity: 0.52;
    }

    /* Back Cover Copy & 5-Language Real Box Strip */
    .bk-pull {
      margin: 0 0 20px;
      font-family: var(--font-display);
      font-size: 14.5px;
      font-weight: 600;
      line-height: 1.68;
      letter-spacing: -0.02em;
      color: var(--bk-cover-ink);
      padding-left: 13px;
      border-left: 2px solid var(--bk-accent);
      word-break: keep-all;
    }
    .bk-prose {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .bk-prose p {
      margin: 0;
      font-size: 12.2px;
      line-height: 1.86;
      color: var(--bk-cover-muted);
      word-break: keep-all;
    }

    .bk-ed-strip {
      width: 100%;
      padding-top: 20px;
      border-top: 1px solid var(--bk-flap-border);
    }
    .bk-ed-head {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      font-size: 10.5px;
      font-weight: 700;
      color: var(--bk-cover-ink);
      margin-bottom: 10px;
    }
    .bk-ed-sub {
      font-weight: 500;
      color: var(--bk-cover-muted);
    }
    .bk-ed-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
    }
    .bk-ed-item {
      margin: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      min-width: 0;
    }
    .bk-ed-thumb {
      width: 100%;
      aspect-ratio: 1 / 1.36;
      overflow: hidden;
      border-radius: 2px;
      background: #1B1F27;
      box-shadow: 0 3px 8px rgba(0, 0, 0, 0.22);
      cursor: zoom-in;
      transition: transform 150ms ease-out, box-shadow 150ms ease-out;
    }
    .bk-ed-thumb:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.28);
    }
    .bk-ed-thumb img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      display: block;
    }
    .bk-ed-lang {
      font-size: 9.5px;
      font-weight: 500;
      color: var(--bk-cover-muted);
      text-align: center;
    }

    /* Front Flap (Analog Book Author Bio) */
    .bk-flap-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--bk-flap-border);
      margin-bottom: 16px;
    }
    .bk-flap-kicker {
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: var(--bk-flap-kicker);
      margin-bottom: 4px;
    }
    .bk-flap-name {
      margin: 0;
      font-family: var(--font-display);
      font-size: 19px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--bk-flap-ink);
    }
    .bk-flap-name span {
      font-size: 11.5px;
      font-weight: 500;
      color: var(--bk-flap-muted);
      margin-left: 3px;
    }
    .bk-portrait-slot {
      width: 54px;
      height: 68px;
      background: rgba(15, 23, 42, 0.045);
      border: 1px dashed rgba(15, 23, 42, 0.24);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9.5px;
      color: var(--bk-flap-muted);
      text-align: center;
      line-height: 1.35;
      flex-shrink: 0;
    }
    .bk-flap-prose {
      display: flex;
      flex-direction: column;
      gap: 11px;
    }
    .bk-flap-prose p {
      margin: 0;
      font-size: 11.6px;
      line-height: 1.86;
      color: var(--bk-flap-ink);
      opacity: 0.92;
      word-break: keep-all;
    }
    .bk-flap-foot {
      font-size: 10px;
      line-height: 1.65;
      color: var(--bk-flap-muted);
      padding-top: 13px;
      border-top: 1px solid var(--bk-flap-border);
    }

    /* Integrated Physical Paper Obi across Back + Spine + Front */
    .bk-obi {
      background: var(--bk-obi-bg);
      color: var(--bk-obi-ink);
      min-height: 104px;
      border-top: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.14);
      position: relative;
      z-index: 18;
    }
    .bk-obi-front {
      padding: 18px 32px 18px 38px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 5px;
    }
    .bk-obi-top {
      font-size: 12.6px;
      font-weight: 700;
      line-height: 1.48;
      color: var(--bk-obi-ink);
      letter-spacing: -0.015em;
      word-break: keep-all;
    }
    .bk-obi-bot {
      font-size: 11.4px;
      line-height: 1.5;
      color: var(--bk-obi-sub);
      word-break: keep-all;
    }
    .bk-obi-dot { color: var(--bk-obi-dot); margin: 0 4px; }
    .bk-obi-spine {
      display: flex;
      align-items: center;
      justify-content: center;
      writing-mode: vertical-rl;
      font-size: 10.5px;
      font-weight: 600;
      letter-spacing: 0.16em;
      color: var(--bk-obi-spine);
      border-left: 1px solid var(--bk-obi-div);
      border-right: 1px solid var(--bk-obi-div);
    }
    .bk-obi-back {
      padding: 16px 34px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .bk-obi-back-copy {
      font-size: 11.2px;
      line-height: 1.62;
      color: var(--bk-obi-sub);
      word-break: keep-all;
    }
    .bk-obi-back-copy strong {
      display: block;
      color: var(--bk-obi-ink);
      font-weight: 700;
      margin-bottom: 2px;
    }
    .bk-barcode {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 3px;
      flex-shrink: 0;
    }
    .bk-barcode-bars {
      display: flex;
      align-items: stretch;
      gap: 1.5px;
      height: 26px;
      padding: 3px 6px;
      background: #FFFFFF;
      border-radius: 1px;
    }
    .bk-barcode-bars span { display: block; background: #14171E; }
    .bk-barcode-num {
      font-family: var(--font-mono);
      font-size: 9.5px;
      color: var(--bk-obi-sub);
    }

    /* Action Bar & Bottom Page-Turn below Book Spread */
    .cover-actions-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding-top: 2px;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 12px 24px;
      border-radius: 6px;
      background: var(--primary);
      color: var(--on-primary);
      font-size: 14px;
      font-weight: 500;
      transition: background-color 150ms ease-out, transform 120ms ease-out;
    }
    .btn-primary:hover { background: var(--primary-hover); }
    .btn-secondary {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      border-radius: 6px;
      background: var(--bg-card);
      color: var(--ink);
      border: 1px solid var(--border);
      font-size: 14px;
      font-weight: 500;
      transition: background-color 150ms ease-out;
    }
    .btn-secondary:hover { background: var(--bg-container); }

    .book-turn-footer {
      width: 100%;
      max-width: 1180px;
      padding: 4px 0 0;
    }
    .book-turn-footer .chapter-footer-nav {
      margin-top: 0;
      padding-top: 0;
      border-top: none;
    }
    .book-turn-cue-wrap {
      width: 100%;
      max-width: 1180px;
    }
    .toc-turn-footer {
      margin-top: 8px;
      padding-top: 28px;
      border-top: 1px solid var(--border);
    }
    .toc-turn-footer .chapter-footer-nav {
      margin-top: 0;
      padding-top: 0;
      border-top: none;
    }

    /* Two-Stage Top/Bottom Stop -> Auto Page-Turn Cue */
    .page-turn-cue {
      width: 100%;
      margin-top: 16px;
      padding: 13px 16px 11px;
      border-radius: 8px;
      border: 1px dashed var(--border);
      background: var(--bg-low);
      color: var(--ink-muted);
      display: flex;
      flex-direction: column;
      gap: 9px;
      text-align: left;
      transition: border-color 180ms ease-out, background-color 180ms ease-out, color 180ms ease-out, transform 160ms ease-out;
    }
    .page-turn-cue-top {
      margin-top: 0;
      margin-bottom: 22px;
      padding: 10px 15px 9px;
    }
    .reader-main > .page-turn-cue {
      max-width: 68ch;
      margin-top: 18px;
    }
    .reader-main > .page-turn-cue-top {
      margin-top: 0;
      margin-bottom: 24px;
    }
    .page-turn-cue:hover {
      border-color: var(--primary);
      color: var(--ink);
    }
    .page-turn-cue.is-stopping {
      border-style: solid;
      border-color: var(--border);
      color: var(--ink);
    }
    .page-turn-cue.is-armed {
      border-style: solid;
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent-ink);
    }
    .page-turn-cue.is-charging {
      border-style: solid;
      border-color: var(--accent);
      background: var(--accent-soft);
      color: var(--accent-ink);
      transform: translateY(-1px);
    }
    .page-turn-cue-top.is-charging {
      transform: translateY(1px);
    }
    .page-turn-cue-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px 14px;
      width: 100%;
    }
    .page-turn-cue-status {
      font-size: 12.5px;
      font-weight: 500;
      line-height: 1.45;
      word-break: keep-all;
    }
    .page-turn-cue.is-armed .page-turn-cue-status,
    .page-turn-cue.is-charging .page-turn-cue-status {
      font-weight: 600;
    }
    .page-turn-cue-target {
      font-family: var(--font-mono);
      font-size: 11.5px;
      font-weight: 700;
      color: var(--primary);
      white-space: nowrap;
      margin-left: auto;
    }
    .page-turn-cue-top .page-turn-cue-target {
      margin-left: 0;
      margin-right: auto;
    }
    .page-turn-cue.is-armed .page-turn-cue-target,
    .page-turn-cue.is-charging .page-turn-cue-target {
      color: var(--accent-ink);
    }
    .page-turn-bar {
      width: 100%;
      height: 3px;
      border-radius: 999px;
      background: var(--border-soft);
      overflow: hidden;
      display: block;
    }
    .page-turn-bar-fill {
      display: block;
      width: 0%;
      height: 100%;
      border-radius: 999px;
      background: var(--accent);
      transition: width 85ms linear;
    }
    .page-turn-cue.is-armed .page-turn-bar-fill {
      min-width: 12%;
      opacity: 0.48;
    }
    .page-turn-cue.is-charging .page-turn-bar-fill {
      opacity: 1;
    }

    @keyframes pageTurnIn {
      from { opacity: 0.72; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes pageTurnBack {
      from { opacity: 0.72; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .reader-main.is-turning-in .chapter-article:not([hidden]) {
      animation: pageTurnIn 220ms cubic-bezier(0.2, 0, 0, 1);
    }
    .reader-main.is-turning-back .chapter-article:not([hidden]),
    .cover-view.is-turning-back .book-sheet {
      animation: pageTurnBack 220ms cubic-bezier(0.2, 0, 0, 1);
    }

    /* =========================================================================
       SHARED ANALOG 2-PAGE SPREAD DESK & BOOK FRAME (COVER + TOC + READER)
       ========================================================================= */
    @keyframes bookPageFade {
      from { opacity: 0.48; }
      to   { opacity: 1; }
    }
    .is-book-page-fade {
      animation: bookPageFade 85ms ease-out;
    }
    .is-book-flip-next,
    .is-book-flip-prev {
      animation: bookPageFade 95ms ease-out;
    }

    html[data-layout="desktop"] .cover-view .book-turn-cue-wrap {
      display: none;
    }
    html[data-layout="desktop"] .cover-view {
      justify-content: center;
      padding: 18px 16px 24px;
      min-height: calc(100dvh - var(--topbar-h) - 3px);
      gap: 0;
    }
    html[data-layout="desktop"] .cover-view .book-spread-wrap {
      max-width: min(1140px, calc(100vw - 124px));
      margin: 0;
    }

    /* Mobile Mode (data-layout="mobile"): Single-column vertical scroll layout across Cover, TOC, Reader */
    html[data-layout="mobile"] .cover-view {
      padding: 20px 16px 48px;
      gap: 18px;
      justify-content: flex-start;
    }
    html[data-layout="mobile"] .cover-view .book-desk-stage {
      flex: 0 0 auto;
    }
    html[data-layout="mobile"] .cover-view .book-edge-btn {
      display: none;
    }
    html[data-layout="mobile"] .cover-view .book-spread-wrap {
      max-width: 480px;
      margin: 0 auto;
    }
    html[data-layout="mobile"] .cover-view .book-spread {
      grid-template-columns: minmax(0, 1fr);
      min-height: auto;
      box-shadow: 0 18px 36px -14px rgba(0, 0, 0, 0.28);
    }
    html[data-layout="mobile"] .cover-view .bk-spine { display: none; }
    html[data-layout="mobile"] .cover-view .bk-front { order: 1; }
    html[data-layout="mobile"] .cover-view .bk-back  { order: 2; border-top: none; }
    html[data-layout="mobile"] .cover-view .bk-flap  { order: 3; border-top: 1px solid var(--bk-flap-border); }
    html[data-layout="mobile"] .cover-view .bk-back::after,
    html[data-layout="mobile"] .cover-view .bk-front::before,
    html[data-layout="mobile"] .cover-view .bk-front::after,
    html[data-layout="mobile"] .cover-view .bk-flap::before { display: none; }
    html[data-layout="mobile"] .cover-view .bk-front-main,
    html[data-layout="mobile"] .cover-view .bk-back-main { padding: 30px 22px 22px; }
    html[data-layout="mobile"] .cover-view .bk-front-main { gap: 20px; }
    html[data-layout="mobile"] .cover-view .bk-author-inline { margin-top: -4px; }
    html[data-layout="mobile"] .cover-view .bk-flap-main { padding: 30px 22px 26px; }
    html[data-layout="mobile"] .cover-view .bk-obi-front { padding: 16px 22px; }
    html[data-layout="mobile"] .cover-view .bk-obi-back { padding: 16px 22px; flex-direction: column; align-items: flex-start; gap: 10px; }
    html[data-layout="mobile"] .cover-view .bk-h1 { font-size: 28px; }
    html[data-layout="mobile"] .cover-view .bk-ed-grid { max-width: 100%; gap: 6px; }
    html[data-layout="mobile"] .cover-view .book-turn-cue-wrap { max-width: 480px; width: 100%; }

    html[data-layout="mobile"] .toc-view {
      padding: 20px 16px 48px;
      justify-content: flex-start;
    }
    html[data-layout="mobile"] .toc-view .book-desk-stage {
      flex: 0 0 auto;
    }
    html[data-layout="mobile"] .toc-view .book-edge-btn,
    html[data-layout="mobile"] .toc-view .book-gutter,
    html[data-layout="mobile"] .toc-view .book-running-head,
    html[data-layout="mobile"] .toc-view .book-running-foot { display: none; }
    html[data-layout="mobile"] .toc-spread-frame {
      width: min(520px, 100%);
      height: auto;
      min-height: auto;
      box-shadow: var(--paper-shadow);
    }
    html[data-layout="mobile"] .toc-spread-body {
      grid-template-columns: minmax(0, 1fr);
      gap: 18px;
      padding: 22px 22px 18px;
    }
    html[data-layout="mobile"] .toc-mobile-foot { display: flex; }

    html[data-layout="mobile"] .reader-shell:not(.is-full-mode) {
      max-width: 100%;
    }
    html[data-layout="mobile"] .reader-shell:not(.is-full-mode) .sidebar {
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      height: 100dvh;
      z-index: 70;
      box-shadow: var(--shadow-ambient);
    }
    html[data-layout="mobile"] .reader-shell:not(.is-full-mode):not(.drawer-open) .sidebar { display: none; }
    html[data-layout="mobile"] .reader-shell:not(.is-full-mode).drawer-open .sidebar { display: flex; }
    html[data-layout="mobile"] .reader-shell:not(.is-full-mode) .reader-main {
      max-width: 580px;
      width: 100%;
      margin: 0 auto;
      padding: 24px 18px 72px;
    }
    html[data-layout="mobile"] .reader-shell:not(.is-full-mode) .compare-grid {
      grid-template-columns: 1fr;
    }
    html[data-layout="mobile"] .reader-shell:not(.is-full-mode) .chapter-footer-nav {
      grid-template-columns: 1fr;
    }
    html[data-layout="mobile"] .reader-shell:not(.is-full-mode) .nav-card-primary {
      text-align: left;
    }

    .book-desk-stage {
      width: 100%;
      flex: 1;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      position: relative;
    }

    .book-edge-btn {
      width: 44px;
      height: min(520px, 68%);
      border-radius: 12px;
      flex-shrink: 0;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: var(--ink-muted);
      background: transparent;
      border: 1px solid transparent;
      opacity: 0.38;
      transition: opacity 140ms ease-out, background-color 140ms ease-out, color 140ms ease-out;
    }
    .book-edge-btn:hover:not(:disabled) {
      opacity: 1;
      background: rgba(128, 128, 128, 0.08);
      color: var(--primary);
    }
    .book-edge-btn:active:not(:disabled) {
      background: rgba(128, 128, 128, 0.14);
    }
    .book-edge-btn:disabled,
    .book-edge-btn.is-spacer {
      opacity: 0;
      pointer-events: none;
      cursor: default;
    }
    .book-edge-chevron {
      font-size: 32px;
      line-height: 1;
      font-weight: 200;
    }

    .book-spread-frame {
      position: relative;
      width: min(1140px, calc(100vw - 132px));
      height: min(716px, calc(100dvh - var(--topbar-h) - 66px));
      min-height: 460px;
      background: var(--paper-bg);
      border: 1px solid var(--paper-border);
      border-radius: 3px;
      box-shadow:
        var(--paper-shadow),
        -4px 0 0 -1px var(--paper-edge),
        -5px 0 0 -1px var(--paper-border),
        4px 0 0 -1px var(--paper-edge),
        5px 0 0 -1px var(--paper-border);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    /* Cool obsidian inner surfaces inside Dark book spread, TOC & mobile mode */
    html[data-theme="dark"] .toc-view,
    html[data-theme="dark"] .reader-shell.is-book-mode:not(.is-full-mode),
    html[data-theme="dark"][data-layout="mobile"] .reader-shell:not(.is-full-mode) {
      --bg: #14171E;
      --bg-low: #1D212B;
      --bg-card: #232834;
      --bg-container: #2A303E;
      --border: rgba(246, 244, 238, 0.13);
      --border-soft: rgba(246, 244, 238, 0.08);
    }
    html[data-theme="dark"][data-layout="mobile"] .reader-shell:not(.is-full-mode) {
      background: var(--bg);
    }

    /* Keep floating pills clear of the open book paper & sidebar drawer */
    body:has(#view-reader.drawer-open) .fab-stack-left {
      opacity: 0;
      pointer-events: none;
    }
    html[data-layout="mobile"] .fab-stack-left {
      bottom: calc(12px + env(safe-area-inset-bottom, 0px));
    }
    html[data-layout="mobile"] .cover-view,
    html[data-layout="mobile"] .toc-view,
    html[data-layout="mobile"] .chapter-article {
      padding-bottom: 72px;
    }
    html[data-layout="mobile"] .part-svg {
      width: 156px;
      height: 156px;
      right: -18px;
      top: -14px;
      opacity: 0.32;
    }
    body.is-book-view .fab-stack-left,
    body.is-book-view .fab-stack {
      bottom: calc(10px + env(safe-area-inset-bottom, 0px));
    }
    body.is-book-view .patch-fab,
    body.is-book-view .notes-fab,
    body.is-book-view .review-fab {
      padding: 6px 11px;
      font-size: 11.5px;
    }

    .book-gutter {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 50%;
      width: 44px;
      transform: translateX(-50%);
      background: var(--gutter-shadow);
      pointer-events: none;
      z-index: 10;
    }

    .book-running-head {
      height: 40px;
      flex-shrink: 0;
      padding: 14px 44px 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 72px;
      align-items: center;
      font-family: "SUIT", var(--font-ui);
      font-size: 11px;
      letter-spacing: 0.02em;
      color: var(--ink-muted);
      opacity: 0.78;
      position: relative;
      z-index: 12;
      user-select: none;
    }
    .book-head-left {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .book-head-right {
      text-align: right;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .book-running-foot {
      height: 44px;
      flex-shrink: 0;
      padding: 0 44px 10px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      font-family: var(--font-mono);
      font-size: 11.5px;
      color: var(--ink-muted);
      position: relative;
      z-index: 12;
      user-select: none;
    }
    .book-page-num-l { text-align: left; font-variant-numeric: tabular-nums; }
    .book-page-num-r { text-align: right; font-variant-numeric: tabular-nums; }
    .book-page-status {
      display: none;
      font-family: var(--font-ui);
      font-size: 11.5px;
      color: var(--ink-muted);
      white-space: nowrap;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .book-mobile-nav-btn {
      display: none;
      align-items: center;
      justify-content: center;
      padding: 5px 10px;
      border-radius: 6px;
      border: 1px solid var(--paper-border);
      background: var(--bg-low);
      font-family: var(--font-ui);
      font-size: 12px;
      font-weight: 500;
      color: var(--ink);
      white-space: nowrap;
    }
    .book-mobile-nav-btn:disabled { opacity: 0.35; cursor: default; }

    /* =========================================================================
       VIEW 2: TABLE OF CONTENTS (ANALOG 2-PAGE SPREAD ON DESK)
       ========================================================================= */
    .toc-view {
      position: relative;
      background: var(--desk-bg);
      min-height: calc(100dvh - var(--topbar-h) - 3px);
      padding: 20px 18px 28px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .toc-spread-frame {
      height: auto;
      min-height: min(670px, calc(100dvh - var(--topbar-h) - 48px));
    }
    .toc-spread-body {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: 72px;
      padding: 18px 44px 16px;
      position: relative;
      z-index: 2;
    }
    .toc-page-col {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }
    .toc-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
      border-bottom: 1.5px solid var(--paper-accent);
      padding-bottom: 12px;
      margin-bottom: 20px;
    }
    .toc-h1 {
      margin: 0;
      font-family: var(--font-display);
      font-size: 25px;
      font-weight: 700;
      letter-spacing: -0.03em;
      color: var(--primary);
    }
    .toc-book-list {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .toc-part-block {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .toc-part-block + .toc-part-block {
      padding-top: 16px;
      border-top: 1px solid var(--paper-rule);
    }
    .toc-part-title {
      margin: 0 0 4px;
      padding: 0 6px;
      font-family: var(--font-display);
      font-size: 14.5px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--paper-accent);
    }
    .toc-part-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .toc-item-btn {
      width: 100%;
      text-align: left;
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 5px;
      border: 1px solid transparent;
      transition: background-color 140ms ease-out, border-color 140ms ease-out;
    }
    .toc-item-btn:hover {
      background: var(--bg-low);
      border-color: var(--border-soft);
    }
    .toc-item-btn.is-current {
      background: var(--bg-low);
      border-color: var(--paper-brass);
    }
    .toc-item-left {
      display: flex;
      align-items: baseline;
      gap: 10px;
      min-width: 0;
    }
    .toc-badge {
      width: 44px;
      flex-shrink: 0;
      font-family: var(--font-display);
      font-size: 12px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--ink-muted);
    }
    .toc-badge.is-word {
      font-family: var(--font-ui);
      font-size: 11px;
      font-weight: 600;
    }
    .toc-item-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 1.45;
      color: var(--ink);
      word-break: keep-all;
    }
    .toc-leader {
      flex: 1;
      min-width: 14px;
      border-bottom: 1px dotted var(--border);
      transform: translateY(-3px);
      opacity: 0.65;
    }
    .toc-item-meta {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-family: var(--font-ui);
      font-size: 11.5px;
      font-variant-numeric: tabular-nums;
      color: var(--ink-muted);
      flex-shrink: 0;
    }
    .toc-mobile-foot {
      display: none;
      width: 100%;
      padding: 14px 20px 18px;
      border-top: 1px solid var(--paper-rule);
      justify-content: space-between;
      gap: 10px;
    }
    .read-dot, .side-read-dot {
      width: 6px;
      height: 6px;
      border-radius: 999px;
      background: transparent;
      flex-shrink: 0;
    }
    .read-dot.is-read, .side-read-dot.is-read {
      background: var(--accent);
    }

    /* =========================================================================
       VIEW 3: READER LAYOUT (BOOK 2-PAGE SPREAD DEFAULT + SCROLL MODE TOGGLE)
       ========================================================================= */
    .reader-shell {
      max-width: 1360px;
      margin: 0 auto;
      display: flex;
      align-items: flex-start;
      min-height: calc(100vh - var(--topbar-h) - 3px);
    }

    /* Scroll / Full-book mode collapses book-spread wrappers cleanly */
    .reader-shell:not(.is-book-mode) .book-desk-stage,
    .reader-shell:not(.is-book-mode) .book-spread-frame,
    .reader-shell:not(.is-book-mode) .book-viewport-wrap,
    .reader-shell:not(.is-book-mode) .book-viewport,
    .reader-shell.is-full-mode .book-desk-stage,
    .reader-shell.is-full-mode .book-spread-frame,
    .reader-shell.is-full-mode .book-viewport-wrap,
    .reader-shell.is-full-mode .book-viewport {
      display: contents;
    }
    .reader-shell:not(.is-book-mode) .book-edge-btn,
    .reader-shell:not(.is-book-mode) .book-gutter,
    .reader-shell:not(.is-book-mode) .book-running-head,
    .reader-shell:not(.is-book-mode) .book-running-foot,
    .reader-shell.is-full-mode .book-edge-btn,
    .reader-shell.is-full-mode .book-gutter,
    .reader-shell.is-full-mode .book-running-head,
    .reader-shell.is-full-mode .book-running-foot {
      display: none !important;
    }

    /* Book 2-Page Spread Mode (Default Reader Experience) */
    .reader-shell.is-book-mode:not(.is-full-mode) {
      max-width: none;
      width: 100%;
      height: calc(100vh - var(--topbar-h) - 3px);
      height: calc(100dvh - var(--topbar-h) - 3px);
      min-height: 0;
      overflow: hidden;
      background: var(--desk-bg);
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .sidebar {
      position: fixed;
      top: 0;
      left: 0;
      height: 100vh;
      height: 100dvh;
      z-index: 70;
      box-shadow: var(--shadow-ambient);
    }
    .reader-shell.is-book-mode:not(.is-full-mode):not(.drawer-open) .sidebar {
      display: none;
    }
    .reader-shell.is-book-mode:not(.is-full-mode).drawer-open .sidebar {
      display: flex;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .reader-main {
      width: 100%;
      height: 100%;
      padding: 16px 16px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .page-turn-cue,
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-sec-nav,
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-footer-nav {
      display: none !important;
    }

    .book-viewport-wrap {
      flex: 1;
      min-height: 0;
      width: 100%;
      padding: 12px 44px 8px;
      display: flex;
    }
    .book-viewport {
      flex: 1;
      min-width: 0;
      min-height: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      position: relative;
    }

    /* Multi-column paged article inside book spread (instant e-book snap, zero horizontal slide) */
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-article {
      display: block;
      width: var(--vp-w, 100%);
      height: var(--vp-h, 100%);
      max-width: none;
      margin: 0;
      padding: 0;
      column-width: var(--col-w, 460px);
      column-count: auto;
      column-gap: var(--col-g, 72px);
      column-fill: auto;
      transform: translate3d(calc(var(--spread-idx, 0) * var(--spread-step, 0) * -1px), 0, 0);
      transition: none;
    }

    /* Book-proportion typography refinements in 2-page spread mode */
    html[data-size="sm"] .reader-shell.is-book-mode:not(.is-full-mode) .chapter-prose { font-size: 14px; line-height: 1.76; }
    html[data-size="md"] .reader-shell.is-book-mode:not(.is-full-mode) .chapter-prose { font-size: 15.3px; line-height: 1.80; }
    html[data-size="lg"] .reader-shell.is-book-mode:not(.is-full-mode) .chapter-prose { font-size: 17px; line-height: 1.82; }
    html[data-size="xl"] .reader-shell.is-book-mode:not(.is-full-mode) .chapter-prose { font-size: 19px; line-height: 1.84; }

    .reader-shell.is-book-mode:not(.is-full-mode) .part-divider {
      height: calc(var(--vp-h, 580px) - 2px);
      margin: 0;
      padding: 28px 20px 24px;
      border: none;
      border-radius: 0;
      background: transparent;
      display: flex;
      flex-direction: column;
      justify-content: center;
      break-inside: avoid;
      break-after: column;
      -webkit-column-break-after: always;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .part-svg {
      opacity: 0.42;
      width: 210px;
      height: 210px;
      right: -14px;
      top: 8px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .part-divider-title {
      font-family: var(--font-display);
      font-size: clamp(23px, 2.3vw, 28px);
      font-weight: 700;
      line-height: 1.3;
      letter-spacing: -0.03em;
      word-break: keep-all;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .part-divider-list {
      margin-top: 14px;
      padding-top: 16px;
      gap: 9px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .part-divider-ch-title {
      font-size: 13.5px;
      line-height: 1.48;
    }

    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-header {
      padding: 2px 0 14px;
      margin-bottom: 18px;
      border-bottom: 1px solid var(--paper-rule);
      gap: 6px;
      break-inside: avoid;
      break-after: avoid;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-num {
      font-size: 22px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-num.is-label {
      font-size: 12px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-h1 {
      font-family: var(--font-display);
      font-size: clamp(20px, 1.9vw, 24px);
      font-weight: 700;
      line-height: 1.34;
      letter-spacing: -0.03em;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-meta {
      font-size: 11px;
    }

    .reader-shell.is-book-mode:not(.is-full-mode) .prose-p {
      margin: 0 0 0.92em;
      orphans: 2;
      widows: 2;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-prose > :last-child {
      margin-bottom: 0;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .prose-bridge {
      margin: 1.1em 0;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-h2 {
      margin: 1.45em 0 0.6em;
      font-family: var(--font-display);
      font-size: 1.13em;
      font-weight: 700;
      line-height: 1.42;
      letter-spacing: -0.02em;
      break-after: avoid;
      -webkit-column-break-after: avoid;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .faq-q {
      margin: 1.2em 0 0.55em;
      padding: 10px 12px;
      font-size: 0.92em;
      break-inside: avoid;
      break-after: avoid;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .editorial-quote {
      margin: 1em 0;
      padding: 12px 16px;
      font-size: 0.96em;
      line-height: 1.72;
      break-inside: avoid;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .coldopen-stage {
      margin: 2px 0 0;
      padding: 18px 20px;
      border-radius: 6px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .coldopen-body {
      font-size: 0.95em;
      line-height: 1.82;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .coldopen-p {
      margin: 0 0 0.85em;
      orphans: 2;
      widows: 2;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .coldopen-cut {
      margin: 18px 0 16px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .editorial-figure,
    .reader-shell.is-book-mode:not(.is-full-mode) .editorial-diagram,
    .reader-shell.is-book-mode:not(.is-full-mode) .editorial-compare {
      margin: 12px 0 14px;
      padding: 10px 11px;
      border-radius: 8px;
      break-inside: avoid;
      -webkit-column-break-inside: avoid;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .figure-frame img {
      max-height: calc(var(--vp-h, 560px) * 0.44);
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .compare-frame img {
      max-height: calc(var(--vp-h, 560px) * 0.28);
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .diagram-stage {
      padding: 6px;
      overflow: hidden;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .diagram-stage svg {
      max-height: calc(var(--vp-h, 560px) * 0.44);
      width: 100%;
      height: auto;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .diagram-head,
    .reader-shell.is-book-mode:not(.is-full-mode) .compare-head {
      margin-bottom: 8px;
      padding-bottom: 6px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .diagram-title,
    .reader-shell.is-book-mode:not(.is-full-mode) .compare-title {
      font-size: 13px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .diagram-zoom-btn {
      font-size: 10px;
      padding: 2px 7px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .figure-caption {
      margin-top: 8px;
      font-size: 12px;
      line-height: 1.52;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .chapter-footnotes {
      margin-top: 20px;
      padding-top: 14px;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .fn-section-head {
      padding: 9px 12px;
      break-inside: avoid;
    }
    .reader-shell.is-book-mode:not(.is-full-mode) .fn-item {
      padding: 8px 10px;
      font-size: 12.5px;
      line-height: 1.55;
      break-inside: avoid;
    }

    .sidebar {
      width: var(--sidebar-w);
      flex-shrink: 0;
      position: -webkit-sticky;
      position: sticky;
      top: calc(var(--topbar-h) + 3px);
      height: calc(100vh - var(--topbar-h) - 3px);
      height: calc(100dvh - var(--topbar-h) - 3px);
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
      border-right: 1px solid var(--border);
      background: var(--bg-low);
      padding: 20px 16px 84px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      transition: transform 200ms ease-out;
    }
    .reader-shell.sidebar-collapsed .sidebar {
      display: none;
    }

    .side-search-wrap {
      position: relative;
    }
    .side-search {
      width: 100%;
      padding: 8px 12px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: var(--bg-card);
      color: var(--ink);
      font-family: var(--font-ui);
      font-size: 13px;
    }
    .side-search::placeholder { color: var(--ink-muted); }
    .search-results {
      display: flex;
      flex-direction: column;
      gap: 6px;
      border-bottom: 1px solid var(--border);
      padding-bottom: 12px;
    }
    .search-hit {
      text-align: left;
      padding: 8px 10px;
      border-radius: 6px;
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .search-hit:hover { border-color: var(--accent); }
    .search-hit-title { font-size: 13px; font-weight: 600; color: var(--primary); }
    .search-hit-snip { font-size: 12px; color: var(--ink-muted); line-height: 1.45; }
    .search-hit mark { background: var(--accent-soft); color: var(--accent-ink); padding: 0 2px; border-radius: 2px; }

    .side-part-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .side-part-title {
      font-size: 12px;
      font-weight: 600;
      color: var(--primary);
      padding: 4px 6px 2px;
    }
    .side-ch-list, .side-sec-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .side-ch-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding-left: 8px;
      border-left: 1px solid var(--border);
    }
    .side-ch-btn {
      width: 100%;
      text-align: left;
      padding: 6px 8px;
      border-radius: 5px;
      display: flex;
      align-items: baseline;
      gap: 7px;
      font-size: 13px;
      line-height: 1.4;
      color: var(--ink-muted);
      transition: background-color 140ms ease-out, color 140ms ease-out;
    }
    .side-ch-btn:hover { background: var(--bg-container); color: var(--ink); }
    .side-ch-btn.is-active {
      background: var(--bg-card);
      color: var(--accent-ink);
      font-weight: 600;
      box-shadow: inset 2px 0 0 var(--accent);
    }
    .side-ch-badge {
      min-width: 34px;
      font-family: var(--font-display);
      font-size: 11.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--ink-muted);
      flex-shrink: 0;
    }
    .side-ch-badge.is-word {
      font-family: var(--font-ui);
      font-size: 11px;
    }
    .side-ch-text { flex: 1; min-width: 0; }

    .side-sec-list {
      margin: 4px 0 8px 14px;
      padding-left: 10px;
      border-left: 1px dashed var(--border);
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .side-sec-btn {
      width: 100%;
      text-align: left;
      padding: 4px 6px;
      border-radius: 4px;
      font-size: 12px;
      color: var(--ink-muted);
      line-height: 1.4;
    }
    .side-sec-btn:hover, .side-sec-btn.is-active { color: var(--primary); background: var(--bg-container); }

    .reader-main {
      flex: 1;
      min-width: 0;
      padding: 44px 28px 96px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .chapter-article {
      width: 100%;
      max-width: 68ch;
      display: flex;
      flex-direction: column;
    }
    .reader-main.full-book-mode .chapter-article {
      display: flex !important;
      padding-bottom: 72px;
      margin-bottom: 72px;
      border-bottom: 1px solid var(--border);
    }
    .reader-main.full-book-mode .chapter-footer-nav {
      display: none;
    }

    /* Part Divider Spread inside Chapter Flow */
    .part-divider {
      position: relative;
      overflow: hidden;
      background: var(--bg-low);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 36px 34px 28px;
      margin-bottom: 44px;
      color: var(--svg-ink);
    }
    .part-svg {
      position: absolute;
      right: -24px;
      top: -20px;
      width: 260px;
      height: 260px;
      pointer-events: none;
    }
    .part-divider-inner {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .part-divider-kicker {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .part-divider-meta {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }
    .part-divider-num {
      font-family: var(--font-display);
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    .part-divider-period {
      font-family: var(--font-display);
      font-size: 11.5px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      color: var(--ink-muted);
      letter-spacing: 0.03em;
    }
    .part-rule {
      width: 36px;
      height: 2px;
      background: var(--accent);
    }
    .part-divider-title {
      margin: 4px 0 0;
      font-family: var(--font-display);
      font-size: clamp(24px, 3.6vw, 34px);
      font-weight: 700;
      line-height: 1.28;
      letter-spacing: -0.03em;
      color: var(--primary);
      word-break: keep-all;
      text-wrap: balance;
    }
    .part-divider-list {
      list-style: none;
      margin: 12px 0 0;
      padding: 16px 0 0;
      border-top: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .part-divider-item {
      margin: 0;
    }
    .part-divider-link {
      width: 100%;
      display: flex;
      align-items: baseline;
      gap: 10px;
      padding: 2px 0;
      text-align: left;
      color: var(--ink-body);
      transition: color 140ms ease-out;
    }
    .part-divider-link:hover {
      color: var(--accent-ink);
    }
    .part-divider-link:hover .part-divider-bullet,
    .part-divider-link:hover .part-divider-page {
      color: var(--accent);
    }
    .part-divider-bullet {
      width: 44px;
      flex-shrink: 0;
      font-family: var(--font-display);
      font-size: 12.5px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--ink-muted);
      letter-spacing: 0.02em;
      white-space: nowrap;
      transition: color 140ms ease-out;
    }
    .part-divider-bullet.is-word {
      font-family: var(--font-ui);
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .part-divider-ch-title {
      font-family: var(--font-prose);
      font-size: 14.5px;
      font-weight: 500;
      line-height: 1.5;
      word-break: keep-all;
      min-width: 0;
    }
    .part-divider-leader {
      flex: 1;
      min-width: 16px;
      border-bottom: 1px dotted var(--border);
      transform: translateY(-3px);
      opacity: 0.55;
    }
    .part-divider-page {
      flex-shrink: 0;
      font-family: var(--font-ui);
      font-size: 12px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      color: var(--ink-muted);
      white-space: nowrap;
      transition: color 140ms ease-out;
    }

    /* Chapter Header */
    .chapter-header {
      padding-bottom: 24px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 32px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .chapter-num {
      font-family: var(--font-display);
      font-size: 26px;
      font-weight: 300;
      line-height: 1.05;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: var(--ink-muted);
    }
    .chapter-num.is-label {
      font-family: var(--font-ui);
      font-size: 12.5px;
      font-weight: 600;
      letter-spacing: 0.08em;
      line-height: 1.3;
    }
    .chapter-h1 {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(26px, 3.6vw, 36px);
      font-weight: 700;
      line-height: 1.3;
      letter-spacing: -0.03em;
      color: var(--primary);
      word-break: keep-all;
      text-wrap: balance;
    }
    .chapter-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      color: var(--ink-muted);
    }
    .chapter-sec-nav {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 8px;
    }
    .chapter-sec-pill {
      padding: 5px 11px;
      border-radius: 999px;
      background: var(--bg-low);
      border: 1px solid var(--border-soft);
      font-size: 12px;
      color: var(--ink-muted);
      transition: border-color 140ms ease-out, color 140ms ease-out;
    }
    .chapter-sec-pill:hover { border-color: var(--accent); color: var(--primary); }

    /* Prose Typography */
    .chapter-prose {
      font-family: var(--font-prose);
      font-size: var(--prose-size);
      line-height: var(--prose-lh);
      color: var(--ink-body);
      word-break: keep-all;
    }
    .chapter-h2 {
      margin: 46px 0 18px;
      scroll-margin-top: 84px;
      font-family: var(--font-display);
      font-size: 1.28em;
      font-weight: 700;
      line-height: 1.42;
      letter-spacing: -0.025em;
      color: var(--primary);
    }
    .chapter-prose > .chapter-h2:first-child { margin-top: 6px; }
    .faq-q {
      margin: 30px 0 12px;
      padding: 13px 16px;
      border-radius: 8px;
      background: var(--bg-low);
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent);
      display: flex;
      align-items: baseline;
      gap: 10px;
      font-family: var(--font-ui);
      font-size: 0.94em;
      font-weight: 600;
      line-height: 1.5;
      color: var(--primary);
      word-break: keep-all;
    }
    .faq-q-badge {
      flex-shrink: 0;
      padding: 2px 7px;
      border-radius: 4px;
      background: var(--accent);
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 700;
    }
    .faq-q-text { flex: 1; min-width: 0; }
    .prose-p {
      margin: 0 0 1.28em;
      text-wrap: pretty;
    }
    .prose-bridge {
      margin: 1.55em 0;
      color: var(--primary);
      font-weight: 500;
    }
    .prose-strong {
      font-weight: 600;
      color: var(--primary);
      background: linear-gradient(transparent 68%, var(--accent-soft) 68%);
      padding: 0 2px;
      border-radius: 2px;
    }
    .inline-code {
      font-family: var(--font-mono);
      font-size: 0.86em;
      padding: 1px 5px;
      border-radius: 4px;
      background: var(--bg-container);
      border: 1px solid var(--border-soft);
    }
    .editorial-quote {
      margin: 1.6em 0;
      padding: 16px 22px;
      border-left: 3px solid var(--accent);
      background: var(--quote-bg);
      border-radius: 0 6px 6px 0;
      font-family: var(--font-prose);
      font-size: 1.01em;
      line-height: 1.78;
      color: var(--primary);
    }
    .editorial-quote p { margin: 0 0 0.65em; }
    .editorial-quote p:last-child { margin-bottom: 0; }

    /* Separated Cold-Open Scene Stage */
    .coldopen-stage {
      margin: 4px 0 0;
      padding: 26px 30px 28px;
      border-radius: 8px;
      background: var(--bg-low);
      border: 1px solid var(--border-soft);
      border-left: 3px solid var(--accent);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
    }
    html[data-theme="dark"] .coldopen-stage {
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04);
    }
    .coldopen-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
    }
    .coldopen-stamp {
      font-family: var(--font-ui);
      font-size: 12px;
      letter-spacing: 0.08em;
      color: var(--accent-ink);
      font-weight: 600;
    }
    .coldopen-rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, var(--border), transparent);
    }
    .coldopen-body {
      font-family: var(--font-prose);
      font-size: 0.98em;
      line-height: 1.88;
      color: var(--primary);
      letter-spacing: -0.015em;
    }
    .coldopen-p {
      margin: 0 0 1em;
      text-wrap: pretty;
    }
    .coldopen-p:last-child { margin-bottom: 0; }
    .coldopen-cut {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin: 34px 0 32px;
    }
    .coldopen-cut span {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--border);
    }
    .coldopen-cut span:nth-child(2) {
      background: var(--accent);
      opacity: 0.72;
    }
    .coldopen-cut + .chapter-h2 { margin-top: 0; }

    /* Inline Footnote Trigger & Floating Popover */
    .fn-trigger {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 18px;
      height: 18px;
      padding: 0 5px;
      margin: 0 2px;
      vertical-align: super;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      line-height: 1;
      border-radius: 4px;
      background: var(--accent-soft);
      color: var(--accent-ink);
      border: 1px solid var(--accent-soft);
      border: 1px solid color-mix(in srgb, var(--accent) 28%, transparent);
      transition: transform 120ms ease-out, background-color 140ms ease-out;
    }
    .fn-trigger:hover, .fn-trigger[aria-expanded="true"] {
      background: var(--accent);
      color: #FFFFFF;
    }

    .fn-popover {
      position: fixed;
      z-index: 80;
      width: min(390px, calc(100vw - 28px));
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-top: 2px solid var(--accent);
      border-radius: 8px;
      padding: 16px 18px;
      box-shadow: var(--shadow-ambient);
      display: flex;
      flex-direction: column;
      gap: 8px;
      animation: popIn 160ms cubic-bezier(0.2, 0, 0, 1);
    }
    @keyframes popIn {
      from { opacity: 0; transform: translateY(4px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .fn-popover-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .fn-popover-close {
      width: 26px;
      height: 26px;
      border-radius: 999px;
      color: var(--ink-muted);
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .fn-popover-close:hover { background: var(--bg-container); color: var(--ink); }
    .fn-popover-body {
      margin: 0;
      font-family: var(--font-ui);
      font-size: 13.5px;
      line-height: 1.68;
      color: var(--ink-body);
    }

    /* Chapter Endnotes (Collapsible by default to keep reading scroll compact) */
    .chapter-footnotes {
      margin-top: 44px;
      padding-top: 22px;
      border-top: 1px solid var(--border);
    }
    .fn-section-head {
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 8px;
      background: var(--bg-low);
      border: 1px solid var(--border-soft);
      cursor: pointer;
      -webkit-user-select: none;
      user-select: none;
      transition: background-color 150ms ease-out, border-color 150ms ease-out;
    }
    .fn-section-head::-webkit-details-marker { display: none; }
    .fn-section-head:hover {
      background: var(--bg-container);
      border-color: var(--border);
    }
    .fn-toggle-hint {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--ink-muted);
      font-size: 12px;
    }
    .fn-label-open { display: none; }
    .chapter-footnotes[open] .fn-label-closed { display: none; }
    .chapter-footnotes[open] .fn-label-open { display: inline; }
    .fn-chevron {
      display: inline-block;
      transition: transform 160ms ease-out;
      font-size: 12px;
      line-height: 1;
    }
    .chapter-footnotes[open] .fn-chevron { transform: rotate(180deg); }
    .fn-list {
      list-style: none;
      margin: 14px 0 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .fn-item {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 10px 14px;
      border-radius: 6px;
      background: var(--bg-low);
      border: 1px solid var(--border-soft);
      font-size: 13.5px;
      line-height: 1.65;
      color: var(--ink-muted);
    }
    .fn-item strong { color: var(--ink); }
    .fn-item-num {
      min-width: 22px;
      color: var(--accent-ink);
      font-weight: 700;
      padding-top: 2px;
    }
    .fn-item-body {
      flex: 1;
      display: flex;
      justify-content: space-between;
      gap: 10px;
    }
    .fn-back-btn {
      color: var(--accent-ink);
      font-size: 13px;
      padding: 0 4px;
      flex-shrink: 0;
    }
    .fn-back-btn:hover { text-decoration: underline; }

    /* Chapter Footer Navigation */
    .chapter-footer-nav {
      margin-top: 56px;
      padding-top: 28px;
      border-top: 1px solid var(--border);
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    .nav-card-btn {
      width: 100%;
      height: 100%;
      text-align: left;
      padding: 16px 18px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--bg-low);
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: background-color 150ms ease-out, border-color 150ms ease-out;
    }
    .nav-card-btn:hover { background: var(--bg-container); border-color: var(--primary); }
    .nav-card-primary {
      background: var(--primary);
      border-color: var(--primary);
      color: var(--on-primary);
      text-align: right;
    }
    .nav-card-primary:hover { background: var(--primary-hover); border-color: var(--primary-hover); }
    .nav-card-title {
      font-family: var(--font-display);
      font-size: 15px;
      font-weight: 500;
      line-height: 1.45;
    }

    /* Mobile Drawer Overlay */
    .drawer-backdrop {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      inset: 0;
      background: rgba(20, 19, 15, 0.45);
      z-index: 65;
    }

    /* Responsive Breakpoints */
    @media (max-width: 1024px) {
      .paths-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .toc-grid { grid-template-columns: 1fr; }
      .sidebar {
        position: fixed;
        top: 0;
        left: 0;
        height: 100vh;
        height: 100dvh;
        z-index: 70;
        box-shadow: var(--shadow-ambient);
      }
      .reader-shell:not(.drawer-open) .sidebar { display: none; }
      .reader-shell.drawer-open .sidebar { display: flex; }
    }

    /* Tablet: 2-page spread (Row 1: Front + Flap, Row 2: Back Cover) */
    @media (max-width: 1120px) {
      .cover-view { padding: 24px 18px 52px; }
      .book-spread {
        grid-template-columns: minmax(0, 1.52fr) minmax(0, 0.96fr);
        min-height: auto;
      }
      .bk-spine { display: none; }
      .bk-front { order: 1; }
      .bk-flap  { order: 2; }
      .bk-back  { order: 3; grid-column: 1 / -1; border-top: 1px solid var(--bk-flap-border); }
      .bk-back::after { display: none; }
      .bk-front::before { display: none; }
      .bk-ed-grid { max-width: 480px; }
    }

    @media (max-width: 860px) {
      .brand-context, .brand-sep { display: none; }
    }

    /* =========================================================================
       Editorial Figures, Inline SVG Diagrams, Before/After Compare & Lightbox
       ========================================================================= */
    .editorial-figure,
    .editorial-diagram,
    .editorial-compare {
      margin: 28px 0 32px;
      padding: 16px;
      background: var(--bg-low);
      border: 1px solid var(--border);
      border-radius: 12px;
    }
    .figure-frame,
    .compare-frame {
      position: relative;
      overflow: hidden;
      border-radius: 8px;
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      cursor: zoom-in;
      transition: border-color 150ms ease-out, box-shadow 150ms ease-out;
    }
    .figure-frame:hover,
    .compare-frame:hover {
      border-color: var(--accent);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
    }
    .figure-frame img,
    .compare-frame img {
      display: block;
      width: 100%;
      height: auto;
      max-height: 560px;
      object-fit: contain;
      background: var(--bg-card);
    }
    .compare-frame img {
      max-height: 360px;
    }
    .figure-zoom-badge {
      position: absolute;
      right: 10px;
      bottom: 10px;
      padding: 3px 8px;
      border-radius: 999px;
      background: rgba(17, 24, 39, 0.78);
      color: #FFFFFF;
      font-size: 11px;
      opacity: 0.85;
      pointer-events: none;
      transition: opacity 150ms ease-out;
    }
    .figure-frame:hover .figure-zoom-badge,
    .compare-frame:hover .figure-zoom-badge {
      opacity: 1;
    }
    .figure-caption {
      margin-top: 12px;
      font-family: var(--font-ui);
      font-size: 13.5px;
      line-height: 1.62;
      color: var(--ink-muted);
      padding: 0 2px;
    }

    /* Inline SVG Editorial Diagrams */
    .diagram-head,
    .compare-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 6px 12px;
      margin-bottom: 12px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border-soft);
    }
    .diagram-head {
      flex-wrap: nowrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
    }
    .diagram-head-main {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 10px;
      min-width: 0;
    }
    .diagram-zoom-btn {
      flex-shrink: 0;
      padding: 3px 9px;
      border-radius: 999px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      color: var(--ink-muted);
      font-size: 11px;
      line-height: 1.4;
      cursor: zoom-in;
      transition: border-color 150ms ease-out, color 150ms ease-out, background-color 150ms ease-out;
    }
    .diagram-zoom-btn:hover,
    .editorial-diagram:has(.diagram-stage:hover) .diagram-zoom-btn {
      border-color: var(--accent);
      color: var(--accent);
    }
    .diagram-title,
    .compare-title {
      font-family: var(--font-display);
      font-size: 14.5px;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: var(--ink);
    }
    .diagram-stage {
      position: relative;
      background: var(--bg-card);
      border: 1px solid var(--border-soft);
      border-radius: 8px;
      padding: 10px;
      color: var(--ink);
      overflow-x: auto;
      cursor: zoom-in;
      transition: border-color 150ms ease-out, box-shadow 150ms ease-out;
    }
    .diagram-stage:hover {
      border-color: var(--accent);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
    }
    .diagram-stage:focus-visible,
    .diagram-zoom-btn:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .diagram-stage svg {
      display: block;
      width: 100%;
      height: auto;
      font-family: var(--font-ui);
    }

    /* Before / After Side-by-Side Comparison */
    .compare-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .compare-card {
      display: flex;
      flex-direction: column;
      gap: 6px;
      min-width: 0;
    }
    .compare-badge {
      font-size: 11.5px;
      font-weight: 700;
      color: var(--ink-muted);
      padding: 0 2px;
    }

    /* Click-to-Zoom Image Lightbox */
    .img-lightbox {
      position: fixed;
      inset: 0;
      z-index: 120;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: rgba(15, 17, 21, 0.86);
      -webkit-backdrop-filter: blur(4px);
      backdrop-filter: blur(4px);
    }
    .img-lightbox-panel {
      position: relative;
      max-width: min(1080px, 94vw);
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .img-lightbox-panel.is-diagram {
      width: min(1180px, 94vw);
      max-width: min(1180px, 94vw);
    }
    .img-lightbox-close {
      position: fixed;
      top: 18px;
      right: 20px;
      width: 40px;
      height: 40px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.14);
      color: #FFFFFF;
      border: 1px solid rgba(255, 255, 255, 0.25);
      font-size: 18px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background-color 150ms ease-out;
    }
    .img-lightbox-close:hover {
      background: rgba(255, 255, 255, 0.26);
    }
    .img-lightbox-img {
      display: block;
      max-width: 100%;
      max-height: calc(90vh - 64px);
      border-radius: 8px;
      background: #FFFFFF;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55);
      object-fit: contain;
    }
    .img-lightbox-diagram {
      width: 100%;
      background: var(--bg-card);
      color: var(--ink);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 20px 22px 18px;
      box-shadow: 0 24px 68px rgba(0, 0, 0, 0.55);
      display: flex;
      flex-direction: column;
      gap: 14px;
      max-height: calc(90vh - 86px);
    }
    .img-lightbox-diagram-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-soft);
      flex-shrink: 0;
    }
    .img-lightbox-diagram-title {
      font-family: var(--font-display);
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.015em;
      color: var(--ink);
    }
    .img-lightbox-diagram-body {
      width: 100%;
      min-height: 0;
      overflow: auto;
      -webkit-overflow-scrolling: touch;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .img-lightbox-diagram-body svg {
      display: block;
      width: 100%;
      height: auto;
      max-height: calc(90vh - 200px);
      font-family: var(--font-ui);
    }
    .img-lightbox-cap {
      margin: 0;
      color: #F3F4F6;
      font-size: 14px;
      line-height: 1.55;
      text-align: center;
      max-width: 720px;
    }
    .img-lightbox-panel.is-diagram .img-lightbox-cap {
      max-width: 900px;
    }
    @media (max-width: 720px) {
      .img-lightbox {
        padding: 14px;
      }
      .img-lightbox-diagram {
        padding: 14px 14px 12px;
        gap: 10px;
      }
      .img-lightbox-diagram-title {
        font-size: 14px;
      }
      .img-lightbox-diagram-body {
        justify-content: flex-start;
      }
      .img-lightbox-diagram-body svg {
        min-width: 660px;
        max-height: none;
      }
    }

    /* Responsive Book Spread: Single Page on < 960px */
    @media (max-width: 959px) {
      .book-gutter { display: none; }
      .book-edge-btn { display: none; }
      .book-spread-frame {
        width: min(700px, calc(100vw - 24px));
        height: calc(100dvh - var(--topbar-h) - 24px);
        min-height: 440px;
        box-shadow: var(--paper-shadow);
      }
      .book-running-head {
        grid-template-columns: 1fr;
        gap: 0;
        padding: 12px 24px 0;
        height: 34px;
      }
      .book-head-left { display: none; }
      .book-head-right { text-align: left; }
      .book-viewport-wrap {
        padding: 10px 24px 8px;
      }
      .book-running-foot {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        padding: 0 18px 10px;
        height: 46px;
        gap: 10px;
      }
      .book-page-num-l,
      .book-page-num-r { display: none; }
      .book-mobile-nav-btn { display: inline-flex; }
      .book-page-status { display: block; }

      .toc-view {
        padding: 16px 12px 28px;
        justify-content: flex-start;
      }
      .toc-spread-frame {
        height: auto;
        min-height: auto;
      }
      .toc-spread-body {
        grid-template-columns: minmax(0, 1fr);
        gap: 18px;
        padding: 16px 20px 18px;
      }
      .toc-spread-frame .book-running-foot { display: none; }
      .toc-mobile-foot { display: flex; }
      .reader-shell.is-book-mode:not(.is-full-mode) .reader-main {
        padding: 10px 12px 12px;
      }
      body.is-book-reader .fab-stack-left { display: none; }
      body.is-book-reader .fab-stack {
        bottom: calc(52px + env(safe-area-inset-bottom, 0px));
        right: 12px;
      }
    }

    @media (max-width: 720px) {
      .reader-shell.is-book-mode:not(.is-full-mode) .reader-main {
        padding: 0;
      }
      .reader-shell.is-book-mode:not(.is-full-mode) .book-spread-frame {
        width: 100%;
        max-width: 100%;
        height: 100%;
        min-height: 0;
        border: none;
        border-radius: 0;
        box-shadow: none;
      }
      .book-running-head { padding: 10px 18px 0; height: 30px; }
      .book-viewport-wrap { padding: 8px 18px 6px; }
      .book-running-foot { padding: 0 14px 8px; height: 44px; }
      .topbar-inner { padding: 0 8px; gap: 4px; }
      .topbar-left, .topbar-nav, .topbar-controls { gap: 3px; }
      .icon-btn { width: 32px; height: 32px; }
      .nav-tab { padding: 4px 6px; font-size: 11.5px; }
      .ctrl-mini { padding: 4px 7px; font-size: 11px; }
      .pill-btn { padding: 4px 5px; font-size: 10.5px; }
      .cover-view { padding: 14px 12px 72px; gap: 18px; }
      .part-svg { width: 156px; height: 156px; right: -18px; top: -14px; opacity: 0.32; }
      .book-spread {
        grid-template-columns: minmax(0, 1fr);
        box-shadow: 0 18px 36px -14px rgba(0, 0, 0, 0.28);
      }
      .bk-front { order: 1; }
      .bk-back  { order: 2; grid-column: auto; border-top: none; }
      .bk-flap  { order: 3; border-top: 1px solid var(--bk-flap-border); }
      .bk-front::after, .bk-flap::before { display: none; }
      .bk-front-main { padding: 28px 20px 20px; gap: 20px; }
      .bk-author-inline { margin-top: -4px; }
      .bk-back-main { padding: 28px 20px 20px; }
      .bk-flap-main { padding: 28px 20px 24px; }
      .bk-obi-front { padding: 16px 20px; }
      .bk-obi-back { padding: 16px 20px; flex-direction: column; align-items: flex-start; gap: 10px; }
      .bk-h1 { font-size: 28px; }
      .bk-ed-head { flex-wrap: wrap; gap: 2px 8px; }
      .bk-ed-grid { max-width: 100%; gap: 6px; }
      .cover-actions-bar { width: 100%; }
      .cover-actions-bar .btn-primary,
      .cover-actions-bar .btn-secondary { flex: 1 1 auto; justify-content: center; }
      .page-turn-cue { padding: 11px 13px 10px; }
      .compare-grid { grid-template-columns: 1fr; }
      .editorial-figure, .editorial-diagram, .editorial-compare { padding: 12px; margin: 22px 0 26px; }
      .hide-xs { display: none; }
      .brand-title { font-size: 13px; max-width: 112px; }
      .reader-main { padding: 28px 18px 72px; }
      .coldopen-stage { padding: 20px 18px 22px; }
      .coldopen-cut { margin: 26px 0 24px; }
      .chapter-footer-nav { grid-template-columns: 1fr; }
      .nav-card-primary { text-align: left; }
      .part-divider { padding: 26px 22px 22px; }
    }

    @media (max-width: 560px) {
      .brand-btn { display: none; }
    }

    /* Disable Print / Save-as-PDF to protect unpublished manuscript */
    @media print {
      body > * { display: none !important; }
      body {
        background: #FFFFFF !important;
        color: #111111 !important;
        padding: 40mm 20mm !important;
      }
      body::before {
        content: "〈게임 기획자, 보드게임을 출시하다〉 — 원고 보호를 위해 인쇄 및 PDF 저장이 비활성화되어 있습니다.";
        display: block;
        font-family: var(--font-ui);
        font-size: 13pt;
        text-align: center;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
    }
    ${FEEDBACK_CSS}
  </style>
</head>
<body>
  <div class="progress-track" role="progressbar" aria-label="독서 진행률" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
    <div id="progress-fill" class="progress-fill"></div>
  </div>

  <!-- Top Editorial Bar -->
  <header class="topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        <button type="button" id="toggle-sidebar-btn" class="icon-btn" aria-label="목차 사이드바 열기/닫기" title="목차 사이드바">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="15" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
        </button>
        <button type="button" class="brand-btn" data-open-view="cover">
          <span class="brand-title">게임 기획자, 보드게임을 출시하다</span>
        </button>
      </div>

      <nav class="topbar-nav" aria-label="도서 보기 전환">
        <button type="button" class="nav-tab" data-open-view="cover" id="nav-cover">표지</button>
        <button type="button" class="nav-tab" data-open-view="toc" id="nav-toc">차례</button>
        <button type="button" class="nav-tab" data-open-view="reader" id="nav-reader">본문</button>
      </nav>

      <div class="topbar-controls">
        <button type="button" id="layout-toggle-btn" class="ctrl-mini" title="보기 모드 전환 (데스크톱 / 모바일)">데스크톱</button>
        <div class="pill-group hide-xs" role="group" aria-label="글자 크기">
          <button type="button" id="size-dec-btn" class="pill-btn" title="글자 작게">A-</button>
          <button type="button" id="size-inc-btn" class="pill-btn" title="글자 크게">A+</button>
        </div>
        <div class="pill-group" role="group" aria-label="독서 테마">
          <button type="button" class="pill-btn" data-set-theme="light" aria-pressed="true">Light</button>
          <button type="button" class="pill-btn" data-set-theme="sepia" aria-pressed="false">Sepia</button>
          <button type="button" class="pill-btn" data-set-theme="dark" aria-pressed="false">Dark</button>
        </div>
      </div>
    </div>
  </header>

  <!-- VIEW 1: ANALOG BOOK JACKET SPREAD (BACK · SPINE · FRONT · FRONT FLAP) -->
  <section id="view-cover" class="cover-view" data-slug="cover">
    <div class="book-desk-stage">
      <button type="button" class="book-edge-btn is-spacer" disabled aria-hidden="true" tabindex="-1"></button>
      <div class="book-spread-wrap">
        <div id="cover-book-spread" class="book-spread" role="region" aria-label="단행본 표지 전개도">
        <!-- Panel 1: Back Cover (Book Intro + 5-Language Strip + Obi Back) -->
        <div class="bk-panel bk-back" aria-label="뒷표지 · 책 소개">
          <div class="bk-back-main">
            <div>
              <p class="bk-pull" data-pid="cover-p15-head" data-sec="책 소개">“대기업의 이름도, 뛰어난 기술의 엔진도 걷어 내고 나니 ‘나는 누구인가’ 싶더라. 그리고 스스로 증명해 보이고 싶었다.”</p>
              <div class="bk-prose">
                <p data-pid="cover-p15" data-sec="책 소개">2023년 9월 저녁, 방바닥에 A4 용지 한 장과 빌려 온 전투기 말 두 개를 놓고 첫 보드게임을 시작했다. 2년 반 뒤 〈도그파이트: 1917〉은 한국어판을 비롯해 다섯 개 언어로 출간됐다.</p>
                <p data-pid="cover-p16" data-sec="책 소개">규칙이 꼬이던 첫 테스트, SETEC 시연, 해외 공장 견적과 3mm 재단 여백, 공모전과 계약, 해외 출간을 거치며 부딪힌 판단들을 시간순으로 적었다.</p>
              </div>
            </div>
            ${coverBackEditionsHtml}
          </div>
          <div class="bk-obi bk-obi-back">
            <div class="bk-obi-back-copy">
              <strong>보드게임 제작기 · 에세이</strong>
              15년 차 게임 기획자의 〈도그파이트: 1917〉 제작 기록
            </div>
            <div class="bk-barcode" aria-hidden="true">
              <div class="bk-barcode-bars">
                <span style="width:2px"></span><span style="width:1px"></span><span style="width:3px"></span>
                <span style="width:1px"></span><span style="width:2px"></span><span style="width:1px"></span>
                <span style="width:3px"></span><span style="width:2px"></span><span style="width:1px"></span>
                <span style="width:2px"></span><span style="width:1px"></span><span style="width:3px"></span>
                <span style="width:1px"></span><span style="width:2px"></span><span style="width:2px"></span>
                <span style="width:1px"></span><span style="width:3px"></span><span style="width:1px"></span>
              </div>
              <div class="bk-barcode-num">152×225mm</div>
            </div>
          </div>
        </div>

        <!-- Panel 2: Spine (Desktop Full Spread: Title top, Author in bottom band) -->
        <div class="bk-panel bk-spine" aria-hidden="true">
          <div class="bk-spine-inner">
            <div class="bk-spine-title">게임 기획자, 보드게임을 출시하다</div>
          </div>
          <div class="bk-obi bk-obi-spine">공솔 지음</div>
        </div>

        <!-- Panel 3: Front Cover (Title + Subtitle + Reserved Illustration Area + Author + Obi Front) -->
        <div class="bk-panel bk-front" aria-label="앞표지">
          <div class="bk-front-main">
            <div class="bk-title-block">
              <h1 class="bk-h1" data-pid="cover-p02" data-sec="표지 제목"><span class="bk-h1-lead">게임 기획자<span class="bk-comma">,</span></span>보드게임을 출시하다</h1>
              <p class="bk-sub" data-pid="cover-p03" data-sec="표지 부제">〈도그파이트: 1917〉 제작기</p>
            </div>

            <div class="bk-art-space" aria-label="정식 표지 일러스트 배치 공간">
              <span class="bk-crop tl" aria-hidden="true"></span>
              <span class="bk-crop tr" aria-hidden="true"></span>
              <span class="bk-crop bl" aria-hidden="true"></span>
              <span class="bk-crop br" aria-hidden="true"></span>
              <span class="bk-art-dim">표지 일러스트 · 124 × 85 mm</span>
            </div>

            <p class="bk-author-inline" data-pid="cover-p05" data-sec="지은이">공솔 지음</p>
          </div>
          <aside class="bk-obi bk-obi-front" aria-label="책 띠지">
            <div class="bk-obi-top" data-pid="cover-p04" data-sec="표지 띠지">코리아보드게임즈 공모전 우수작<span class="bk-obi-dot">·</span>출시 보름 만에 월간 판매율&nbsp;3위</div>
            <div class="bk-obi-bot">독일 슈필 에센 출품 · 한국·미국·러시아·체코·헝가리 5개 언어 출시</div>
          </aside>
        </div>

        <!-- Panel 4: Front Flap (Analog Author Bio — Deduplicated) -->
        <aside class="bk-panel bk-flap" aria-label="앞날개 · 지은이 소개">
          <div class="bk-flap-main">
            <div>
              <div class="bk-flap-head">
                <div>
                  <div class="bk-flap-kicker">지은이</div>
                  <h2 class="bk-flap-name" data-pid="cover-p14-name" data-sec="지은이 소개">공솔 <span>孔솔</span></h2>
                </div>
                <div class="bk-portrait-slot" aria-label="저자 사진 공간">저자 사진<br>34×42mm</div>
              </div>
              <div class="bk-flap-prose">
                <p data-pid="cover-p14" data-sec="지은이 소개">15년 차 게임 기획자. 코그 〈엘소드〉 기획 팀장, 엔씨 ORCA 전투 기획자, 넷마블엔투 〈모두의마블〉 코어 기획자, 펍지 스튜디오 〈PUBG: 배틀그라운드〉 콘솔 파트장, 크래프톤 Project BIRINGAM 팀장·Project Big·AI Div.를 거쳐 현재 블루홀스튜디오에서 크리에이티브 디렉터로 신작 프로젝트를 이끌고 있다.</p>
                <p data-pid="cover-p19" data-sec="지은이 소개">첫 보드게임 〈도그파이트: 1917〉을 출간했으며, 한국보드게임작가협회(KTDA) 이사로도 활동하고 있다.</p>
              </div>
            </div>
            <div class="bk-flap-foot">
              4부 16편 · 부록 1편<br>
              <span data-book-total-pages>총 ${totalEstPages}p</span>
            </div>
          </div>
        </aside>
        </div>
      </div>

      <button type="button" id="cover-next-btn" class="book-edge-btn" data-book-flow="1" aria-label="차례로 넘기기" title="차례로 넘기기 (→ / 휠 아래)">
        <span class="book-edge-chevron" aria-hidden="true">›</span>
      </button>
    </div>

    <div class="book-turn-cue-wrap">
      <button type="button" class="page-turn-cue" data-page-turn-cue="cover" data-pt-dir="next" aria-live="polite">
        <span class="page-turn-cue-row">
          <span class="page-turn-cue-status" data-pt-status>아래로 더 내리면 다음</span>
          <span class="page-turn-cue-target" data-pt-target>다음 · 프롤로그 →</span>
        </span>
        <span class="page-turn-bar" aria-hidden="true"><span class="page-turn-bar-fill" data-pt-fill></span></span>
      </button>
    </div>
  </section>

  <!-- VIEW 2: TABLE OF CONTENTS (ANALOG 2-PAGE SPREAD) -->
  <section id="view-toc" class="toc-view" hidden>
    <div class="book-desk-stage">
      <button type="button" class="book-edge-btn" data-book-flow="-1" aria-label="표지로 돌아가기" title="표지 (← / 휠 위)">
        <span class="book-edge-chevron" aria-hidden="true">‹</span>
      </button>

      <div id="toc-spread-frame" class="book-spread-frame toc-spread-frame" role="region" aria-label="차례 펼침면">
        <div class="book-gutter" aria-hidden="true"></div>
        <div class="book-running-head" aria-hidden="true">
          <span class="book-head-left">게임 기획자, 보드게임을 출시하다</span>
          <span class="book-head-right">차례</span>
        </div>

        <div class="toc-spread-body">
          <div class="toc-page-col">
            <div class="toc-head">
              <h1 class="toc-h1">차례</h1>
            </div>
            <div class="toc-book-list">
              ${tocLeftHtml}
            </div>
          </div>
          <div class="toc-page-col">
            <div class="toc-book-list">
              ${tocRightHtml}
            </div>
          </div>
        </div>

        <div class="book-running-foot" aria-hidden="true">
          <span class="book-page-num-l">ii</span>
          <span class="book-page-num-r">iii</span>
        </div>

        <div class="toc-mobile-foot">
          <button type="button" class="book-mobile-nav-btn" data-book-flow="-1">‹ 표지</button>
          <button type="button" class="book-mobile-nav-btn" data-book-flow="1">프롤로그 ›</button>
        </div>
      </div>

      <button type="button" class="book-edge-btn" data-book-flow="1" aria-label="프롤로그 읽기" title="프롤로그 (→ / 휠 아래)">
        <span class="book-edge-chevron" aria-hidden="true">›</span>
      </button>
    </div>
  </section>

  <!-- VIEW 3: CHAPTER READER / FULL BOOK -->
  <div id="view-reader" class="reader-shell is-book-mode" hidden>
    <div id="drawer-backdrop" class="drawer-backdrop" hidden></div>

    <aside id="sidebar" class="sidebar" aria-label="책 전체 목차 및 검색">
      <div class="side-search-wrap">
        <input type="search" id="book-search" class="side-search" placeholder="책 전체 본문·소제목 검색 (/)" aria-label="책 전체 본문 검색">
      </div>
      <div id="search-results" class="search-results" hidden></div>
      <nav aria-label="전체 목차">
        ${sidebarPartsHtml}
      </nav>
      <div class="side-feedback-tip">
        <strong>드래그 코멘트</strong><br>
        문장을 드래그해 의견을 남길 수 있습니다. 저자에게만 비공개로 전달됩니다.
      </div>
    </aside>

    <main id="reader-main" class="reader-main">
      <button type="button" class="page-turn-cue page-turn-cue-top" data-page-turn-cue="reader-prev" data-pt-dir="prev" aria-live="polite" hidden>
        <span class="page-turn-cue-row">
          <span class="page-turn-cue-target" data-pt-target>← 이전</span>
          <span class="page-turn-cue-status" data-pt-status>위로 더 올리면 이전</span>
        </span>
        <span class="page-turn-bar" aria-hidden="true"><span class="page-turn-bar-fill" data-pt-fill></span></span>
      </button>

      <div class="book-desk-stage">
        <button type="button" id="book-prev-btn" class="book-edge-btn" aria-label="이전 쪽" title="이전 쪽 (← / 휠 위)">
          <span class="book-edge-chevron" aria-hidden="true">‹</span>
        </button>

        <div id="book-spread-frame" class="book-spread-frame reader-spread-frame">
          <div class="book-gutter" aria-hidden="true"></div>
          <div class="book-running-head" aria-hidden="true">
            <span id="book-head-left" class="book-head-left">게임 기획자, 보드게임을 출시하다</span>
            <span id="book-head-right" class="book-head-right">프롤로그</span>
          </div>

          <div class="book-viewport-wrap">
            <div id="book-viewport" class="book-viewport">
              ${chaptersHtml}
            </div>
          </div>

          <div class="book-running-foot">
            <button type="button" id="book-mobile-prev" class="book-mobile-nav-btn" aria-label="이전 쪽">‹ 이전</button>
            <span id="book-page-left" class="book-page-num-l" aria-hidden="true">1</span>
            <span id="book-page-status" class="book-page-status">1 / 1p</span>
            <span id="book-page-right" class="book-page-num-r" aria-hidden="true">2</span>
            <button type="button" id="book-mobile-next" class="book-mobile-nav-btn" aria-label="다음 쪽">다음 ›</button>
          </div>
        </div>

        <button type="button" id="book-next-btn" class="book-edge-btn" aria-label="다음 쪽" title="다음 쪽 (→ / 휠 아래)">
          <span class="book-edge-chevron" aria-hidden="true">›</span>
        </button>
      </div>

      <button type="button" class="page-turn-cue" data-page-turn-cue="reader" data-pt-dir="next" aria-live="polite" hidden>
        <span class="page-turn-cue-row">
          <span class="page-turn-cue-status" data-pt-status>아래로 더 내리면 다음</span>
          <span class="page-turn-cue-target" data-pt-target>다음 편 →</span>
        </span>
        <span class="page-turn-bar" aria-hidden="true"><span class="page-turn-bar-fill" data-pt-fill></span></span>
      </button>
    </main>
  </div>

  <!-- Floating Interactive Footnote Popover -->
  <aside id="fn-popover" class="fn-popover" role="dialog" aria-label="각주 설명" hidden>
    <div class="fn-popover-head">
      <span id="fn-popover-label" class="mono-label accent-text"></span>
      <button type="button" id="fn-popover-close" class="fn-popover-close" aria-label="각주 닫기">✕</button>
    </div>
    <p id="fn-popover-body" class="fn-popover-body"></p>
  </aside>

  <!-- Click-to-Zoom Image & Diagram Lightbox -->
  <div id="img-lightbox" class="img-lightbox" role="dialog" aria-modal="true" aria-label="이미지 확대 보기" hidden>
    <button type="button" id="img-lightbox-close" class="img-lightbox-close" aria-label="확대 창 닫기">✕</button>
    <div id="img-lightbox-panel" class="img-lightbox-panel">
      <img id="img-lightbox-img" class="img-lightbox-img" src="" alt="">
      <div id="img-lightbox-diagram" class="img-lightbox-diagram" hidden>
        <div class="img-lightbox-diagram-head">
          <span id="img-lightbox-diagram-label" class="mono-label accent-text"></span>
          <span id="img-lightbox-diagram-title" class="img-lightbox-diagram-title"></span>
        </div>
        <div id="img-lightbox-diagram-body" class="img-lightbox-diagram-body"></div>
      </div>
      <p id="img-lightbox-cap" class="img-lightbox-cap"></p>
    </div>
  </div>

  ${PATCH_FAB_HTML}
  ${PATCH_DRAWER_HTML}
  ${FEEDBACK_HTML}

  <script>
    (function () {
      const CHAPTERS = ${safeJsonForScript(navPayload)};
      const FOOTNOTES = ${safeJsonForScript(footnotePayload)};
      const PID_SOURCES = ${safeJsonForScript(pidSourcePayload)};
      const FEEDBACK_ENDPOINT = ${safeJsonForScript(FEEDBACK_ENDPOINT)};

      const SIZES = ["sm", "md", "lg", "xl"];
      const STORAGE_PREFIX = "bg_launch_v6_";

      const state = {
        view: "cover", // cover | toc | reader | full
        layout: "desktop", // desktop | mobile
        slug: "00-prologue",
        readSet: new Set(),
        activeFnBtn: null,
        popoverScrollY: 0,
      };

      const book = {
        spreadIdx: 0,
        totalCols: 1,
        totalSpreads: 1,
        totalBookPages: CHAPTERS.reduce((s, c) => s + (c.pageCount || 1), 0),
        pagesCacheKey: "",
        pagesPerSpread: 2,
        colW: 460,
        colGap: 72,
        colPitch: 532,
        spreadStep: 1064,
        wheelAccum: 0,
        wheelDir: 0,
        wheelLastAt: 0,
        wheelLockedUntil: 0,
        wheelGestureStart: 0,
        touchStartX: null,
        touchStartY: null,
        resizeTimer: null,
      };

      function safeReplaceHash(hash) {
        try {
          history.replaceState(null, "", hash);
        } catch (_) {}
      }

      function scrollTopInstant() {
        try {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        } catch (_) {
          try {
            const docEl = document.documentElement;
            const prev = docEl.style.scrollBehavior;
            docEl.style.scrollBehavior = "auto";
            window.scrollTo(0, 0);
            docEl.style.scrollBehavior = prev;
          } catch (_) {
            window.scrollTo(0, 0);
          }
        }
      }

      function scrollBottomInstant() {
        const docEl = document.documentElement;
        const maxY = Math.max(0, docEl.scrollHeight - window.innerHeight);
        try {
          window.scrollTo({ top: maxY, left: 0, behavior: "instant" });
        } catch (_) {
          try {
            const prev = docEl.style.scrollBehavior;
            docEl.style.scrollBehavior = "auto";
            window.scrollTo(0, maxY);
            docEl.style.scrollBehavior = prev;
          } catch (_) {
            window.scrollTo(0, maxY);
          }
        }
      }

      const $ = (sel, root = document) => root.querySelector(sel);
      const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

      const viewCover = $("#view-cover");
      const viewToc = $("#view-toc");
      const viewReader = $("#view-reader");
      const readerMain = $("#reader-main");
      const progressFill = $("#progress-fill");
      const progressTrack = $(".progress-track");
      const fnPopover = $("#fn-popover");
      const fnPopoverLabel = $("#fn-popover-label");
      const fnPopoverBody = $("#fn-popover-body");
      const imgLightbox = $("#img-lightbox");
      const imgLightboxPanel = $("#img-lightbox-panel");
      const imgLightboxImg = $("#img-lightbox-img");
      const imgLightboxDiagram = $("#img-lightbox-diagram");
      const imgLightboxDiagramLabel = $("#img-lightbox-diagram-label");
      const imgLightboxDiagramTitle = $("#img-lightbox-diagram-title");
      const imgLightboxDiagramBody = $("#img-lightbox-diagram-body");
      const imgLightboxCap = $("#img-lightbox-cap");
      const patchFab = $("#patch-fab");
      const patchDrawer = $("#patch-drawer");
      const patchBackdrop = $("#patch-backdrop");
      const searchInput = $("#book-search");
      const searchResults = $("#search-results");
      const drawerBackdrop = $("#drawer-backdrop");
      const resumeBtn = $("#resume-btn");
      const layoutToggleBtn = $("#layout-toggle-btn");
      const coverBookSpread = $("#cover-book-spread");
      const tocSpreadFrame = $("#toc-spread-frame");
      const bookSpreadFrame = $("#book-spread-frame");
      const bookViewport = $("#book-viewport");
      const bookHeadLeft = $("#book-head-left");
      const bookHeadRight = $("#book-head-right");
      const bookPageLeft = $("#book-page-left");
      const bookPageRight = $("#book-page-right");
      const bookPageStatus = $("#book-page-status");
      const bookPrevBtn = $("#book-prev-btn");
      const bookNextBtn = $("#book-next-btn");
      const bookMobilePrev = $("#book-mobile-prev");
      const bookMobileNext = $("#book-mobile-next");

      function isBookReaderActive() {
        return (
          state.view === "reader" &&
          state.layout === "desktop" &&
          !readerMain.classList.contains("full-book-mode")
        );
      }

      function isBookFlowMode() {
        return state.layout === "desktop" && state.view !== "full";
      }

      function animateBookFlip(el, delta) {
        if (!el) return;
        el.classList.remove("is-book-flip-next", "is-book-flip-prev");
        void el.offsetWidth;
        const cls = delta >= 0 ? "is-book-flip-next" : "is-book-flip-prev";
        el.classList.add(cls);
        setTimeout(() => el.classList.remove(cls), 120);
      }

      // Load saved prefs
      function loadPrefs() {
        try {
          const theme = localStorage.getItem(STORAGE_PREFIX + "theme") || "light";
          const size = localStorage.getItem(STORAGE_PREFIX + "size") || "md";
          const savedLayout = localStorage.getItem(STORAGE_PREFIX + "layout");
          let layout;
          if (savedLayout === "desktop" || savedLayout === "book") layout = "desktop";
          else if (savedLayout === "mobile" || savedLayout === "scroll") layout = "mobile";
          else layout = window.innerWidth >= 960 ? "desktop" : "mobile";
          const lastSlug = localStorage.getItem(STORAGE_PREFIX + "lastSlug");
          const savedRead = JSON.parse(localStorage.getItem(STORAGE_PREFIX + "read") || "[]");
          savedRead.forEach((s) => state.readSet.add(s));
          applyTheme(theme, false);
          applySize(size, false);
          applyLayout(layout, false);
          if (lastSlug && CHAPTERS.some((c) => c.slug === lastSlug)) {
            state.slug = lastSlug;
            if (resumeBtn) {
              const ch = CHAPTERS.find((c) => c.slug === lastSlug);
              resumeBtn.textContent = "이어 읽기 (" + ch.badge + ")";
              resumeBtn.hidden = false;
              resumeBtn.onclick = () => openChapter(lastSlug);
            }
          }
          refreshReadDots();
        } catch (_) {}
      }

      function savePref(key, val) {
        try { localStorage.setItem(STORAGE_PREFIX + key, val); } catch (_) {}
      }

      function applyTheme(mode, persist = true) {
        document.documentElement.setAttribute("data-theme", mode);
        $$("[data-set-theme]").forEach((btn) => {
          btn.setAttribute("aria-pressed", btn.dataset.setTheme === mode ? "true" : "false");
        });
        if (persist) savePref("theme", mode);
      }

      function applySize(sz, persist = true) {
        const ratio = book.totalSpreads > 1 ? book.spreadIdx / (book.totalSpreads - 1) : 0;
        document.documentElement.setAttribute("data-size", sz);
        if (persist) savePref("size", sz);
        if (isBookReaderActive()) {
          requestAnimationFrame(() => recalcBookLayout({ ratio, instant: true }));
        } else if (state.layout === "desktop") {
          requestAnimationFrame(() => measureAllBookPages(true));
        }
      }

      function clearBookArticleVars() {
        $$(".chapter-article").forEach((art) => {
          art.style.removeProperty("--vp-w");
          art.style.removeProperty("--vp-h");
          art.style.removeProperty("--col-w");
          art.style.removeProperty("--col-g");
          art.style.removeProperty("--spread-step");
          art.style.removeProperty("--spread-idx");
          art.classList.remove("is-no-anim");
        });
      }

      function syncLayoutButtonLabel() {
        if (!layoutToggleBtn) return;
        if (state.layout === "desktop") {
          layoutToggleBtn.textContent = "데스크톱";
          layoutToggleBtn.setAttribute("title", "현재 데스크톱(2쪽 펼침) 보기 · 누르면 모바일(세로 스크롤)로 전환");
        } else {
          layoutToggleBtn.textContent = "모바일";
          layoutToggleBtn.setAttribute("title", "현재 모바일(세로 스크롤) 보기 · 누르면 데스크톱(2쪽 펼침)으로 전환");
        }
      }

      function syncBodyBookClasses() {
        const isBookReader = isBookReaderActive();
        const isBookView =
          isBookReader ||
          (state.layout === "desktop" && (state.view === "cover" || state.view === "toc"));
        document.body.classList.toggle("is-book-view", isBookView);
        document.body.classList.toggle("is-book-reader", isBookReader);
      }

      function applyLayout(mode, persist = true) {
        state.layout = mode === "mobile" || mode === "scroll" ? "mobile" : "desktop";
        document.documentElement.setAttribute("data-layout", state.layout);
        viewReader.classList.toggle("is-book-mode", state.layout === "desktop");
        syncLayoutButtonLabel();
        syncBodyBookClasses();
        if (persist) savePref("layout", state.layout);
        closeMobileDrawer();
        closePopover();
        if (typeof closeHlViewer === "function") closeHlViewer();
        if (typeof hideSelBar === "function") hideSelBar();

        if (state.layout === "mobile") {
          clearBookArticleVars();
          resetPageTurnState(200);
          updateProgress();
        } else if (state.view === "reader" && !readerMain.classList.contains("full-book-mode")) {
          scrollTopInstant();
          requestAnimationFrame(() => recalcBookLayout({ instant: true, forceAll: true }));
        } else {
          scrollTopInstant();
          requestAnimationFrame(() => measureAllBookPages(false));
        }
      }

      function getActiveChapterArticle() {
        return document.getElementById("ch-" + state.slug);
      }

      function syncBookChrome() {
        if (!isBookReaderActive()) return;
        const ch = CHAPTERS.find((c) => c.slug === state.slug);
        if (!ch) return;

        if (bookHeadLeft) bookHeadLeft.textContent = "게임 기획자, 보드게임을 출시하다";
        if (bookHeadRight) {
          const isSpecial = ch.slug === "00-prologue" || ch.slug === "99-epilogue" || ch.slug === "appendix-bgg-faq";
          bookHeadRight.textContent = isSpecial ? ch.badge : ch.shortTitle;
        }

        const startP = ch.startPage || 1;
        const totalP = book.totalBookPages || CHAPTERS.reduce((s, c) => s + (c.pageCount || 1), 0);
        const globalLeft = startP + book.spreadIdx * book.pagesPerSpread;
        const globalRight = Math.min(startP + book.totalCols - 1, globalLeft + book.pagesPerSpread - 1);

        if (bookPageLeft) bookPageLeft.textContent = String(globalLeft);
        if (bookPageRight) {
          bookPageRight.textContent =
            book.pagesPerSpread === 2 && globalRight > globalLeft ? String(globalRight) : "";
        }
        if (bookPageStatus) {
          bookPageStatus.textContent = globalLeft + " / " + totalP + "p";
        }

        const prevLabel =
          book.spreadIdx > 0 ? "이전 쪽" : ch.index > 0 ? "이전 편" : "차례";
        const nextLabel =
          book.spreadIdx < book.totalSpreads - 1
            ? "다음 쪽"
            : ch.index < CHAPTERS.length - 1
            ? "다음 편"
            : "표지";

        if (bookPrevBtn) bookPrevBtn.setAttribute("title", prevLabel + " (← / 휠 위)");
        if (bookNextBtn) bookNextBtn.setAttribute("title", nextLabel + " (→ / 휠 아래)");
        if (bookMobilePrev) bookMobilePrev.textContent = "‹ " + (book.spreadIdx > 0 ? "이전" : ch.index > 0 ? "이전 편" : "차례");
        if (bookMobileNext) bookMobileNext.textContent = (book.spreadIdx < book.totalSpreads - 1 ? "다음" : ch.index < CHAPTERS.length - 1 ? "다음 편" : "표지") + " ›";
      }

      function setBookSpreadIndex(idx, instant = false) {
        const art = getActiveChapterArticle();
        if (!art) return;
        const clamped = Math.max(0, Math.min(book.totalSpreads - 1, idx));
        const changed = clamped !== book.spreadIdx;
        book.spreadIdx = clamped;
        art.style.setProperty("--spread-idx", String(clamped));
        if (!instant && changed && bookViewport) {
          bookViewport.classList.remove("is-book-page-fade");
          void bookViewport.offsetWidth;
          bookViewport.classList.add("is-book-page-fade");
        }
        syncBookChrome();
        updateProgress();
      }

      function jumpToBookElement(el, instant = false) {
        if (!isBookReaderActive() || !el) return;
        const art = getActiveChapterArticle();
        if (!art || !art.contains(el)) return;
        const artRect = art.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const relX = elRect.left - artRect.left;
        const colIdx = Math.max(0, Math.floor((relX + 4) / book.colPitch));
        const targetSpread = Math.floor(colIdx / book.pagesPerSpread);
        setBookSpreadIndex(targetSpread, instant);
      }

      function measureArticleCols(art, vpW, vpH, colW, colGap, colPitch, spreadStep) {
        art.classList.add("is-no-anim");
        art.style.setProperty("--vp-w", vpW + "px");
        art.style.setProperty("--vp-h", vpH + "px");
        art.style.setProperty("--col-w", colW + "px");
        art.style.setProperty("--col-g", colGap + "px");
        art.style.setProperty("--spread-step", String(spreadStep));
        art.style.setProperty("--spread-idx", "0");
        void art.offsetWidth;

        const rawCols = Math.max(1, Math.round((art.scrollWidth + colGap) / colPitch));
        let contentCols = rawCols;
        try {
          const artLeft = art.getBoundingClientRect().left;
          let maxRight = 0;
          const blocks = art.querySelectorAll(".part-divider, .chapter-header, .chapter-prose > *, .chapter-footnotes");
          for (let i = 0; i < blocks.length; i++) {
            const b = blocks[i];
            if (b.hidden) continue;
            const rects = b.getClientRects();
            for (let j = 0; j < rects.length; j++) {
              const r = rects[j];
              if (r.width > 0.5 && r.height > 0.5) {
                const relR = r.right - artLeft;
                if (relR > maxRight) maxRight = relR;
              }
            }
          }
          if (maxRight > 4) {
            const measuredCols = Math.max(1, Math.ceil((maxRight - 2) / colPitch));
            if (measuredCols < rawCols) contentCols = measuredCols;
          }
        } catch (_) {}
        return Math.max(1, contentCols);
      }

      function syncTocPageLabels() {
        let cursor = 1;
        for (let i = 0; i < CHAPTERS.length; i++) {
          const c = CHAPTERS[i];
          c.startPage = cursor;
          cursor += Math.max(1, c.pageCount || 1);
          const bodyStart = c.startPage + (c.isPartStart && state.layout === "desktop" ? 1 : 0);
          $$('[data-toc-page="' + c.slug + '"]').forEach((el) => {
            el.textContent = bodyStart + "p";
          });
        }
        book.totalBookPages = Math.max(1, cursor - 1);
        $$("[data-book-total-pages]").forEach((el) => {
          el.textContent = "총 " + book.totalBookPages + "p";
        });
      }

      function measureAllBookPages(force = false) {
        if (state.layout !== "desktop" || !bookViewport) return;
        const wasReaderHidden = viewReader.hidden;
        const prevInlineStyle = viewReader.style.cssText;
        if (wasReaderHidden) {
          viewReader.style.cssText =
            "position:fixed;left:0;right:0;top:calc(var(--topbar-h) + 3px);visibility:hidden;pointer-events:none;z-index:-1;";
          viewReader.hidden = false;
        }
        const vpW = Math.floor(bookViewport.clientWidth);
        const vpH = Math.floor(bookViewport.clientHeight);
        if (vpW >= 100 && vpH >= 100) {
          const pagesPerSpread = window.innerWidth >= 960 ? 2 : 1;
          let colW;
          let colGap;
          if (pagesPerSpread === 2) {
            const targetGap = vpW >= 920 ? 80 : 64;
            colW = Math.floor((vpW - targetGap) / 2);
            colGap = vpW - colW * 2;
          } else {
            colW = vpW;
            colGap = 32;
          }
          const colPitch = colW + colGap;
          const spreadStep = colPitch * pagesPerSpread;
          const cacheKey =
            vpW + "x" + vpH + ":" + pagesPerSpread + ":" +
            document.documentElement.getAttribute("data-font") + ":" +
            document.documentElement.getAttribute("data-size");

          if (force || book.pagesCacheKey !== cacheKey) {
            const activeSlug = state.slug;
            const allArts = $$(".chapter-article");
            allArts.forEach((el) => { el.hidden = true; });
            for (let i = 0; i < CHAPTERS.length; i++) {
              const chItem = CHAPTERS[i];
              const a = document.getElementById("ch-" + chItem.slug);
              if (!a) continue;
              a.hidden = false;
              chItem.pageCount = measureArticleCols(a, vpW, vpH, colW, colGap, colPitch, spreadStep);
              a.hidden = true;
            }
            allArts.forEach((el) => {
              el.hidden = el.dataset.slug !== activeSlug;
            });
            book.pagesCacheKey = cacheKey;
            syncTocPageLabels();
          }
        }
        if (wasReaderHidden) {
          viewReader.hidden = true;
          viewReader.style.cssText = prevInlineStyle;
        }
      }

      function recalcBookLayout(opts = {}) {
        if (!isBookReaderActive() || !bookViewport) return;
        const art = getActiveChapterArticle();
        if (!art || art.hidden) return;

        const vpW = Math.floor(bookViewport.clientWidth);
        const vpH = Math.floor(bookViewport.clientHeight);
        if (vpW < 100 || vpH < 100) return;

        const pagesPerSpread = window.innerWidth >= 960 ? 2 : 1;
        let colW;
        let colGap;
        if (pagesPerSpread === 2) {
          const targetGap = vpW >= 920 ? 80 : 64;
          colW = Math.floor((vpW - targetGap) / 2);
          colGap = vpW - colW * 2;
        } else {
          colW = vpW;
          colGap = 32;
        }
        const colPitch = colW + colGap;
        const spreadStep = colPitch * pagesPerSpread;

        book.pagesPerSpread = pagesPerSpread;
        book.colW = colW;
        book.colGap = colGap;
        book.colPitch = colPitch;
        book.spreadStep = spreadStep;

        const cacheKey =
          vpW + "x" + vpH + ":" + pagesPerSpread + ":" +
          document.documentElement.getAttribute("data-font") + ":" +
          document.documentElement.getAttribute("data-size");
        if (opts.forceAll || book.pagesCacheKey !== cacheKey) {
          measureAllBookPages(true);
        }

        const contentCols = measureArticleCols(art, vpW, vpH, colW, colGap, colPitch, spreadStep);
        const activeCh = CHAPTERS.find((c) => c.slug === state.slug);
        if (activeCh && activeCh.pageCount !== contentCols) {
          activeCh.pageCount = contentCols;
          syncTocPageLabels();
        }

        book.totalCols = contentCols;
        book.totalSpreads = Math.max(1, Math.ceil(book.totalCols / pagesPerSpread));

        let nextSpread = book.spreadIdx;
        if (opts.anchorEl && art.contains(opts.anchorEl)) {
          const artLeft = art.getBoundingClientRect().left;
          const elLeft = opts.anchorEl.getBoundingClientRect().left;
          const colIdx = Math.max(0, Math.floor((elLeft - artLeft + 4) / colPitch));
          nextSpread = Math.floor(colIdx / pagesPerSpread);
        } else if (opts.atEnd) {
          nextSpread = book.totalSpreads - 1;
        } else if (typeof opts.ratio === "number") {
          nextSpread = Math.round(opts.ratio * (book.totalSpreads - 1));
        } else if (typeof opts.spreadIdx === "number") {
          nextSpread = opts.spreadIdx;
        }

        setBookSpreadIndex(nextSpread, opts.instant !== false);
      }

      function goBookSpread(delta) {
        if (!isBookReaderActive()) return;
        closePopover();
        if (typeof closeHlViewer === "function") closeHlViewer();
        if (typeof hideSelBar === "function") hideSelBar();

        const nextIdx = book.spreadIdx + delta;
        if (nextIdx >= 0 && nextIdx < book.totalSpreads) {
          setBookSpreadIndex(nextIdx, false);
          return;
        }

        const ch = CHAPTERS.find((c) => c.slug === state.slug);
        if (!ch) return;

        if (delta > 0) {
          if (ch.index < CHAPTERS.length - 1) {
            openChapter(CHAPTERS[ch.index + 1].slug, null, false, false);
            animateBookFlip(bookSpreadFrame, 1);
          } else {
            openView("cover");
            animateBookFlip(coverBookSpread, 1);
          }
        } else if (delta < 0) {
          if (ch.index > 0) {
            openChapter(CHAPTERS[ch.index - 1].slug, null, false, true);
            animateBookFlip(bookSpreadFrame, -1);
          } else {
            openView("toc");
            animateBookFlip(tocSpreadFrame, -1);
          }
        }
      }

      // Unified linear e-book flow across Cover <-> TOC <-> Chapters (p.1..N)
      function goBookFlow(delta) {
        if (!isBookFlowMode() || !delta) return;
        if (state.view === "cover") {
          if (delta > 0) {
            openView("toc");
            animateBookFlip(tocSpreadFrame, 1);
          }
          return;
        }
        if (state.view === "toc") {
          if (delta > 0) {
            openChapter("00-prologue", null, false, false);
            animateBookFlip(bookSpreadFrame, 1);
          } else {
            openView("cover");
            animateBookFlip(coverBookSpread, -1);
          }
          return;
        }
        if (state.view === "reader") {
          goBookSpread(delta);
        }
      }

      function refreshReadDots() {
        $$("[data-read-dot], [data-side-dot]").forEach((dot) => {
          const s = dot.dataset.readDot || dot.dataset.sideDot;
          dot.classList.toggle("is-read", state.readSet.has(s));
        });
      }

      function closePopover() {
        fnPopover.hidden = true;
        if (state.activeFnBtn) {
          state.activeFnBtn.setAttribute("aria-expanded", "false");
          state.activeFnBtn = null;
        }
      }

      function closeMobileDrawer() {
        viewReader.classList.remove("drawer-open");
        drawerBackdrop.hidden = true;
      }

      function setTopNavActive(viewName) {
        ["cover", "toc", "reader", "full"].forEach((v) => {
          const el = $("#nav-" + v);
          if (el) el.setAttribute("aria-current", v === viewName ? "page" : "false");
        });
      }

      function updateProgress() {
        if (state.view === "cover" || state.view === "toc") {
          const pct = Math.round((state.readSet.size / CHAPTERS.length) * 100);
          progressFill.style.width = pct + "%";
          progressTrack.setAttribute("aria-valuenow", String(pct));
          return;
        }
        if (isBookReaderActive()) {
          const pct =
            book.totalSpreads <= 1
              ? 100
              : Math.round((book.spreadIdx / (book.totalSpreads - 1)) * 100);
          progressFill.style.width = pct + "%";
          progressTrack.setAttribute("aria-valuenow", String(pct));
          return;
        }
        const docEl = document.documentElement;
        const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
        progressFill.style.width = pct + "%";
        progressTrack.setAttribute("aria-valuenow", String(pct));
      }

      function rewireChapterFooterNav() {
        const ch = CHAPTERS.find((c) => c.slug === state.slug);
        if (!ch) return;
        const nav = $('[data-chapter-nav="' + ch.slug + '"]');
        if (!nav) return;

        const prevSlug = ch.index > 0 ? CHAPTERS[ch.index - 1].slug : null;
        const nextSlug = ch.index < CHAPTERS.length - 1 ? CHAPTERS[ch.index + 1].slug : null;

        const prevCh = prevSlug ? CHAPTERS.find((c) => c.slug === prevSlug) : null;
        const nextCh = nextSlug ? CHAPTERS.find((c) => c.slug === nextSlug) : null;

        nav.innerHTML =
          '<div class="nav-slot nav-prev">' +
          (prevCh
            ? '<button type="button" class="nav-card-btn" data-open-chapter="' + prevCh.slug + '"><span class="mono-label muted-text">← 이전 편</span><span class="nav-card-title">' + prevCh.fullTitle + "</span></button>"
            : '<button type="button" class="nav-card-btn" data-open-view="toc"><span class="mono-label muted-text">← 차례로</span><span class="nav-card-title">전체 차례</span></button>') +
          '</div><div class="nav-slot nav-next">' +
          (nextCh
            ? '<button type="button" class="nav-card-btn nav-card-primary" data-open-chapter="' + nextCh.slug + '"><span class="mono-label">다음 편 →</span><span class="nav-card-title">' + nextCh.fullTitle + "</span></button>"
            : '<button type="button" class="nav-card-btn nav-card-primary" data-open-view="cover"><span class="mono-label">표지로 →</span><span class="nav-card-title">처음 화면으로</span></button>') +
          "</div>";
      }

      const BASE_TITLE = "게임 기획자, 보드게임을 출시하다 — 공솔";

      function cloneSvgForLightbox(svgEl) {
        const clone = svgEl.cloneNode(true);
        const idMap = new Map();
        clone.querySelectorAll("[id]").forEach((el) => {
          const oldId = el.getAttribute("id");
          if (!oldId) return;
          const newId = "lb-" + oldId;
          idMap.set(oldId, newId);
          el.setAttribute("id", newId);
        });
        if (idMap.size) {
          const urlAttrs = ["marker-start", "marker-mid", "marker-end", "fill", "stroke", "clip-path", "mask", "filter"];
          clone.querySelectorAll("*").forEach((el) => {
            urlAttrs.forEach((attr) => {
              const val = el.getAttribute(attr);
              if (!val || !val.includes("url(#")) return;
              const next = val.replace(/url\(#([^)]+)\)/g, (m, ref) => (idMap.has(ref) ? "url(#" + idMap.get(ref) + ")" : m));
              if (next !== val) el.setAttribute(attr, next);
            });
            const href = el.getAttribute("href") || el.getAttribute("xlink:href");
            if (href && href.startsWith("#") && idMap.has(href.slice(1))) {
              el.setAttribute("href", "#" + idMap.get(href.slice(1)));
            }
          });
        }
        return clone;
      }

      function openLightbox(src, cap, fallback) {
        if (!imgLightbox || !imgLightboxImg || !src) return;
        if (imgLightboxDiagram) imgLightboxDiagram.hidden = true;
        if (imgLightboxDiagramBody) imgLightboxDiagramBody.innerHTML = "";
        if (imgLightboxPanel) imgLightboxPanel.classList.remove("is-diagram");
        imgLightboxImg.hidden = false;
        imgLightboxImg.dataset.fallbackApplied = "";
        imgLightboxImg.dataset.fallbackSrc = fallback || "";
        imgLightboxImg.src = src;
        imgLightboxImg.alt = cap || "";
        imgLightboxCap.textContent = cap || "";
        imgLightboxCap.hidden = !cap;
        imgLightbox.setAttribute("aria-label", "이미지 확대 보기");
        imgLightbox.hidden = false;
      }

      function openDiagramLightbox(triggerEl) {
        if (!imgLightbox || !imgLightboxDiagram || !imgLightboxDiagramBody || !triggerEl) return;
        const fig = triggerEl.closest(".editorial-diagram");
        const svg = fig && fig.querySelector(".diagram-stage svg");
        if (!fig || !svg) return;
        const labelEl = fig.querySelector(".diagram-head .mono-label");
        const titleEl = fig.querySelector(".diagram-head .diagram-title");
        const capText = fig.dataset.zoomCap || (fig.querySelector(".figure-caption") && fig.querySelector(".figure-caption").textContent.trim()) || "";

        if (imgLightboxImg) {
          imgLightboxImg.hidden = true;
          imgLightboxImg.src = "";
        }
        if (imgLightboxPanel) imgLightboxPanel.classList.add("is-diagram");
        if (imgLightboxDiagramLabel) imgLightboxDiagramLabel.textContent = labelEl ? labelEl.textContent.trim() : "";
        if (imgLightboxDiagramTitle) imgLightboxDiagramTitle.textContent = titleEl ? titleEl.textContent.trim() : "";
        imgLightboxDiagramBody.innerHTML = "";
        imgLightboxDiagramBody.appendChild(cloneSvgForLightbox(svg));
        imgLightboxDiagramBody.scrollLeft = 0;
        imgLightboxDiagram.hidden = false;
        imgLightboxCap.textContent = capText;
        imgLightboxCap.hidden = !capText;
        imgLightbox.setAttribute("aria-label", "도판 확대 보기");
        imgLightbox.hidden = false;
      }

      // Global image fallback: if relative assets/ fails in a standalone preview, fall back to published URL
      document.addEventListener("error", (e) => {
        const img = e.target;
        if (!img || img.tagName !== "IMG") return;
        const fb = img.dataset.fallbackSrc;
        if (fb && img.dataset.fallbackApplied !== "1" && img.src !== fb) {
          img.dataset.fallbackApplied = "1";
          img.src = fb;
        }
      }, true);

      function closeLightbox() {
        if (!imgLightbox || imgLightbox.hidden) return;
        imgLightbox.hidden = true;
        if (imgLightboxImg) {
          imgLightboxImg.src = "";
          imgLightboxImg.hidden = false;
        }
        if (imgLightboxDiagram) imgLightboxDiagram.hidden = true;
        if (imgLightboxDiagramBody) imgLightboxDiagramBody.innerHTML = "";
        if (imgLightboxPanel) imgLightboxPanel.classList.remove("is-diagram");
      }

      function openPatchDrawer() {
        if (!patchDrawer) return;
        closePopover();
        closeLightbox();
        closeMobileDrawer();
        patchDrawer.hidden = false;
        if (patchBackdrop) patchBackdrop.hidden = false;
        if (patchFab) patchFab.setAttribute("aria-expanded", "true");
      }

      function closePatchDrawer() {
        if (!patchDrawer || patchDrawer.hidden) return;
        patchDrawer.hidden = true;
        if (patchBackdrop) patchBackdrop.hidden = true;
        if (patchFab) patchFab.setAttribute("aria-expanded", "false");
      }

      function slugToHash(slug) {
        if (slug === "00-prologue") return "prologue";
        if (slug === "99-epilogue") return "epilogue";
        if (slug === "appendix-bgg-faq") return "faq";
        const m = slug.match(/^\\d{2}-(ch\\d{2})$/);
        return m ? m[1] : "ch-" + slug;
      }

      function hashToSlug(raw) {
        const key = (raw || "").trim().toLowerCase();
        if (key === "prologue" || key === "00-prologue" || key === "ch-00-prologue") return "00-prologue";
        if (key === "epilogue" || key === "99-epilogue" || key === "ch-99-epilogue") return "99-epilogue";
        if (key === "faq" || key === "appendix" || key === "appendix-bgg-faq" || key === "ch-appendix-bgg-faq") return "appendix-bgg-faq";
        const shortCh = key.match(/^(?:ch-?)?(\\d{1,2})$/);
        if (shortCh) {
          const num = shortCh[1].padStart(2, "0");
          const found = CHAPTERS.find((c) => c.slug === num + "-ch" + num);
          if (found) return found.slug;
        }
        const stripped = key.startsWith("ch-") ? key.slice(3) : key;
        const exact = CHAPTERS.find((c) => c.slug === stripped);
        return exact ? exact.slug : null;
      }

      function openView(viewName, skipHash = false) {
        closePopover();
        closeLightbox();
        closePatchDrawer();
        closeMobileDrawer();
        if (typeof closeHlViewer === "function") closeHlViewer();
        if (typeof hideSelBar === "function") hideSelBar();
        state.view = viewName;
        setTopNavActive(viewName);

        viewCover.hidden = viewName !== "cover";
        viewToc.hidden = viewName !== "toc";
        viewReader.hidden = viewName !== "reader" && viewName !== "full";

        if (viewName === "full") {
          viewReader.classList.add("is-full-mode");
          readerMain.classList.add("full-book-mode");
          clearBookArticleVars();
          $$(".chapter-article").forEach((a) => (a.hidden = false));
          document.title = "전체 펼쳐 읽기 — " + BASE_TITLE;
          if (!skipHash) safeReplaceHash("#full");
          scrollTopInstant();
          if (typeof renderVisibleEdits === "function") renderVisibleEdits();
          if (typeof renderVisibleHighlights === "function") renderVisibleHighlights();
          if (typeof renderReviewDrawer === "function" && typeof fbState !== "undefined" && fbState.reviewActive) renderReviewDrawer();
        } else if (viewName === "reader") {
          viewReader.classList.remove("is-full-mode");
          readerMain.classList.remove("full-book-mode");
          openChapter(state.slug, null, skipHash);
          return;
        } else if (viewName === "toc") {
          document.title = "차례 — " + BASE_TITLE;
          $$(".toc-item-btn").forEach((b) => b.classList.toggle("is-current", b.dataset.openChapter === state.slug));
          if (state.layout === "desktop") {
            requestAnimationFrame(() => measureAllBookPages(false));
          }
          if (!skipHash) safeReplaceHash("#toc");
          scrollTopInstant();
          if (typeof renderReviewDrawer === "function" && typeof fbState !== "undefined" && fbState.reviewActive) renderReviewDrawer();
        } else {
          document.title = BASE_TITLE;
          if (!skipHash) safeReplaceHash("#cover");
          scrollTopInstant();
          if (typeof renderVisibleEdits === "function") renderVisibleEdits();
          if (typeof renderVisibleHighlights === "function") renderVisibleHighlights();
          if (typeof renderReviewDrawer === "function" && typeof fbState !== "undefined" && fbState.reviewActive) renderReviewDrawer();
        }
        resetPageTurnState(280);
        syncBodyBookClasses();
        updateProgress();
      }

      function openChapter(slug, secId = null, skipHash = false, startAtEnd = false) {
        const ch = CHAPTERS.find((c) => c.slug === slug);
        if (!ch) return;
        closePopover();
        closeLightbox();
        closePatchDrawer();
        closeMobileDrawer();
        if (typeof closeHlViewer === "function") closeHlViewer();
        if (typeof hideSelBar === "function") hideSelBar();

        state.view = "reader";
        state.slug = slug;
        state.readSet.add(slug);
        savePref("lastSlug", slug);
        savePref("read", JSON.stringify(Array.from(state.readSet)));
        refreshReadDots();

        if (resumeBtn) {
          resumeBtn.textContent = "이어 읽기 (" + ch.badge + ")";
          resumeBtn.hidden = false;
          resumeBtn.onclick = () => openChapter(slug);
        }

        setTopNavActive("reader");
        viewCover.hidden = true;
        viewToc.hidden = true;
        viewReader.hidden = false;
        viewReader.classList.remove("is-full-mode");
        readerMain.classList.remove("full-book-mode");

        $$(".chapter-article").forEach((art) => {
          art.hidden = art.dataset.slug !== slug;
        });

        $$(".side-ch-btn").forEach((btn) => {
          btn.classList.toggle("is-active", btn.dataset.openChapter === slug);
        });
        $$(".side-sec-list").forEach((ul) => {
          ul.hidden = ul.dataset.sideSecs !== slug;
        });

        document.title = ch.fullTitle + " — " + BASE_TITLE;
        if (!skipHash) safeReplaceHash("#" + slugToHash(slug));

        rewireChapterFooterNav();
        if (typeof closeInlineEditor === "function") closeInlineEditor();
        if (typeof renderVisibleEdits === "function") renderVisibleEdits();
        if (typeof renderVisibleHighlights === "function") renderVisibleHighlights();
        if (typeof renderReviewDrawer === "function" && typeof fbState !== "undefined" && fbState.reviewActive) renderReviewDrawer();

        if (isBookReaderActive()) {
          scrollTopInstant();
          const anchorEl = secId ? document.getElementById(secId) : null;
          recalcBookLayout({
            spreadIdx: 0,
            atEnd: Boolean(startAtEnd && !anchorEl),
            anchorEl,
            instant: true,
          });
          // Re-measure one frame later in case webfonts or images settled
          requestAnimationFrame(() => {
            recalcBookLayout({
              spreadIdx: startAtEnd && !anchorEl ? undefined : book.spreadIdx,
              atEnd: Boolean(startAtEnd && !anchorEl),
              anchorEl,
              instant: true,
            });
          });
        } else if (secId) {
          const target = document.getElementById(secId);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          scrollTopInstant();
        }
        resetPageTurnState(280);
        syncBodyBookClasses();
        updateProgress();
      }

      function openFootnote(btn) {
        if (state.activeFnBtn === btn && !fnPopover.hidden) {
          closePopover();
          return;
        }
        closePopover();
        const chSlug = btn.dataset.fnChapter;
        const fnId = btn.dataset.fnId;
        const data = FOOTNOTES[chSlug] && FOOTNOTES[chSlug][fnId];
        if (!data) return;

        state.activeFnBtn = btn;
        btn.setAttribute("aria-expanded", "true");
        fnPopoverLabel.textContent = data.chapterBadge + " · 각주 " + data.num;
        fnPopoverBody.innerHTML = data.defHtml;
        fnPopover.hidden = false;
        state.popoverScrollY = window.scrollY;

        const rect = btn.getBoundingClientRect();
        const popRect = fnPopover.getBoundingClientRect();
        const vpH = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
        let top = rect.bottom + 10;
        if (top + popRect.height > vpH - 16) {
          top = Math.max(68, rect.top - popRect.height - 10);
        }
        top = Math.max(68, Math.min(vpH - popRect.height - 12, top));
        let left = rect.left - popRect.width / 2 + rect.width / 2;
        left = Math.max(14, Math.min(window.innerWidth - popRect.width - 14, left));
        fnPopover.style.top = top + "px";
        fnPopover.style.left = left + "px";
      }

      let hadSelectionOnPointerDown = false;
      document.addEventListener("pointerdown", () => {
        const curSel = window.getSelection ? window.getSelection() : null;
        hadSelectionOnPointerDown = Boolean(curSel && !curSel.isCollapsed && curSel.toString().trim().length > 0);
      }, { passive: true });

      // Global click delegation
      document.addEventListener("click", (e) => {
        if (e.target.closest("#patch-fab")) {
          if (patchDrawer && !patchDrawer.hidden) closePatchDrawer();
          else openPatchDrawer();
          return;
        }
        if (e.target.closest("#patch-drawer-close") || e.target === patchBackdrop) {
          closePatchDrawer();
          return;
        }
        const patchFilterBtn = e.target.closest("[data-patch-filter]");
        if (patchFilterBtn) {
          const ver = patchFilterBtn.dataset.patchFilter;
          $$("[data-patch-filter]").forEach((b) => {
            const active = b.dataset.patchFilter === ver;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-selected", active ? "true" : "false");
          });
          $$(".patch-release").forEach((card) => {
            card.hidden = ver !== "all" && card.dataset.patchVer !== ver;
          });
          return;
        }
        const patchJumpBtn = e.target.closest("[data-patch-jump]");
        if (patchJumpBtn) {
          openChapter(patchJumpBtn.dataset.patchJump);
          return;
        }

        const diagramZoomTarget = e.target.closest("[data-zoom-diagram]");
        if (diagramZoomTarget) {
          openDiagramLightbox(diagramZoomTarget);
          return;
        }

        const zoomTarget = e.target.closest("[data-zoom-src], [data-zoom-self]");
        if (zoomTarget) {
          const zSrc = zoomTarget.hasAttribute("data-zoom-self")
            ? (zoomTarget.querySelector("img") && zoomTarget.querySelector("img").src) || ""
            : zoomTarget.dataset.zoomSrc;
          openLightbox(zSrc, zoomTarget.dataset.zoomCap || "", zoomTarget.dataset.zoomFallback || "");
          return;
        }
        if (
          imgLightbox &&
          !imgLightbox.hidden &&
          (e.target === imgLightbox || e.target === imgLightboxPanel || e.target.closest("#img-lightbox-close"))
        ) {
          closeLightbox();
          return;
        }

        const ptCueBtn = e.target.closest("[data-page-turn-cue]");
        if (ptCueBtn) {
          commitPageTurn(ptCueBtn.dataset.ptDir || "next", true);
          return;
        }

        const fnBtn = e.target.closest(".fn-trigger");
        if (fnBtn) {
          openFootnote(fnBtn);
          return;
        }

        if (!fnPopover.hidden && !e.target.closest("#fn-popover")) {
          closePopover();
        }

        const scrollTargetBtn = e.target.closest("[data-scroll-target]");
        if (scrollTargetBtn) {
          const targetEl = document.getElementById(scrollTargetBtn.dataset.scrollTarget);
          if (targetEl) targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }

        const flowBtn = e.target.closest("[data-book-flow]");
        if (flowBtn) {
          const dir = Number(flowBtn.dataset.bookFlow) || 0;
          if (dir) goBookFlow(dir);
          return;
        }

        const viewBtn = e.target.closest("[data-open-view]");
        if (viewBtn) {
          openView(viewBtn.dataset.openView);
          return;
        }

        const chBtn = e.target.closest("[data-open-chapter]");
        if (chBtn) {
          const targetSlug = chBtn.dataset.openChapter;
          if (chBtn.classList.contains("part-divider-link") && state.view === "reader" && state.slug === targetSlug) {
            const art = document.getElementById("ch-" + targetSlug);
            const hdr = art && art.querySelector(".chapter-header");
            if (hdr && !isBookReaderActive()) {
              hdr.scrollIntoView({ behavior: "smooth", block: "start" });
            }
            return;
          }
          openChapter(targetSlug);
          return;
        }

        const jumpSec = e.target.closest("[data-jump-sec]");
        if (jumpSec) {
          openChapter(jumpSec.dataset.jumpChapter, jumpSec.dataset.jumpSec);
          return;
        }

        const scrollSec = e.target.closest("[data-scroll-sec]");
        if (scrollSec) {
          const target = document.getElementById(scrollSec.dataset.scrollSec);
          if (target) {
            if (isBookReaderActive()) jumpToBookElement(target, false);
            else target.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          return;
        }

        const backRef = e.target.closest("[data-back-ref]");
        if (backRef) {
          const target = document.getElementById(backRef.dataset.backRef);
          if (target) {
            if (isBookReaderActive()) jumpToBookElement(target, false);
            else target.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          return;
        }

        const themeBtn = e.target.closest("[data-set-theme]");
        if (themeBtn) {
          applyTheme(themeBtn.dataset.setTheme);
          return;
        }
      });

      // Controls
      $("#fn-popover-close").addEventListener("click", closePopover);

      $("#toggle-sidebar-btn").addEventListener("click", () => {
        if (state.view !== "reader" && state.view !== "full") {
          openChapter(state.slug);
        }
        if (isBookReaderActive() || state.layout === "mobile" || window.innerWidth <= 1024) {
          const open = viewReader.classList.toggle("drawer-open");
          drawerBackdrop.hidden = !open;
        } else {
          viewReader.classList.toggle("sidebar-collapsed");
        }
      });

      drawerBackdrop.addEventListener("click", closeMobileDrawer);

      if (layoutToggleBtn) {
        layoutToggleBtn.addEventListener("click", () => {
          applyLayout(state.layout === "desktop" ? "mobile" : "desktop", true);
        });
      }

      if (bookPrevBtn) bookPrevBtn.addEventListener("click", () => goBookSpread(-1));
      if (bookNextBtn) bookNextBtn.addEventListener("click", () => goBookSpread(1));
      if (bookMobilePrev) bookMobilePrev.addEventListener("click", () => goBookSpread(-1));
      if (bookMobileNext) bookMobileNext.addEventListener("click", () => goBookSpread(1));

      // Repaginate automatically on resize, font load, image load, and endnotes toggle
      window.addEventListener("resize", () => {
        syncLayoutButtonLabel();
        if (state.layout !== "desktop") return;
        const ratio = book.totalSpreads > 1 ? book.spreadIdx / (book.totalSpreads - 1) : 0;
        if (book.resizeTimer) clearTimeout(book.resizeTimer);
        book.resizeTimer = setTimeout(() => {
          book.resizeTimer = null;
          if (isBookReaderActive()) recalcBookLayout({ ratio, instant: true });
          else if (state.view === "toc" || state.view === "cover") measureAllBookPages(false);
        }, 90);
      });

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (isBookReaderActive()) {
            const ratio = book.totalSpreads > 1 ? book.spreadIdx / (book.totalSpreads - 1) : 0;
            recalcBookLayout({ ratio, instant: true, forceAll: true });
          } else if (state.layout === "desktop") {
            measureAllBookPages(true);
          }
        });
      }

      if (bookViewport) {
        bookViewport.addEventListener("load", (e) => {
          if (e.target && e.target.tagName === "IMG" && isBookReaderActive()) {
            const ratio = book.totalSpreads > 1 ? book.spreadIdx / (book.totalSpreads - 1) : 0;
            recalcBookLayout({ ratio, instant: true });
          }
        }, true);

        bookViewport.addEventListener("toggle", (e) => {
          if (e.target && e.target.classList && e.target.classList.contains("chapter-footnotes") && isBookReaderActive()) {
            recalcBookLayout({ spreadIdx: book.spreadIdx, instant: true });
          }
        }, true);
      }

      // Unified horizontal touch swipe across Cover <-> TOC <-> Reader in book mode
      document.addEventListener("touchstart", (e) => {
        if (!isBookFlowMode() || !e.touches || e.touches.length !== 1) return;
        if (isBookInputBlocked(e.target)) {
          book.touchStartX = null;
          book.touchStartY = null;
          return;
        }
        book.touchStartX = e.touches[0].clientX;
        book.touchStartY = e.touches[0].clientY;
      }, { passive: true });

      document.addEventListener("touchend", (e) => {
        if (!isBookFlowMode() || book.touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - book.touchStartX;
        const dy = e.changedTouches[0].clientY - book.touchStartY;
        book.touchStartX = null;
        book.touchStartY = null;
        if (isBookInputBlocked(e.target)) return;
        if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.35) {
          goBookFlow(dx < 0 ? 1 : -1);
        }
      }, { passive: true });

      $("#size-dec-btn").addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-size");
        const idx = Math.max(0, SIZES.indexOf(cur) - 1);
        applySize(SIZES[idx]);
      });

      $("#size-inc-btn").addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-size");
        const idx = Math.min(SIZES.length - 1, SIZES.indexOf(cur) + 1);
        applySize(SIZES[idx]);
      });

      // Full-Text Search
      searchInput.addEventListener("input", () => {
        const q = searchInput.value.trim();
        if (q.length < 2) {
          searchResults.hidden = true;
          searchResults.innerHTML = "";
          return;
        }
        const lower = q.toLowerCase();
        const hits = [];
        for (const ch of CHAPTERS) {
          const idx = ch.searchText.toLowerCase().indexOf(lower);
          if (idx !== -1) {
            const start = Math.max(0, idx - 26);
            const end = Math.min(ch.searchText.length, idx + q.length + 42);
            const rawSnip = (start > 0 ? "…" : "") + ch.searchText.slice(start, end) + (end < ch.searchText.length ? "…" : "");
            let safeSnip = rawSnip
              .replace(/&/g, "&amp;")
              .replace(/</g, "&lt;")
              .replace(/>/g, "&gt;");
            try {
              const escapedQ = q.replace(/[.*+?^$()|[\\]\\\\]/g, "\\\\$&");
              safeSnip = safeSnip.replace(new RegExp(escapedQ, "gi"), "<mark>$&</mark>");
            } catch (_) {}
            hits.push({ ch, safeSnip });
          }
        }
        if (!hits.length) {
          searchResults.innerHTML = '<div class="muted-text" style="font-size:12px;padding:4px 6px;">일치하는 구절이 없습니다.</div>';
        } else {
          searchResults.innerHTML = hits
            .slice(0, 8)
            .map(
              (h) =>
                '<button type="button" class="search-hit" data-open-chapter="' +
                h.ch.slug +
                '"><span class="search-hit-title">' +
                h.ch.fullTitle +
                '</span><span class="search-hit-snip">' +
                h.safeSnip +
                "</span></button>"
            )
            .join("");
        }
        searchResults.hidden = false;
      });

      // Keyboard Shortcuts
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          closeLightbox();
          closePatchDrawer();
          closePopover();
          closeMobileDrawer();
          return;
        }
        if (
          (e.key === "Enter" || e.key === " ") &&
          document.activeElement &&
          document.activeElement.tagName !== "BUTTON" &&
          document.activeElement.hasAttribute("data-zoom-diagram")
        ) {
          e.preventDefault();
          openDiagramLightbox(document.activeElement);
          return;
        }
        if (
          (e.key === "Enter" || e.key === " ") &&
          document.activeElement &&
          (document.activeElement.hasAttribute("data-zoom-src") || document.activeElement.hasAttribute("data-zoom-self"))
        ) {
          e.preventDefault();
          const zSrc = document.activeElement.hasAttribute("data-zoom-self")
            ? (document.activeElement.querySelector("img") && document.activeElement.querySelector("img").src) || ""
            : document.activeElement.dataset.zoomSrc;
          openLightbox(
            zSrc,
            document.activeElement.dataset.zoomCap || "",
            document.activeElement.dataset.zoomFallback || ""
          );
          return;
        }
        const activeTag = document.activeElement && document.activeElement.tagName;
        if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return;
        if (e.key === "/" && (state.view === "reader" || state.view === "full")) {
          e.preventDefault();
          if (isBookReaderActive() || state.layout === "mobile" || window.innerWidth <= 1024) {
            viewReader.classList.add("drawer-open");
            drawerBackdrop.hidden = false;
          } else {
            viewReader.classList.remove("sidebar-collapsed");
          }
          searchInput.focus();
          return;
        }
        if (!e.metaKey && !e.ctrlKey && !e.altKey) {
          const isNeutralSpace =
            e.key === " " && activeTag !== "BUTTON" && activeTag !== "A" && !(document.activeElement && document.activeElement.hasAttribute("role"));

          if (isBookFlowMode()) {
            if (!isBookInputBlocked(document.activeElement)) {
              if (!e.shiftKey && e.key === "ArrowRight") {
                e.preventDefault();
                goBookFlow(1);
                return;
              }
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                goBookFlow(-1);
                return;
              }
              const isDownNext = !e.shiftKey && (e.key === "ArrowDown" || e.key === "PageDown" || isNeutralSpace);
              const isUpPrev = e.key === "ArrowUp" || e.key === "PageUp" || (e.shiftKey && isNeutralSpace);
              if (isDownNext && (state.view === "reader" || isAtPageBottom(10))) {
                e.preventDefault();
                goBookFlow(1);
                return;
              }
              if (isUpPrev && (state.view === "reader" || isAtPageTop(10))) {
                e.preventDefault();
                goBookFlow(-1);
                return;
              }
            }
            return;
          }

          if (!e.shiftKey) {
            const isDownKey = e.key === "ArrowDown" || e.key === "PageDown" || isNeutralSpace;
            if (isDownKey && handleEdgeKey("next")) {
              e.preventDefault();
              return;
            }
            const isUpKey = e.key === "ArrowUp" || e.key === "PageUp";
            if (isUpKey && handleEdgeKey("prev")) {
              e.preventDefault();
              return;
            }
          } else if (isNeutralSpace && handleEdgeKey("prev")) {
            e.preventDefault();
            return;
          }
        }
        if (state.view === "reader" && !e.metaKey && !e.ctrlKey && !e.altKey) {
          if (e.key === "ArrowRight") {
            const nextBtn = $('[data-chapter-nav="' + state.slug + '"] .nav-next [data-open-chapter]');
            if (nextBtn) openChapter(nextBtn.dataset.openChapter);
          } else if (e.key === "ArrowLeft") {
            const prevBtn = $('[data-chapter-nav="' + state.slug + '"] .nav-prev [data-open-chapter]');
            if (prevBtn) openChapter(prevBtn.dataset.openChapter);
          }
        }
      });

      // =========================================================================
      // Two-Stage Top & Bottom Stop -> Auto Page Turn (All Screens: Cover, TOC, Reader)
      // =========================================================================
      const PT_STOP_MIN_MS = 280;
      const PT_INERTIA_GAP_MS = 120;
      const PT_STOP_MAX_MS = 520;
      const PT_CHARGE_THRESHOLD = 95;
      const PT_TOUCH_PULL_PX = 72;
      const PT_COOLDOWN_MS = 560;

      const pt = {
        dir: null, // "next" | "prev" | null
        stage: "idle", // idle | stopping | armed | charging
        enteredAt: 0,
        lastWheelAt: 0,
        charge: 0,
        armTimer: null,
        decayTimer: null,
        turnTimer: null,
        cooldownUntil: 0,
        touchStartY: null,
        touchArmedDir: null,
        touchPullPx: 0,
        lastScrollY: 0,
      };

      function getTurnTarget(dir) {
        if (state.view === "full") return null;
        if (dir === "next") {
          if (state.view === "cover" || state.view === "toc") {
            const first = CHAPTERS[0];
            return first ? { type: "chapter", slug: first.slug, badge: first.badge, fullTitle: first.fullTitle } : null;
          }
          if (state.view === "reader") {
            const ch = CHAPTERS.find((c) => c.slug === state.slug);
            if (!ch) return null;
            const nextSlug = ch.index < CHAPTERS.length - 1 ? CHAPTERS[ch.index + 1].slug : null;
            if (!nextSlug) return null;
            const nextCh = CHAPTERS.find((c) => c.slug === nextSlug);
            return nextCh ? { type: "chapter", slug: nextCh.slug, badge: nextCh.badge, fullTitle: nextCh.fullTitle } : null;
          }
          return null;
        }
        if (dir === "prev") {
          if (state.view === "cover") return null;
          if (state.view === "toc") {
            return { type: "view", view: "cover", badge: "표지", fullTitle: "표지" };
          }
          if (state.view === "reader") {
            const ch = CHAPTERS.find((c) => c.slug === state.slug);
            if (!ch) return null;
            const prevSlug = ch.index > 0 ? CHAPTERS[ch.index - 1].slug : null;
            if (!prevSlug) {
              return { type: "view", view: "cover", badge: "표지", fullTitle: "표지" };
            }
            const prevCh = CHAPTERS.find((c) => c.slug === prevSlug);
            return prevCh ? { type: "chapter", slug: prevCh.slug, badge: prevCh.badge, fullTitle: prevCh.fullTitle } : null;
          }
          return null;
        }
        return null;
      }

      function getTurnCue(dir) {
        if (dir === "next") {
          if (state.view === "cover") return $('[data-page-turn-cue="cover"]');
          if (state.view === "toc") return $('[data-page-turn-cue="toc"]');
          if (state.view === "reader") return $('[data-page-turn-cue="reader"]');
          return null;
        }
        if (dir === "prev") {
          if (state.view === "toc") return $('[data-page-turn-cue="toc-prev"]');
          if (state.view === "reader") return $('[data-page-turn-cue="reader-prev"]');
          return null;
        }
        return null;
      }

      function isAtPageBottom(tolerance = 10) {
        const docEl = document.documentElement;
        const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
        if (maxScroll <= 4) return true;
        return window.scrollY >= maxScroll - tolerance;
      }

      function isAtPageTop(tolerance = 10) {
        return window.scrollY <= tolerance;
      }

      function isAtEdge(dir, tolerance = 10) {
        return dir === "prev" ? isAtPageTop(tolerance) : isAtPageBottom(tolerance);
      }

      function isPageTurnBlocked(eventTarget) {
        if (Date.now() < pt.cooldownUntil) return true;
        if (viewReader.classList.contains("drawer-open")) return true;
        if (
          document.querySelector(
            "#hl-composer-backdrop:not([hidden]), #edit-inline-popover:not([hidden]), .ed-inline-host, #notes-drawer:not([hidden]), #review-drawer:not([hidden]), #patch-drawer:not([hidden]), #img-lightbox:not([hidden]), #fn-popover:not([hidden])"
          )
        ) {
          return true;
        }
        if (
          eventTarget &&
          eventTarget.closest &&
          eventTarget.closest(".sidebar, .side-drawer, .hl-composer, .hl-viewer, .ed-editor-card, #edit-inline-popover, #edit-mode-bar, .img-lightbox, .patch-drawer")
        ) {
          return true;
        }
        const activeTag = document.activeElement && document.activeElement.tagName;
        if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return true;
        const sel = window.getSelection ? window.getSelection() : null;
        if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return true;
        return false;
      }

      function clearPageTurnTimers() {
        if (pt.armTimer) { clearTimeout(pt.armTimer); pt.armTimer = null; }
        if (pt.decayTimer) { clearTimeout(pt.decayTimer); pt.decayTimer = null; }
        if (pt.turnTimer) { clearTimeout(pt.turnTimer); pt.turnTimer = null; }
      }

      function syncSingleCue(dir, customStatus) {
        const target = getTurnTarget(dir);
        const cue = getTurnCue(dir);
        if (!cue) return;
        if (!target) {
          cue.hidden = true;
          return;
        }
        cue.hidden = false;
        const isActiveDir = pt.dir === dir;
        const stage = isActiveDir ? pt.stage : "idle";

        cue.classList.toggle("is-stopping", stage === "stopping");
        cue.classList.toggle("is-armed", stage === "armed");
        cue.classList.toggle("is-charging", stage === "charging");

        const statusEl = cue.querySelector("[data-pt-status]");
        const targetEl = cue.querySelector("[data-pt-target]");
        const fillEl = cue.querySelector("[data-pt-fill]");

        if (targetEl) {
          targetEl.textContent = dir === "prev" ? "← 이전 · " + target.badge : "다음 · " + target.badge + " →";
        }

        if (statusEl) {
          if (isActiveDir && customStatus) {
            statusEl.textContent = customStatus;
          } else if (dir === "prev") {
            if (stage === "stopping") {
              statusEl.textContent = "맨 위 · 한 번 더";
            } else if (stage === "armed") {
              statusEl.textContent = "한 번 더 올리면 이동";
            } else if (stage === "charging") {
              statusEl.textContent = "이전 페이지로 이동 중…";
            } else {
              statusEl.textContent = "위로 더 올리면 이전";
            }
          } else {
            if (stage === "stopping") {
              statusEl.textContent = "끝에 닿음 · 한 번 더";
            } else if (stage === "armed") {
              statusEl.textContent = "한 번 더 내리면 이동";
            } else if (stage === "charging") {
              statusEl.textContent = "다음 페이지로 이동 중…";
            } else {
              statusEl.textContent = "아래로 더 내리면 다음";
            }
          }
        }

        if (fillEl) {
          const pct = stage === "charging"
            ? Math.min(100, Math.max(12, Math.round((pt.charge / PT_CHARGE_THRESHOLD) * 100)))
            : stage === "armed"
            ? 12
            : 0;
          fillEl.style.width = pct + "%";
        }
      }

      function syncPageTurnCueUI(customStatus) {
        const readerNextCue = $('[data-page-turn-cue="reader"]');
        if (readerNextCue) readerNextCue.hidden = !(state.view === "reader" && Boolean(getTurnTarget("next")));
        const readerPrevCue = $('[data-page-turn-cue="reader-prev"]');
        if (readerPrevCue) readerPrevCue.hidden = !(state.view === "reader" && Boolean(getTurnTarget("prev")));

        syncSingleCue("next", customStatus);
        syncSingleCue("prev", customStatus);
      }

      function resetPageTurnState(cooldownMs = 0) {
        clearPageTurnTimers();
        pt.dir = null;
        pt.stage = "idle";
        pt.charge = 0;
        pt.enteredAt = 0;
        pt.touchStartY = null;
        pt.touchArmedDir = null;
        pt.touchPullPx = 0;
        pt.lastScrollY = window.scrollY;
        if (cooldownMs) {
          const ms = typeof cooldownMs === "number" ? cooldownMs : PT_COOLDOWN_MS;
          pt.cooldownUntil = Math.max(pt.cooldownUntil, Date.now() + ms);
        }
        syncPageTurnCueUI();
      }

      function scheduleArmFromStop(extendForInertia = false) {
        const dir = pt.dir;
        const now = Date.now();
        const elapsed = now - pt.enteredAt;
        const remainingCap = Math.max(0, PT_STOP_MAX_MS - elapsed);

        // If we are not extending for rapid trackpad inertia and a timer is already ticking,
        // never starve the existing stop timer on discrete mouse-wheel clicks.
        if (!extendForInertia && pt.armTimer) return;
        if (extendForInertia && remainingCap <= 0) {
          if (pt.armTimer) { clearTimeout(pt.armTimer); pt.armTimer = null; }
          if (pt.stage === "stopping" && isAtEdge(dir) && getTurnTarget(dir)) {
            pt.stage = "armed";
            pt.charge = 0;
            syncPageTurnCueUI();
          }
          return;
        }

        if (pt.armTimer) clearTimeout(pt.armTimer);
        const minWait = Math.max(0, PT_STOP_MIN_MS - elapsed);
        const waitMs = extendForInertia
          ? Math.min(remainingCap, Math.max(PT_INERTIA_GAP_MS, minWait))
          : minWait;

        pt.armTimer = setTimeout(() => {
          pt.armTimer = null;
          if (pt.stage !== "stopping" || pt.dir !== dir) return;
          if (!isAtEdge(dir) || !getTurnTarget(dir)) {
            resetPageTurnState(false);
            return;
          }
          pt.stage = "armed";
          pt.charge = 0;
          syncPageTurnCueUI();
        }, waitMs);
      }

      function enterEdgeStop(dir) {
        if (!getTurnTarget(dir)) return;
        clearPageTurnTimers();
        pt.dir = dir;
        pt.stage = "stopping";
        pt.charge = 0;
        pt.enteredAt = Date.now();
        syncPageTurnCueUI();
        scheduleArmFromStop(false);
      }

      function commitPageTurn(dir, immediate = false) {
        const target = getTurnTarget(dir);
        if (!target) return;
        clearPageTurnTimers();
        pt.cooldownUntil = Date.now() + PT_COOLDOWN_MS;
        pt.dir = dir;
        pt.stage = "charging";
        pt.charge = PT_CHARGE_THRESHOLD;
        syncPageTurnCueUI(
          dir === "prev" ? target.badge + "(으)로 돌아갑니다…" : target.badge + "(으)로 넘어갑니다…"
        );

        const go = () => {
          pt.turnTimer = null;
          pt.dir = null;
          pt.stage = "idle";
          pt.charge = 0;
          const landAtBottom = dir === "prev" && !immediate;

          if (target.type === "view") {
            openView(target.view);
          } else {
            openChapter(target.slug);
          }

          if (landAtBottom) {
            scrollBottomInstant();
            pt.lastScrollY = window.scrollY;
            updateProgress();
            requestAnimationFrame(() => {
              if (Date.now() < pt.cooldownUntil) {
                scrollBottomInstant();
                pt.lastScrollY = window.scrollY;
                updateProgress();
              }
            });
          }

          const animEl = target.type === "view" && target.view === "cover" ? viewCover : readerMain;
          const animCls = dir === "prev" ? "is-turning-back" : "is-turning-in";
          if (animEl) {
            animEl.classList.remove("is-turning-in", "is-turning-back");
            void animEl.offsetWidth;
            animEl.classList.add(animCls);
            setTimeout(() => animEl.classList.remove(animCls), 260);
          }
        };

        if (immediate) {
          go();
        } else {
          pt.turnTimer = setTimeout(go, 110);
        }
      }

      function handleEdgeKey(dir) {
        const target = getTurnTarget(dir);
        if (!target || isPageTurnBlocked(document.activeElement)) return false;
        if (!isAtEdge(dir)) return false;
        if (pt.stage === "idle" || pt.dir !== dir) {
          enterEdgeStop(dir);
          return true;
        }
        if (pt.stage === "stopping") {
          scheduleArmFromStop();
          return true;
        }
        if (pt.stage === "armed" || pt.stage === "charging") {
          commitPageTurn(dir, false);
          return true;
        }
        return false;
      }

      function isBookInputBlocked(eventTarget) {
        if (viewReader.classList.contains("drawer-open")) return true;
        if (
          document.querySelector(
            "#hl-composer-backdrop:not([hidden]), #edit-inline-popover:not([hidden]), .ed-inline-host, #notes-drawer:not([hidden]), #review-drawer:not([hidden]), #patch-drawer:not([hidden]), #img-lightbox:not([hidden]), #fn-popover:not([hidden])"
          )
        ) {
          return true;
        }
        if (
          eventTarget &&
          eventTarget.closest &&
          eventTarget.closest(".sidebar, .side-drawer, .hl-composer, .hl-viewer, .ed-editor-card, #edit-inline-popover, #edit-mode-bar, .img-lightbox, .patch-drawer")
        ) {
          return true;
        }
        const activeTag = document.activeElement && document.activeElement.tagName;
        if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") return true;
        const sel = window.getSelection ? window.getSelection() : null;
        if (sel && !sel.isCollapsed && sel.toString().trim().length > 0) return true;
        return false;
      }

      function handleBookWheelTurn(delta, mag) {
        const now = Date.now();
        const gap = now - book.wheelLastAt;
        if (gap > 160) {
          book.wheelAccum = 0;
        }
        if (delta !== book.wheelDir) {
          book.wheelAccum = 0;
          book.wheelDir = delta;
          book.wheelLockedUntil = 0;
        }
        book.wheelLastAt = now;

        if (now < book.wheelLockedUntil) {
          // Absorb trailing trackpad momentum stream without skipping a second spread
          if (gap < 85 && now - book.wheelGestureStart < 540) {
            book.wheelLockedUntil = Math.max(book.wheelLockedUntil, now + 95);
          }
          return;
        }

        book.wheelAccum += mag;
        if (book.wheelAccum >= 20) {
          book.wheelAccum = 0;
          book.wheelGestureStart = now;
          book.wheelLockedUntil = now + 260;
          goBookFlow(delta);
        }
      }

      window.addEventListener("wheel", (e) => {
        if (e.ctrlKey || e.metaKey) return;

        // Unified e-book mode: vertical & horizontal wheel turns pages left/right across Cover <-> TOC <-> Reader
        if (isBookFlowMode()) {
          if (isBookInputBlocked(e.target)) return;
          const normScale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
          const dx = e.deltaX * normScale;
          const dy = e.deltaY * normScale;
          const isHoriz = Math.abs(dx) > Math.abs(dy) * 1.15;
          const dominant = isHoriz ? dx : dy;
          if (Math.abs(dominant) < 2) return;
          const delta = dominant > 0 ? 1 : -1;

          // If Cover or TOC overflows vertically on smaller/tablet viewports, scroll to edge first before turning
          if (!isHoriz && (state.view === "cover" || state.view === "toc")) {
            const docEl = document.documentElement;
            const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
            if (maxScroll > 14) {
              if (delta > 0 && window.scrollY < maxScroll - 6) return;
              if (delta < 0 && window.scrollY > 6) return;
            }
          }

          e.preventDefault();
          handleBookWheelTurn(delta, Math.abs(dominant));
          return;
        }

        // Normalize mouse-line / page wheel units into pixel-equivalent deltaY
        const rawDy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
        if (Math.abs(rawDy) < 1) return;

        const now = Date.now();
        const wheelGap = now - pt.lastWheelAt;
        pt.lastWheelAt = now;

        const dir = rawDy > 0 ? "next" : "prev";
        const mag = Math.abs(rawDy);

        if (pt.dir && pt.dir !== dir) {
          resetPageTurnState(false);
        }

        const target = getTurnTarget(dir);
        if (!target) return;
        if (isPageTurnBlocked(e.target)) return;
        if (!isAtEdge(dir)) {
          if (pt.stage !== "idle") resetPageTurnState(false);
          return;
        }

        // Stage 1: First arrival / input at edge -> STOP once and absorb inertia
        if (pt.stage === "idle" || pt.dir !== dir) {
          enterEdgeStop(dir);
          return;
        }
        if (pt.stage === "stopping") {
          // Only extend timer for continuous rapid trackpad inertia (<65ms between events),
          // capped at PT_STOP_MAX_MS so discrete mouse wheel clicks can never starve.
          scheduleArmFromStop(wheelGap < 65);
          return;
        }

        // Stage 2: Armed -> accumulate deliberate input in same direction to turn page
        if (pt.stage === "armed" || pt.stage === "charging") {
          pt.stage = "charging";
          pt.charge += Math.min(mag, PT_CHARGE_THRESHOLD);
          syncPageTurnCueUI();
          if (pt.decayTimer) clearTimeout(pt.decayTimer);

          if (pt.charge >= PT_CHARGE_THRESHOLD) {
            commitPageTurn(dir, false);
            return;
          }

          pt.decayTimer = setTimeout(() => {
            pt.decayTimer = null;
            if (pt.stage === "charging" && pt.dir === dir && isAtEdge(dir)) {
              pt.stage = "armed";
              pt.charge = 0;
              syncPageTurnCueUI();
            }
          }, 900);
        }
      }, { passive: false });

      window.addEventListener("touchstart", (e) => {
        if (isBookReaderActive()) return;
        if (state.layout === "desktop" && (state.view === "cover" || state.view === "toc")) return;
        if (!e.touches || e.touches.length !== 1) return;
        if (isPageTurnBlocked(e.target)) {
          pt.touchStartY = null;
          pt.touchArmedDir = null;
          return;
        }
        pt.touchStartY = e.touches[0].clientY;
        pt.touchPullPx = 0;
        if (pt.stage === "armed" && pt.dir === "next" && isAtPageBottom(14) && getTurnTarget("next")) {
          pt.touchArmedDir = "next";
        } else if (pt.stage === "armed" && pt.dir === "prev" && isAtPageTop(14) && getTurnTarget("prev")) {
          pt.touchArmedDir = "prev";
        } else {
          pt.touchArmedDir = null;
        }
      }, { passive: true });

      window.addEventListener("touchmove", (e) => {
        if (pt.touchStartY === null || !e.touches || e.touches.length !== 1) return;
        const pullUp = pt.touchStartY - e.touches[0].clientY; // positive = pulling up (next)
        const pullDown = -pullUp; // positive = pulling down (prev)

        if (!pt.touchArmedDir) {
          // Track first pull intent at edge so touchend can arm cleanly
          if (pullDown > 14 && isAtPageTop(14) && getTurnTarget("prev")) {
            pt.touchPullPx = -pullDown; // negative sentinel for first top pull
          } else if (pullUp > 14 && isAtPageBottom(14) && getTurnTarget("next")) {
            pt.touchPullPx = pullUp;
          }
          return;
        }

        const dir = pt.touchArmedDir;
        const delta = dir === "next" ? pullUp : pullDown;
        if (delta < -8) {
          pt.touchPullPx = 0;
          if (pt.stage === "charging" && pt.dir === dir) {
            pt.stage = isAtEdge(dir, 14) ? "armed" : "idle";
            if (pt.stage === "idle") pt.dir = null;
            pt.charge = 0;
            syncPageTurnCueUI();
          }
          return;
        }
        if (!isAtEdge(dir, 14) || isPageTurnBlocked(e.target)) return;
        if (delta > 8) {
          pt.touchPullPx = delta;
          pt.dir = dir;
          pt.stage = "charging";
          pt.charge = Math.min(PT_CHARGE_THRESHOLD, Math.round((delta / PT_TOUCH_PULL_PX) * PT_CHARGE_THRESHOLD));
          if (dir === "next") {
            syncPageTurnCueUI(
              delta >= PT_TOUCH_PULL_PX
                ? "손을 떼면 다음 페이지로 넘어갑니다"
                : "위로 더 당기면 다음 페이지로 넘어갑니다"
            );
          } else {
            syncPageTurnCueUI(
              delta >= PT_TOUCH_PULL_PX
                ? "손을 떼면 이전 페이지로 돌아갑니다"
                : "아래로 더 당기면 이전 페이지로 돌아갑니다"
            );
          }
        }
      }, { passive: true });

      window.addEventListener("touchend", () => {
        const pulled = pt.touchPullPx;
        const armedDir = pt.touchArmedDir;
        pt.touchStartY = null;
        pt.touchPullPx = 0;
        pt.touchArmedDir = null;

        if (armedDir && pulled >= PT_TOUCH_PULL_PX && isAtEdge(armedDir, 14) && !isPageTurnBlocked(null)) {
          commitPageTurn(armedDir, false);
          return;
        }
        if (pt.stage === "charging" && pt.dir) {
          pt.stage = isAtEdge(pt.dir, 14) ? "armed" : "idle";
          if (pt.stage === "idle") pt.dir = null;
          pt.charge = 0;
          syncPageTurnCueUI();
          return;
        }
        if (pt.stage === "idle" && Date.now() >= pt.cooldownUntil) {
          if (pulled < -14 && isAtPageTop(14) && getTurnTarget("prev")) {
            enterEdgeStop("prev");
          } else if (pulled >= 0 && isAtPageBottom(14) && getTurnTarget("next")) {
            enterEdgeStop("next");
          }
        }
      }, { passive: true });

      window.addEventListener("scroll", () => {
        updateProgress();
        if (!fnPopover.hidden && Math.abs(window.scrollY - state.popoverScrollY) > 28) {
          closePopover();
        }
        if (typeof closeHlViewer === "function" && typeof fbState !== "undefined" && !hlViewer.hidden && Math.abs(window.scrollY - fbState.viewerScrollY) > 28) {
          closeHlViewer();
        }
        if (typeof isTouchSelectionEnv === "function" && !isTouchSelectionEnv()) {
          if (typeof hideSelBar === "function") hideSelBar();
        }
        if (typeof fbState !== "undefined" && typeof checkSelectionAndShowBar === "function") {
          if (fbState.scrollSelTimer) clearTimeout(fbState.scrollSelTimer);
          fbState.scrollSelTimer = setTimeout(checkSelectionAndShowBar, 180);
        }

        const prevY = pt.lastScrollY;
        const curY = window.scrollY;
        pt.lastScrollY = curY;

        // Track top & bottom arrival / departure for two-stage page turn
        if (Date.now() >= pt.cooldownUntil) {
          const docEl = document.documentElement;
          const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);
          if (maxScroll > 4) {
            if (curY >= maxScroll - 8 && curY > prevY && getTurnTarget("next")) {
              if (pt.stage === "idle") enterEdgeStop("next");
            } else if (curY <= 8 && curY < prevY && getTurnTarget("prev")) {
              if (pt.stage === "idle") enterEdgeStop("prev");
            } else if (pt.dir === "next" && curY < maxScroll - 24) {
              resetPageTurnState(false);
            } else if (pt.dir === "prev" && curY > 24) {
              resetPageTurnState(false);
            }
          }
        }
      }, { passive: true });

      ${FEEDBACK_SCRIPT}

      // Deep-link routing (#cover, #toc, #full, #prologue, #ch01~#ch14, #epilogue, #faq)
      function routeFromHash() {
        const rawHash = (location.hash || "").replace(/^#/, "");
        let h = rawHash;
        try { h = decodeURIComponent(rawHash); } catch (_) {}
        if (!h || h === "cover") {
          openView("cover", true);
        } else if (h === "toc") {
          openView("toc", true);
        } else if (h === "full") {
          openView("full", true);
        } else {
          const slug = hashToSlug(h);
          if (slug) {
            openChapter(slug, null, true);
          } else {
            openView("cover", true);
          }
        }
      }

      window.addEventListener("hashchange", routeFromHash);
      loadPrefs();
      routeFromHash();
    })();
  </script>
</body>
</html>
`;

  fs.writeFileSync(OUT_HTML, html, "utf8");
  fs.mkdirSync(DOCS_DIR, { recursive: true });
  fs.writeFileSync(DOCS_HTML, html, "utf8");
  fs.writeFileSync(DOCS_NOJEKYLL, "", "utf8");

  // Sync visual assets to docs/assets/ (honoring EBOOK_HIDE_RETAIL=1)
  fs.mkdirSync(DOCS_ASSETS_DIR, { recursive: true });
  for (const oldFile of fs.readdirSync(DOCS_ASSETS_DIR)) {
    fs.unlinkSync(path.join(DOCS_ASSETS_DIR, oldFile));
  }
  let syncedAssets = 0;
  if (fs.existsSync(ASSETS_DIR)) {
    for (const file of fs.readdirSync(ASSETS_DIR)) {
      if (!/\.(jpg|jpeg|png|webp|svg)$/i.test(file)) continue;
      if (HIDE_RETAIL && isRetailAsset(file)) continue;
      fs.copyFileSync(path.join(ASSETS_DIR, file), path.join(DOCS_ASSETS_DIR, file));
      syncedAssets += 1;
    }
  }

  console.log(
    `[OK] Built ${OUT_HTML}\n` +
      `     Synced GitHub Pages -> ${DOCS_HTML} (+ .nojekyll, ${syncedAssets} visual assets${HIDE_RETAIL ? ", retail hidden" : ""})\n` +
      `     Chapters: ${chapters.length} | Sections: ${totalSections} | Footnotes: ${totalFootnotes}\n` +
      `     Manuscript chars: ${totalChars.toLocaleString("ko-KR")} | Output size: ${(Buffer.byteLength(html, "utf8") / 1024).toFixed(1)} KB`
  );
}

build();
