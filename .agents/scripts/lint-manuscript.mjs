#!/usr/bin/env node

import { existsSync } from "node:fs";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const CHAPTER_FILE_RE = /^(?:00-prologue|\d{2}-ch\d{2}|99-epilogue|appendix(?:-[a-z0-9-]+)?)\.md$/iu;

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

const TRANSLATION_PATTERNS = [
  /에 대한|에 대해/gu,
  /[을를] 통해/gu,
  /하는 과정에서/gu,
  /에 있어서/gu,
  /와 관련하여|과 관련하여/gu,
  /에 의해/gu,
  /의미를 제공|가치를 전달/gu,
  /검토를 진행|작업을 수행|테스트를 진행/gu,
  /결론적으로|시사하는 바|주목할 만/gu,
];

const AI_CONTRAST_RE = /(?:단순한|단지)\s+[^.\n]{1,35}?(?:이|가)\s*아니라/gu;
const AI_CLOSER_RE = /결론적으로|중요한 것은|기억해야 한다|잊지 말아야 한다|가치를 깨달았다|큰 교훈을 얻었다/gu;

const COPYEDIT_PATTERNS = [
  { label: "올려 놓", re: /올려 놓/gu },
  { label: "떠올 릴", re: /떠올 릴/gu },
  { label: "곰곰히", re: /곰곰히/gu },
  { label: "부수적인건", re: /부수적인건/gu },
  { label: "줄인채로", re: /줄인채로/gu },
  { label: "것인가의 대한", re: /것인가의 대한/gu },
  { label: "잡으려하는", re: /잡으려하는/gu },
  { label: "구체화 되어", re: /구체화 되어/gu },
  { label: "다행이도", re: /다행이도/gu },
  { label: "것 이다", re: /것 이다/gu },
  { label: "맞닿드리", re: /맞닿드리/gu },
  { label: "문장 중 이중 공백", re: /(?<=\S)  (?=\S)/gu },
];

function parseArgs(argv) {
  const opts = { json: false, dir: null, files: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      opts.json = true;
    } else if (arg === "--dir") {
      opts.dir = argv[++i];
    } else if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else {
      opts.files.push(arg);
    }
  }
  return opts;
}

function usage() {
  return `E-Book 0.1초 원고 린트 (무의존성 결정론 검사 + 한국어 AI-slop 신호)

사용법:
  node .agents/scripts/lint-manuscript.mjs <파일경로.md>
  node .agents/scripts/lint-manuscript.mjs --dir "ver 2.0/manuscript/도그파이트_2"
  node .agents/scripts/lint-manuscript.mjs --dir "ver 2.0/manuscript/dogfight" --json
`;
}

function stripCodeBlocks(content) {
  return content.replace(/```[\s\S]*?```/gu, (block) =>
    block.split(/\r?\n/).map(() => "").join("\n"),
  );
}

function matchLines(content, pattern) {
  const hits = [];
  const lines = content.split(/\r?\n/);
  lines.forEach((line, idx) => {
    pattern.lastIndex = 0;
    if (pattern.test(line)) {
      hits.push({ line: idx + 1, excerpt: line.trim().slice(0, 100) });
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
    const refRe = /\[\^([^\]]+)\](?!:)/gu;
    for (const m of line.matchAll(refRe)) {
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
    if (line.startsWith(":::compare")) {
      flush();
      inDirective = true;
      return;
    }
    if (inDirective) {
      if (line === ":::") inDirective = false;
      return;
    }
    if (!line) {
      flush();
    } else if (/^(?:#|>|!\[|:::|\[\^[^\]]+\]:|---+$)/u.test(line)) {
      flush();
    } else {
      if (!current.length) startLine = idx + 1;
      current.push(line);
    }
  });
  flush();
  return paragraphs;
}

function countSentences(text) {
  const cleaned = text.replace(/\[\^[^\]]+\]/gu, "").trim();
  if (!cleaned) return 0;
  const splits = cleaned.split(/[.!?…]+(?:\s|$)/u).filter((s) => s.trim().length > 0);
  return Math.max(splits.length, 1);
}

export function analyzeFile(filePath, content) {
  const cleaned = stripCodeBlocks(content);
  const errors = [];
  const signals = [];

  // 1. Hard Errors
  const h1s = [...cleaned.matchAll(/^#\s+(.+)$/gmu)];
  const title = h1s[0]?.[1]?.trim() || "(H1 없음)";
  if (h1s.length !== 1) {
    errors.push({ id: "h1-count", message: `H1 제목은 정확히 1개여야 함 (현재 ${h1s.length}개)` });
  }

  const boldCount = cleaned.match(/\*\*/gu)?.length || 0;
  if (boldCount % 2 !== 0) {
    errors.push({ id: "markdown-bold", message: "닫히지 않은 `**` 볼드 마커가 있음" });
  }

  for (const re of META_PATTERNS) {
    for (const hit of matchLines(cleaned, re)) {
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
    for (const hit of matchLines(cleaned, re)) {
      errors.push({ id: "messenger-tone", message: "메신저·SNS 표기가 본문에 남아 있음", ...hit });
    }
  }

  for (const link of cleaned.matchAll(/\[[^\]]+\]\(([^)]+)\)/gu)) {
    const href = link[1].trim().replace(/^<|>$/gu, "").split(/\s+/u)[0];
    if (/^(?:https?:|mailto:|#)/iu.test(href)) continue;
    const withoutFrag = href.split("#")[0];
    if (!withoutFrag) continue;
    try {
      const resolved = path.resolve(path.dirname(filePath), decodeURIComponent(withoutFrag));
      if (!existsSync(resolved)) {
        errors.push({ id: "link-missing", message: `존재하지 않는 상대 링크: ${href}` });
      }
    } catch {
      errors.push({ id: "link-invalid", message: `해석할 수 없는 상대 링크: ${href}` });
    }
  }

  // 2. Soft Signals (AI-slop & Copyedit & Rhythm)
  const paragraphs = extractBodyParagraphs(cleaned);

  // 2a. 짧은 단락 연타 (Staccato Chop: 120자 이하 & 2문장 이하 단락이 4개 이상 연속)
  let run = [];
  const flushRun = () => {
    if (run.length >= 4) {
      signals.push({
        id: "ai-slop-staccato",
        line: run[0].line,
        message: `짧은 단락(1~2문장) ${run.length}개 연속 — 묵독 호흡이 끊기면 문단 결합 검토`,
        excerpt: run[0].text.slice(0, 70),
      });
    }
    run = [];
  };
  for (const p of paragraphs) {
    if (p.text.length <= 120 && countSentences(p.text) <= 2) {
      run.push(p);
    } else {
      flushRun();
    }
  }
  flushRun();

  // 2b. 한국어 부정 대구 ("단순한 A가 아니라 B")
  for (const hit of matchLines(cleaned, AI_CONTRAST_RE)) {
    signals.push({
      id: "ai-slop-contrast",
      message: "AI 전형 부정 대구('단순한/단지 ~가 아니라') 신호",
      ...hit,
    });
  }

  // 2c. 문단 내 번역투·형식명사 중첩 (한 문단 2회 이상)
  for (const p of paragraphs) {
    let hits = 0;
    for (const re of TRANSLATION_PATTERNS) {
      re.lastIndex = 0;
      hits += [...p.text.matchAll(re)].length;
    }
    if (hits >= 2) {
      signals.push({
        id: "ai-slop-translation",
        line: p.line,
        message: `한 문단에 번역투·형식명사 신호 ${hits}회 중첩`,
        excerpt: p.text.slice(0, 90),
      });
    }
  }

  // 2d. 장 말미 교훈·요약 종결 신호 (마지막 3개 문단)
  for (const p of paragraphs.slice(-3)) {
    AI_CLOSER_RE.lastIndex = 0;
    if (AI_CLOSER_RE.test(p.text)) {
      signals.push({
        id: "ai-slop-closer",
        line: p.line,
        message: "장 말미에 요약·교훈형 AI 결말 신호",
        excerpt: p.text.slice(0, 90),
      });
    }
  }

  // 2e. 교정 패턴
  for (const { label, re } of COPYEDIT_PATTERNS) {
    for (const hit of matchLines(cleaned, re)) {
      signals.push({
        id: "copyedit",
        message: `교정 후보 (${label})`,
        ...hit,
      });
    }
  }

  const footnotes = parseFootnotes(cleaned);
  const chars = content.length;
  const noSpace = content.replace(/\s+/gu, "").length;
  const avgParaLen = paragraphs.length
    ? Math.round(paragraphs.reduce((acc, p) => acc + p.text.length, 0) / paragraphs.length)
    : 0;

  // 2f. 문단 호흡 정량 진단 (디지털북 레퍼런스 212자 · 북극성 158자 기준)
  const oneSentenceParas = paragraphs.filter((p) => countSentences(p.text) <= 1).length;
  const oneSentenceRatio = paragraphs.length ? oneSentenceParas / paragraphs.length : 0;
  if (paragraphs.length >= 10 && (oneSentenceRatio >= 0.35 || avgParaLen < 100)) {
    signals.push({
      id: "rhythm-choppy",
      message: `문단 호흡 잘게 끊김 (1문장 단락 ${Math.round(oneSentenceRatio * 100)}%, 평균 ${avgParaLen}자 — 권장 140~240자)`,
    });
  }

  // 2g. 본문 볼드 형광펜 과밀 (각주 정의 제외, 장당 10쌍 초과 시 알림)
  const bodyOnly = cleaned.replace(/^\[\^[^\]]+\]:.*$/gmu, "");
  const boldPairs = Math.floor((bodyOnly.match(/\*\*/gu)?.length || 0) / 2);
  if (boldPairs > 10) {
    signals.push({
      id: "bold-overuse",
      message: `본문 볼드 강조 과밀 (${boldPairs}곳 — 핵심 판단 1~2문장 위주로 절제 권장)`,
    });
  }

  // 2h. 소제목(H2) 영어식 번역투·대시·AI 카피 훅·2어절 기계적 짝꿍 신호 (자연스러운 한국어 '~의 ~'·'것들/생각들' 및 에세이 호흡 쉼표 허용)
  const H2_SLOP_RE = /[—–!…]|는가$|(?:을|를)\s*때$|한\s*날$|오른\s*날$|없앤\s*날$|(?:두|세|네|다섯|여섯|\d+)\s*개의\s|에서의\s|하기\s*위해|(?:규칙|경험|카드|버튼|선택|요소|문제)들$|(?:의\s+(?:실종|과욕|비가역성|문턱|잔상|정직성|실감|증발|재정의|붕괴|탄생|전환|여정))|^Chapter\s+\d+/u;
  const H2_PAIR_RE = /^[가-힣]{2,4}(?:와|과)\s+[가-힣]{2,4}$/u;
  cleaned.split(/\r?\n/).forEach((line, idx) => {
    const m = line.match(/^##\s+(.+)$/u);
    if (m) {
      const h2Text = m[1].trim();
      if (H2_SLOP_RE.test(h2Text) || H2_PAIR_RE.test(h2Text)) {
        signals.push({
          id: "heading-slop",
          line: idx + 1,
          message: "소제목(H2)에 영어식 번역투(~에서의/~들/~는가/~때/~날/A와 B 짝꿍) 신호 — 담백하고 자연스러운 한국어 소제목 권장",
          excerpt: h2Text.slice(0, 90),
        });
      }
    }
  });

  // 2i. 한국어 AI 문예 크러치(S1/S2) 및 억지 구어/클리셰 과밀 방지
  const S1_CRUTCH_RE = /비로소|오롯이|여지없이|가차\s*없이|정면으로|혁신적인|압도적인/gu;
  for (const hit of matchLines(bodyOnly, S1_CRUTCH_RE)) {
    signals.push({
      id: "ai-crutch-s1",
      message: "한국어 AI 상투 부사/형용사(비로소·오롯이·정면으로 등) — 삭제 또는 자연스러운 표현 교체",
      ...hit,
    });
  }
  const S2_CRUTCH_RE = /선명하[게고다]|선명한|단단하[게고다]|단단한|팽팽하[게고다]|팽팽한|묘하[게고다]|묘한|날카롭|날카로운|꼴이었다/gu;
  const s2Matches = [...bodyOnly.matchAll(S2_CRUTCH_RE)];
  if (s2Matches.length > 2) {
    signals.push({
      id: "ai-crutch-s2",
      message: `AI 문예 형용사·정리 어미 과밀 (${s2Matches.length}회: ${[...new Set(s2Matches.map((x) => x[0]))].slice(0, 6).join(", ")} — 장당 2회 이하 권장)`,
    });
  }

  // 2j. 공솔 코스프레 및 올드 수필 어미 과밀 방지 (v9 중간 강도: '~더라/~것 같다'는 절반 보존, 교훈/사설 어미는 엄격 차단)
  const geundeCount = (bodyOnly.match(/(?<![가-힣])근데(?![가-힣])/gu) || []).length;
  const gyeolgukCount = (bodyOnly.match(/(?<![가-힣])결국(?![가-힣])/gu) || []).length;
  const minmangCount = (bodyOnly.match(/민망/gu) || []).length;
  const doraCount = (bodyOnly.match(/더라[.!?]/gu) || []).length;
  if (geundeCount > 6) {
    signals.push({ id: "cosplay-geunde", message: `'근데' 과밀 (${geundeCount}회 — 장당 6회 이하, 연결어미·다른 전환어로 분산)` });
  }
  if (gyeolgukCount > 3) {
    signals.push({ id: "cosplay-gyeolguk", message: `'결국' 과밀 (${gyeolgukCount}회 — 장당 3회 이하 권장)` });
  }
  if (minmangCount > 2) {
    signals.push({ id: "cosplay-minmang", message: `'민망' 감정 이름표 반복 (${minmangCount}회 — 장당 2회 이하, 행동·장면 묘사 병행)` });
  }
  if (doraCount > 3) {
    signals.push({ id: "over-colloquial-dora", message: `'~더라.' 회상 구어 과밀 (${doraCount}회 — v9 중간 강도 기준 장당 2~3회 이하로 절제)` });
  }

  // 2k. v8 제작기·에세이 호흡 및 종결어미 균형 진단 (억지 현장중계형 '~한다/~난다' 방지 + 자연스러운 회고/에세이 호흡 보호)
  const isFaqAppendix = /appendix-bgg-faq\.md$/u.test(filePath);
  const proseText = paragraphs.map((p) => p.text).join(" ");
  const sentences = proseText
    .replace(/“[^”]*”|"[^"]*"/gu, " ")
    .split(/(?<=[.!?])\s+/u)
    .map((s) => s.replace(/\[\^[^\]]+\]/gu, "").trim())
    .filter((s) => s.length > 4);
  let ieotCount = 0;
  let pastVerbCount = 0;
  let clippedPresentCount = 0;
  let essayEndingCount = 0;
  for (const s of sentences) {
    const stem = s.replace(/[.!?…]+$/u, "").trim();
    if (/(?:이었다|였다)$/u.test(stem)) {
      ieotCount += 1;
    } else if (/(?:했다|됐다|왔다|갔다|났다|봤다|졌다|았다|었다)$/u.test(stem)) {
      pastVerbCount += 1;
    }
    if (
      /(?:한다|난다|된다|간다|온다|진다|든다|본다|둔다|준다|쓴다|낀다|친다|닫는다|띄운다|남긴다|멈춘다|마친다|넘긴다|돌린다|올려놓는다|버린다|는다|ㄴ다)$/u.test(stem)
      && !/(?:않는다|없다|있다|이다|것 같다|모른다)$/u.test(stem)
    ) {
      clippedPresentCount += 1;
    }
    if (
      /(?:것 같다|것 같았다|듯했다|듯하다|셈이다|셈이었다|텐데|을까|일까|아닌가|않은가|더라|니까|거든|지도 모른다|지도 모르겠다|말이다|뿐이다|뿐이었다|겠지|겠다|싶었다|싶다|했었다|였었다|았었다|었었다|편이었다|편이다|기 때문이다|거지|아닐까|모르겠다|있었을까|했을까|아닐지)$/u.test(stem)
    ) {
      essayEndingCount += 1;
    }
  }
  // 동일 종결어미 4연타는 '같은 문단 내부'에서만 점검 (문단 경계 넘김 오탐 및 했다/됐다 혼동 제거)
  let sameRun4 = 0;
  for (const p of paragraphs) {
    const pSents = p.text
      .replace(/“[^”]*”|"[^"]*"/gu, " ")
      .split(/(?<=[.!?])\s+/u)
      .map((s) => s.replace(/\[\^[^\]]+\]/gu, "").trim())
      .filter((s) => s.length > 4);
    let prevCls = "";
    let curRun = 0;
    for (const s of pSents) {
      const stem = s.replace(/[.!?…]+$/u, "").trim();
      let cls = "other";
      if (/(?:이었다|였다)$/u.test(stem)) cls = "ieot";
      else if (/했다$/u.test(stem)) cls = "haet";
      else if (/됐다$/u.test(stem)) cls = "dwaet";
      else if (/(?:았다|었다)$/u.test(stem)) cls = "eot";
      if (cls !== "other" && cls === prevCls) {
        curRun += 1;
        if (curRun === 4) sameRun4 += 1;
      } else {
        curRun = 1;
        prevCls = cls;
      }
    }
  }
  const sameRun3 = sameRun4;
  const ieotPct = sentences.length ? Math.round((ieotCount / sentences.length) * 100) : 0;
  const pastTotalPct = sentences.length ? Math.round(((ieotCount + pastVerbCount) / sentences.length) * 100) : 0;
  const clippedPresentPct = sentences.length ? Math.round((clippedPresentCount / sentences.length) * 100) : 0;
  const essayEndingPct = sentences.length ? Math.round((essayEndingCount / sentences.length) * 100) : 0;
  if (sentences.length >= 20 && ieotPct > 25) {
    signals.push({ id: "ending-ieot", message: `'~이었다/였다' 명사형 종결 과다 (${ieotPct}% — 권장 25% 이하)` });
  }
  if (sentences.length >= 20 && pastTotalPct > 90) {
    signals.push({ id: "ending-monotone", message: `과거 평서어미(~이었다/~했다/~었다) 극단 편중 (${pastTotalPct}% — 권장 90% 이하)` });
  }
  if (sameRun4 > 0) {
    signals.push({ id: "ending-run4", message: `동일 문단 내 동일 종결어미 4연타 ${sameRun4}회 감지 — 문장 연결·어미 변주 권장` });
  }
  if (!isFaqAppendix && sentences.length >= 20 && clippedPresentPct > 10) {
    signals.push({
      id: "v9-clipped-present",
      message: `딱딱한 현재동사 종결(~한다/~난다/~된다 등) 과다 (${clippedPresentPct}%, ${clippedPresentCount}문장 — v7 기사문 회귀 방지, 10% 이하 권장)`,
    });
  }
  // v9 중간 강도(A2) 올드 수필·교훈 어미 게이트
  const preachyRe = /(?:지\s*않은가|지\s*않겠는가|(?:법|마련|노릇)이(?:다|었다))/gu;
  for (const hit of matchLines(bodyOnly.replace(/“[^”]*”|"[^"]*"/gu, " "), preachyRe)) {
    signals.push({
      id: "v9-preachy-ending",
      message: "v9 차단 올드 수필·교훈 어미(~지 않은가/~법이다/~마련이다/~노릇이다) 검출",
      ...hit,
    });
  }
  const malIdaCount = (proseText.replace(/“[^”]*”|"[^"]*"/gu, " ").match(/말이(?:다|었다)[.!?]/gu) || []).length;
  const semCount = (proseText.replace(/“[^”]*”|"[^"]*"/gu, " ").match(/셈이(?:다|었다)[.!?]/gu) || []).length;
  if (malIdaCount > 1) {
    signals.push({ id: "v9-old-malida", message: `'~말이다.' 종결 과밀 (${malIdaCount}회 — v9 장당 1회 이하 권장)` });
  }
  if (semCount > 1) {
    signals.push({ id: "v9-old-sem", message: `'~셈이다/셈이었다' 종결 과밀 (${semCount}회 — v9 장당 1회 이하 권장)` });
  }
  if (!isFaqAppendix && sentences.length >= 20 && essayEndingPct > 13) {
    signals.push({
      id: "v9-old-essay-overuse",
      message: `올드 수필·회고 어미 밀도 과다 (${essayEndingPct}%, ${essayEndingCount}문장 — v9 중간 강도 6~11% 대역 권장)`,
    });
  }

  // 2l. 조사 번역투 · 이중 조사 · 수사+단위+의 · 기계적 쉼표 (자연스러운 한국어 '의'와 호흡 쉼표는 보존)
  const uiCount = (proseText.match(/[가-힣]의\s/gu) || []).length;
  const uiPer1k = proseText.length ? Number((uiCount / (proseText.length / 1000)).toFixed(2)) : 0;
  if (proseText.length >= 1000 && uiPer1k > 4.5) {
    signals.push({ id: "particle-ui", message: `관형격 조사 '의' 밀도 높음 (${uiPer1k}/1k자, ${uiCount}회 — 권장 4.5 이하)` });
  }
  for (const hit of matchLines(bodyOnly, /에서의\s|에로의\s|으로의\s|(?:두|세|네|다섯|여섯|\d+)\s*(?:개|명|장|대|종|가지)의\s/gu)) {
    signals.push({ id: "particle-translation", message: "이중 조사(~에서의/~으로의) 또는 '수사+단위+의' 번역투", ...hit });
  }
  for (const hit of matchLines(bodyOnly, /(?:^|\s)(?:하지만|그러나|따라서|결국|실제로|다만|물론),/gu)) {
    signals.push({ id: "comma-mechanical", message: "접속어·부사 뒤 기계적 쉼표(KatFishNet AI 신호) — 쉼표 제거 권장", ...hit });
  }

  // 2m. v4 영대명사(Pro-drop) & 인명 반복 · 설명충/헤징 어미 진단 (slop-rewrite · yoonmoon · im-not-ai 반영)
  const PERSON_ENTITIES = [
    "오승환", "김영호", "강동민", "손영익", "김건희", "이상민", "염주원",
    "Ivan", "Missy", "Ivy", "만프레드", "리히트호펜", "뢰벤하르트", "맥라렌",
    "퐁크", "포스", "기느메르", "뷀케", "제시 셸", "김용하", "실베스터",
    "매버릭", "루스터", "실버건", "오토 인드라",
    "일러스트레이터", "편집자", "디자이너", "작화가",
  ];
  // 소절(H2) 단위로 분할해 동일 문단 2회 이상, 인접 문단 연속, 또는 같은 소절 3회 이상 반복 감지
  const rawLines = bodyOnly.split(/\r?\n/);
  const h2Sections = [];
  let curSec = { title: "(도입)", paras: [] };
  let curPara = [];
  let curParaLine = 1;
  const pushSecPara = () => {
    if (!curPara.length) return;
    const text = curPara.join(" ").trim();
    if (text && !text.startsWith("#") && !text.startsWith(">") && !/^---+$/.test(text)) {
      curSec.paras.push({ line: curParaLine, text });
    }
    curPara = [];
  };
  let inDirSec = false;
  rawLines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith(":::compare")) {
      pushSecPara();
      inDirSec = true;
      return;
    }
    if (inDirSec) {
      if (trimmed === ":::") inDirSec = false;
      return;
    }
    if (/^##\s+/u.test(trimmed)) {
      pushSecPara();
      if (curSec.paras.length) h2Sections.push(curSec);
      curSec = { title: trimmed.replace(/^##\s+/u, ""), paras: [] };
    } else if (!trimmed || /^(?:#|>|!\[|:::|---+$)/u.test(trimmed)) {
      pushSecPara();
    } else {
      if (!curPara.length) curParaLine = idx + 1;
      curPara.push(trimmed);
    }
  });
  pushSecPara();
  if (curSec.paras.length) h2Sections.push(curSec);

  let entityRepeatCount = 0;
  for (const sec of h2Sections) {
    for (const ent of PERSON_ENTITIES) {
      const re = new RegExp(ent.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), "gu");
      const perPara = sec.paras.map((p) => {
        const noQuotes = p.text.replace(/“[^”]*”|"[^"]*"/gu, " ");
        return { line: p.line, count: (noQuotes.match(re) || []).length };
      });
      const total = perPara.reduce((s, x) => s + x.count, 0);
      const sameParaHit = perPara.find((x) => x.count >= 2);
      let adjHit = null;
      for (let i = 0; i < perPara.length - 1; i += 1) {
        if (perPara[i].count >= 1 && perPara[i + 1].count >= 1) {
          adjHit = perPara[i + 1];
          break;
        }
      }
      if (sameParaHit || adjHit || total >= 3) {
        entityRepeatCount += 1;
        const reason = sameParaHit
          ? `동일 문단 ${sameParaHit.count}회`
          : adjHit
            ? "인접 문단 연속"
            : `소절 내 ${total}회`;
        signals.push({
          id: "entity-repeat",
          line: (sameParaHit || adjHit || perPara.find((x) => x.count > 0)).line,
          message: `인물/호칭 '${ent}' 반복 (${sec.title} · ${reason}) — 영대명사(주어 생략)·접속사·지시어 전환 권장`,
        });
      }
    }
  }

  const proseNoQuotes = proseText.replace(/“[^”]*”|"[^"]*"/gu, " ");
  const firstPersonCount = (proseNoQuotes.match(/(?:^|[\s,‘(])(?:나는|내가|내게|나도)\s/gu) || []).length;
  if (firstPersonCount > 22) {
    signals.push({
      id: "prodrop-first-person",
      message: `1인칭 주어(나는/내가 등) 과잉 명시 (${firstPersonCount}회 — 한국어 주어 생략 병행, 장당 22회 이하 권장)`,
    });
  }

  const explainEndingCount = (proseNoQuotes.match(/(?:니까|거든)[.!?]/gu) || []).length;
  if (explainEndingCount > 2) {
    signals.push({
      id: "ai-crutch-explain",
      message: `설명 종결(~니까./~거든.) 과밀 (${explainEndingCount}회 — v9 장당 2회 이하로 절제)`,
    });
  }

  const hedgeCloserCount = (proseNoQuotes.match(/(?:것 같다|것 같았다|편이다|편이었다|셈이다|셈이었다|노릇이다|기억이 난다|기억난다)[.!?]/gu) || []).length;
  if (hedgeCloserCount > 6) {
    signals.push({
      id: "ai-crutch-hedge",
      message: `유보 마감(~것 같다/~셈이다 등) 과밀 (${hedgeCloserCount}회 — v9 장당 6회 이하 권장)`,
    });
  }

  // v6 탈-밤티(올드 사설어/블로그 메타) 및 인물 호칭 안전망 (각주 정의·직접 인용 제외)
  const v6OldPatterns = [
    { label: "고스란히", re: /고스란히/gu },
    { label: "사뭇", re: /(?<![가-힣])사뭇(?![가-힣])/gu },
    { label: "만무하다", re: /만무(?:하다|했다)/gu },
    { label: "될 터다", re: /될\s+터다/gu },
    { label: "~으리라/이리라", re: /(?:으리라|이리라|되리라)[.!?]/gu },
    { label: "따름이다", re: /따름이다/gu },
    { label: "목전", re: /(?<![가-힣])목전/gu },
    { label: "청사진", re: /청사진/gu },
    { label: "달관", re: /(?<![가-힣])달관/gu },
    { label: "초연히", re: /초연히/gu },
    { label: "유명무실", re: /유명무실/gu },
    { label: "전전긍긍", re: /전전긍긍/gu },
    { label: "사후약방문", re: /사후약방문/gu },
    { label: "절치부심", re: /절치부심/gu },
    { label: "과유불급", re: /과유불급/gu },
    { label: "진퇴양난", re: /진퇴양난/gu },
    { label: "난맥", re: /(?<![가-힣])난맥/gu },
    { label: "면목없다", re: /면목\s*없/gu },
    { label: "추호도", re: /추호도/gu },
    { label: "격세지감", re: /격세지감/gu },
    { label: "대동소이", re: /대동소이/gu },
    { label: "일사천리", re: /일사천리/gu },
    { label: "사상누각", re: /사상누각/gu },
    { label: "배가된다", re: /배가\s*된/gu },
    { label: "응분의 대가", re: /응분의\s+대가/gu },
    { label: "양자택일", re: /양자택일/gu },
    { label: "엄연한 정공법", re: /엄연한\s+정공법/gu },
    { label: "A인 줄 알았는데 알고 보니 B", re: /줄\s+알았는데,?\s+알고\s+보니/gu },
    { label: "블로그 메타(개봉기를 쓰다)", re: /개봉기를\s+쓰/gu },
  ];
  const bodyLinesOnly = cleaned.split(/\r?\n/);
  bodyLinesOnly.forEach((rawLine, idx) => {
    if (/^\[\^[^\]]+\]:/u.test(rawLine) || rawLine.trim().startsWith(">")) return;
    const noQ = rawLine.replace(/“[^”]*”|"[^"]*"/gu, " ");
    for (const { label, re } of v6OldPatterns) {
      re.lastIndex = 0;
      if (re.test(noQ)) {
        signals.push({
          id: "v6-old-editorial",
          line: idx + 1,
          message: `v6 탈-밤티 금지 사설어/구문('${label}') 검출`,
          excerpt: rawLine.trim().slice(0, 85),
        });
      }
    }
    if (/(?<![가-힣])그\s+친구(?=[가-힣\s.,!?]|$)/u.test(noQ)) {
      signals.push({
        id: "v6-honorific-guard",
        line: idx + 1,
        message: "인물 호칭 '그 친구' 검출 — 존칭 대상 하대 또는 영대명사 과교정 점검",
        excerpt: rawLine.trim().slice(0, 85),
      });
    }
    if (/김영호(?!님)|손영익\s*대표(?!님)/u.test(noQ)) {
      signals.push({
        id: "v6-honorific-guard",
        line: idx + 1,
        message: "존칭 대상('김영호님'/'손영익 대표님') 경칭 누락 검출",
        excerpt: rawLine.trim().slice(0, 85),
      });
    }
    // v7 경박·싼티·유튜브/커뮤니티 썰체·금지 의태어·명백 어법 오류 안전망
    const v7CheapPatterns = [
      { label: "구걸(경박 자학)", re: /좋아요(?:를)?\s*구걸|한\s*표를\s*구걸/gu },
      { label: "어그로", re: /어그로/gu },
      { label: "밑밥", re: /밑밥/gu },
      { label: "진상", re: /(?<![가-힣])진상(?:도|이|은|을)/gu },
      { label: "단체샷", re: /단체샷/gu },
      { label: "떡밥", re: /떡밥/gu },
      { label: "지능을 되찾", re: /지능을\s*되찾/gu },
      { label: "산으로 갔다", re: /산으로\s*갔/gu },
      { label: "찰떡같이", re: /찰떡같이/gu },
      { label: "또프레드", re: /또프레드/gu },
      { label: "군밤장수", re: /군밤장수/gu },
      { label: "새벽 버프", re: /새벽(?:\s*감성)?\s*버프/gu },
      { label: "~게 함정이다", re: /게\s*함정이다/gu },
      { label: "빛보다 빠르게", re: /빛보다\s*빠르게/gu },
      { label: "9시 땡", re: /9시\s*땡/gu },
      { label: "줄창", re: /(?<![가-힣])줄창(?![가-힣])/gu },
      { label: "도파민 영상", re: /도파민\s*영상/gu },
      { label: "뽁뽁이", re: /뽁뽁이/gu },
      { label: "유치 의태어(슥삭슥삭/부들부들/후다닥/쭈뼛쭈뼛/간질간질/두근두근)", re: /슥삭슥삭|부들부들|후다닥|쭈뼛쭈뼛|간질간질|두근두근/gu },
      { label: "어찌저찌", re: /어찌저찌/gu },
      { label: "꾹꾹 눌러", re: /꾹꾹\s*눌러/gu },
      { label: "결이 한층 단단", re: /결이\s*한층\s*단단/gu },
      { label: "잔룰 청구서", re: /잔룰\s*청구서/gu },
      { label: "AI 문예(빚어 둔/뚝딱 빚)", re: /빚어\s*둔|뚝딱\s*빚/gu },
      { label: "비표준(찝찝)", re: /찝찝/gu },
      { label: "겹말(다음 차기작/KTDA 협회)", re: /다음\s*차기작|KTDA\s*협회/gu },
      { label: "어법 오류(30~40여/줄줄이 늘여/숨통을 틔울)", re: /30~40여|줄줄이\s*늘여|숨통을\s*틔울/gu },
      { label: "커뮤니티 속어(보내오는 짤/적힌 짤)", re: /(?:보내오는|적힌)\s*짤/gu },
      { label: "반말/유치 종결(골은 가 봐야지/열심히 일해 주었다)", re: /골은\s*가\s*봐야지|열심히\s*일해\s*주었다/gu },
      { label: "비문(공장을 세웠다/공장을 세운)", re: /공장을\s*세웠|공장을\s*세운/gu },
    ];
    for (const { label, re } of v7CheapPatterns) {
      re.lastIndex = 0;
      if (re.test(noQ)) {
        signals.push({
          id: "v7-cheap-slang",
          line: idx + 1,
          message: `v7 품격·어법 차단 표현('${label}') 검출`,
          excerpt: rawLine.trim().slice(0, 85),
        });
      }
    }
    if (/^#{1,2}\s+/u.test(rawLine)) {
      const hCheap = /엔진\s*끄고|깔아\s*봤다|구걸|60초\s*컷|다이어트|써먹기|훔쳐본|십쇼|한국어\s*짤|화장실\s*락카|아무도\s*안\s*시킨|니가와|디자이너가\s*필요해/gu;
      if (hCheap.test(rawLine)) {
        signals.push({
          id: "v7-heading-dignity",
          line: idx + 1,
          message: "v7 제목/소제목 경박·유튜브 썰체 표현 검출",
          excerpt: rawLine.trim().slice(0, 85),
        });
      }
    }
  });

  return {
    file: path.basename(filePath),
    path: filePath,
    title,
    stats: {
      chars,
      noSpace,
      paragraphs: paragraphs.length,
      avgParaLen,
      oneSentencePct: Math.round(oneSentenceRatio * 100),
      boldPairs,
      footnoteDefs: footnotes.definitions.length,
      uiPer1k,
      ieotPct,
      pastTotalPct,
      clippedPresentPct,
      essayEndingPct,
      sameRun3,
      entityRepeatCount,
      firstPersonCount,
      explainEndingCount,
      hedgeCloserCount,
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

  const allIds = new Set([...refMap.keys(), ...defMap.keys()]);
  for (const id of allIds) {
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
  if (opts.help || (!opts.dir && !opts.files.length)) {
    process.stdout.write(usage());
    return;
  }

  const startedAt = Date.now();
  let targetFiles = [];
  let bookDir = null;
  let singleMode = false;

  if (opts.dir) {
    bookDir = path.resolve(opts.dir);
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

  // 단일 파일 모드라도 같은 권 폴더의 각주 중복·정합성은 함께 검사
  const bookFiles = bookDir ? await listChapterFiles(bookDir) : targetFiles;
  const bookAnalyses = [];
  for (const file of bookFiles) {
    const content = await readFile(file, "utf-8");
    bookAnalyses.push(analyzeFile(file, content));
  }

  const targetSet = new Set(targetFiles.map((f) => path.resolve(f)));
  const results = bookAnalyses.filter((a) => targetSet.has(path.resolve(a.path)));
  const bookFootnoteErrors = checkBookFootnotes(bookAnalyses);

  // 권 전체 모드: 분량 편차(평균 55% 미만 또는 180% 초과) 소프트 신호 추가
  let avgChars = 0;
  if (!singleMode && results.length >= 3) {
    avgChars = Math.round(results.reduce((sum, r) => sum + r.stats.chars, 0) / results.length);
    for (const r of results) {
      const ratio = r.stats.chars / Math.max(avgChars, 1);
      if (ratio < 0.55) {
        r.signals.push({
          id: "length-short",
          message: `권 평균(${avgChars}자) 대비 짧음 (${r.stats.chars}자, ${Math.round(ratio * 100)}%)`,
        });
      } else if (ratio > 1.8) {
        r.signals.push({
          id: "length-long",
          message: `권 평균(${avgChars}자) 대비 김 (${r.stats.chars}자, ${Math.round(ratio * 100)}%)`,
        });
      }
    }
  }

  const relevantBookErrors = singleMode
    ? bookFootnoteErrors.filter((e) => !e.file || e.file === results[0]?.file || e.message.includes(results[0]?.file))
    : bookFootnoteErrors;

  const totalHardErrors =
    results.reduce((sum, r) => sum + r.errors.length, 0) + relevantBookErrors.length;
  const totalSignals = results.reduce((sum, r) => sum + r.signals.length, 0);
  const elapsedMs = Date.now() - startedAt;

  const payload = {
    passed: totalHardErrors === 0,
    elapsedMs,
    scope: bookDir || targetFiles[0],
    filesChecked: results.length,
    avgChars,
    totalHardErrors,
    totalSignals,
    bookFootnoteErrors: relevantBookErrors,
    files: results.map(({ footnotes, ...rest }) => rest),
  };

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  } else {
    const status = payload.passed ? "PASS" : "FAIL";
    process.stdout.write(`[${status}] ${results.length}개 파일 검사 완료 (${elapsedMs}ms) | Hard Errors: ${totalHardErrors} | Soft Signals: ${totalSignals}\n`);
    if (avgChars) {
      const totalChars = results.reduce((s, r) => s + r.stats.chars, 0);
      const totalNoSp = results.reduce((s, r) => s + r.stats.noSpace, 0);
      process.stdout.write(`총 분량: ${totalChars.toLocaleString()}자 (공백 제외 ${totalNoSp.toLocaleString()}자) | 장 평균: ${avgChars.toLocaleString()}자\n`);
    }
    if (relevantBookErrors.length) {
      process.stdout.write("\n[권 단위 각주 오류]\n");
      for (const e of relevantBookErrors) {
        process.stdout.write(`  - (${e.id}) ${e.message}\n`);
      }
    }
    for (const r of results) {
      const mark = r.errors.length ? "FAIL" : r.signals.length ? "NOTE" : "OK  ";
      process.stdout.write(
        `\n${mark} ${r.file} (${r.stats.chars.toLocaleString()}자 / 문단 ${r.stats.paragraphs} / 평균 ${r.stats.avgParaLen}자 / 1문장 ${r.stats.oneSentencePct}% / 의 ${r.stats.uiPer1k} / 이었다 ${r.stats.ieotPct}% / 과거 ${r.stats.pastTotalPct}% / 현재동사 ${r.stats.clippedPresentPct}% / 에세이 ${r.stats.essayEndingPct}% / 4연타 ${r.stats.sameRun3} / 인명반복 ${r.stats.entityRepeatCount} / 1인칭 ${r.stats.firstPersonCount} / 설명 ${r.stats.explainEndingCount} / 헤징 ${r.stats.hedgeCloserCount} / 각주 ${r.stats.footnoteDefs})\n`,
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

if (import.meta.url === `file:///${process.argv[1].replaceAll("\\", "/")}` || process.argv[1]?.endsWith("lint-manuscript.mjs")) {
  main().catch((err) => {
    process.stderr.write(`오류: ${err.message}\n`);
    process.exitCode = 1;
  });
}
