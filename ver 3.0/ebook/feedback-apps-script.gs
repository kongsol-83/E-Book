/**
 * 〈게임 기획자, 보드게임을 출시하다〉 — 베타리더 피드백 & 저자 인라인 편집 로그 수집기 (Google Apps Script)
 *
 * 시트 구성 (자동 생성):
 *  - `피드백` 탭: 베타리더 하이라이트 코멘트 수집 (무로그인 쓰기, 저자 REVIEW_KEY 읽기/상태 변경)
 *  - `편집로그` 탭: 저자 전용 인라인 문구 편집(Before → After + 의도/태그/범위) 동기화 (쓰기/읽기/수정/삭제 모두 REVIEW_KEY 필수)
 *
 * [최초 2분 배포 방법]
 * 1. Google Drive에서 새 Google Sheets 생성 (권한은 '나만 보기' 비공개 유지)
 * 2. 시트 상단 메뉴: 확장 프로그램 → Apps Script 클릭
 * 3. 기본 코드를 지우고 이 파일 전체를 붙여넣은 뒤 저장(Ctrl+S)
 * 4. 왼쪽 톱니바퀴(프로젝트 설정) → 하단 '스크립트 속성' 추가:
 *      속성: REVIEW_KEY   |   값: 공솔님만 아는 비밀키 (예: my-secret-review-2026)
 *    (※ 이 비밀키는 절대 HTML이나 GitHub에 올리지 마세요.)
 * 5. 우측 상단 [배포] → [새 배포] → 유형: [웹 앱]
 *      - 다음 사용자 권한으로 실행: 나(본인 계정)
 *      - 액세스 권한이 있는 사용자: 모든 사용자
 *    → [배포] 클릭 후 권한 승인 → 생성된 웹 앱 URL (https://script.google.com/macros/s/.../exec) 복사
 * 6. `ver 3.0/ebook/build-ebook.mjs` 상단 `FEEDBACK_ENDPOINT`에 해당 URL을 넣고
 *    `node "ver 3.0/ebook/build-ebook.mjs"` 실행 후 git push 하면 즉시 연동됩니다.
 *
 * [기존 배포 업데이트 방법 (URL 유지)]
 * - Apps Script에 최신 코드 붙여넣기 & 저장 → 우측 상단 [배포] → [배포 관리] → 연필 아이콘(수정) →
 *   버전: [새 버전] 선택 → [배포] 클릭 (기존 웹 앱 URL이 그대로 유지됩니다.)
 */

const SHEET_NAME = "피드백";
const HEADERS = [
  "id",
  "created_at",
  "chapter_slug",
  "chapter_title",
  "section_title",
  "pid",
  "quote",
  "prefix",
  "suffix",
  "category",
  "comment",
  "author_name",
  "page_url",
  "status",
];
const ALLOWED_STATUSES = ["미확인", "반영", "보류", "제외"];
const ALLOWED_CATEGORIES = ["오탈자/어색함", "내용 의견", "좋아요", "질문", "기타"];

const EDIT_SHEET_NAME = "편집로그";
const EDIT_HEADERS = [
  "id",
  "created_at",
  "updated_at",
  "chapter_slug",
  "chapter_title",
  "section_title",
  "pid",
  "before_text",
  "after_text",
  "tags",
  "scope",
  "intent_note",
  "status",
  "page_url",
];
const ALLOWED_EDIT_STATUSES = ["대기", "직접반영완료", "학습완료", "보류", "폐기"];
const ALLOWED_EDIT_SCOPES = ["이 문장만", "이 장 전체 톤", "전권 룰·프롬프트"];

const DEFAULT_DATA_ROWS = 10000; // 기본 데이터 수용량 (헤더 1행 + 10,000행 = 총 10,001행)
const AUTO_EXPAND_ROWS = 1000; // 10,000행 초과 시 자동 증설 단위

function getReviewKey_() {
  return (PropertiesService.getScriptProperties().getProperty("REVIEW_KEY") || "").trim();
}

function isAuthorizedKey_(provided) {
  const expected = getReviewKey_();
  const clean = cleanStr_(provided, 128);
  return Boolean(expected && clean && clean === expected);
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function buildListValidation_(values) {
  return SpreadsheetApp.newDataValidation()
    .requireValueInList(values, true)
    .setAllowInvalid(false)
    .build();
}

function ensureSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  const isNewSheet = sheet.getLastRow() === 0;
  if (isNewSheet) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight("bold").setBackground("#F3F2EE");
    sheet.setColumnWidth(2, 155); // created_at
    sheet.setColumnWidth(4, 210); // chapter_title
    sheet.setColumnWidth(5, 170); // section_title
    sheet.setColumnWidth(7, 290); // quote
    sheet.setColumnWidth(11, 340); // comment
    sheet.setColumnWidth(12, 110); // author_name
    sheet.setColumnWidth(13, 220); // page_url
    sheet.setColumnWidth(14, 95); // status
  }

  const targetMaxRows = DEFAULT_DATA_ROWS + 1;
  const curMaxRows = sheet.getMaxRows();
  if (curMaxRows < targetMaxRows) {
    sheet.insertRowsAfter(curMaxRows, targetMaxRows - curMaxRows);
  }
  if (isNewSheet || curMaxRows < targetMaxRows) {
    const totalDataRows = Math.max(1, sheet.getMaxRows() - 1);
    sheet.getRange(2, 14, totalDataRows, 1).setDataValidation(buildListValidation_(ALLOWED_STATUSES));
  }
  return sheet;
}

function ensureEditSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(EDIT_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(EDIT_SHEET_NAME);
  }
  const isNewSheet = sheet.getLastRow() === 0;
  if (isNewSheet) {
    sheet.appendRow(EDIT_HEADERS);
    sheet.setFrozenRows(1);
    const headerRange = sheet.getRange(1, 1, 1, EDIT_HEADERS.length);
    headerRange.setFontWeight("bold").setBackground("#E6F4EE");
    sheet.setColumnWidth(2, 150); // created_at
    sheet.setColumnWidth(3, 150); // updated_at
    sheet.setColumnWidth(5, 200); // chapter_title
    sheet.setColumnWidth(6, 165); // section_title
    sheet.setColumnWidth(7, 130); // pid
    sheet.setColumnWidth(8, 360); // before_text
    sheet.setColumnWidth(9, 360); // after_text
    sheet.setColumnWidth(10, 180); // tags
    sheet.setColumnWidth(11, 125); // scope
    sheet.setColumnWidth(12, 260); // intent_note
    sheet.setColumnWidth(13, 110); // status
    sheet.setColumnWidth(14, 210); // page_url
  }

  const targetMaxRows = DEFAULT_DATA_ROWS + 1;
  const curMaxRows = sheet.getMaxRows();
  if (curMaxRows < targetMaxRows) {
    sheet.insertRowsAfter(curMaxRows, targetMaxRows - curMaxRows);
  }
  if (isNewSheet || curMaxRows < targetMaxRows) {
    const totalDataRows = Math.max(1, sheet.getMaxRows() - 1);
    sheet.getRange(2, 13, totalDataRows, 1).setDataValidation(buildListValidation_(ALLOWED_EDIT_STATUSES));
  }
  return sheet;
}

/**
 * 일반 텍스트 서식(@)을 먼저 지정한 뒤 기록하여
 * '-', '+', '=', ''' 시작 텍스트가 수식(#NAME?/#ERROR!)이나 날짜로 깨지지 않게 보존한다.
 */
function appendSafeRow_(sheet, row, statusColIndex, allowedStatuses) {
  const nextRow = sheet.getLastRow() + 1;
  const maxRows = sheet.getMaxRows();
  if (nextRow > maxRows) {
    sheet.insertRowsAfter(maxRows, AUTO_EXPAND_ROWS);
    sheet
      .getRange(maxRows + 1, statusColIndex, AUTO_EXPAND_ROWS, 1)
      .setDataValidation(buildListValidation_(allowedStatuses));
  }
  const range = sheet.getRange(nextRow, 1, 1, row.length);
  range.setNumberFormat("@");
  SpreadsheetApp.flush();
  range.setValues([row]);
}

function writeSafeRowAt_(sheet, rowIndex, row) {
  const range = sheet.getRange(rowIndex, 1, 1, row.length);
  range.setNumberFormat("@");
  SpreadsheetApp.flush();
  range.setValues([row]);
}

function cleanStr_(val, maxLen) {
  return String(val || "").replace(/\r\n/g, "\n").trim().slice(0, maxLen);
}

function nowKst_() {
  return Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss");
}

function getSheetUrl_(sheet) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const baseUrl = ss && typeof ss.getUrl === "function" ? ss.getUrl() : "";
    if (!baseUrl) return "";
    if (sheet && typeof sheet.getSheetId === "function") {
      return baseUrl + "#gid=" + sheet.getSheetId();
    }
    return baseUrl;
  } catch (_) {
    return "";
  }
}

function readSheetObjects_(sheet, headers, requiredCols) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  const items = [];
  for (let i = values.length - 1; i >= 0; i--) {
    const row = values[i];
    const hasAny = requiredCols.some((cIdx) => Boolean(row[cIdx]));
    if (!hasAny) continue;
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      const v = row[c];
      obj[headers[c]] =
        v instanceof Date
          ? Utilities.formatDate(v, "Asia/Seoul", "yyyy-MM-dd HH:mm:ss")
          : String(v || "");
    }
    items.push(obj);
  }
  return items;
}

/**
 * 저자 전용 비공개 조회 API
 * 호출: GET https://script.google.com/macros/s/.../exec?key=<REVIEW_KEY>
 * 비밀키가 없거나 불일치하면 데이터를 절대 반환하지 않는다.
 * 기존 베타 피드백(`items`)과 저자 인라인 편집 로그(`edits`)를 함께 반환한다.
 */
function doGet(e) {
  try {
    const provided = e && e.parameter && e.parameter.key;
    if (!isAuthorizedKey_(provided)) {
      return jsonOut_({ ok: false, error: "forbidden" });
    }

    const reqType = cleanStr_(e && e.parameter && e.parameter.type, 20);
    const fbSheet = ensureSheet_();
    const editSheet = ensureEditSheet_();
    const fbSheetUrl = getSheetUrl_(fbSheet);
    const editSheetUrl = getSheetUrl_(editSheet);

    if (reqType === "edits") {
      const edits = readSheetObjects_(editSheet, EDIT_HEADERS, [0, 7, 8]);
      return jsonOut_({
        ok: true,
        supports_edits: true,
        edit_count: edits.length,
        edits: edits,
        edit_sheet_url: editSheetUrl,
      });
    }

    const items = readSheetObjects_(fbSheet, HEADERS, [0, 6, 10]);
    const edits = readSheetObjects_(editSheet, EDIT_HEADERS, [0, 7, 8]);
    return jsonOut_({
      ok: true,
      supports_edits: true,
      count: items.length,
      items: items,
      sheet_url: fbSheetUrl,
      edit_count: edits.length,
      edits: edits,
      edit_sheet_url: editSheetUrl,
    });
  } catch (err) {
    return jsonOut_({ ok: false, error: "server_error" });
  }
}

/**
 * 독자 무로그인 피드백 제출 + 저자 상태 업데이트 + 저자 전용 인라인 편집 로그 CRUD API
 * CORS Preflight 회피를 위해 Content-Type: text/plain;charset=utf-8 JSON 문자열로 수신한다.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const raw = (e && e.postData && e.postData.contents) || "";
    if (!raw || raw.length > 32000) {
      return jsonOut_({ ok: false, error: "invalid_payload" });
    }
    const data = JSON.parse(raw);

    // 1) 저자 전용 피드백 상태 변경 (비밀키 필수)
    if (data.action === "updateStatus") {
      if (!isAuthorizedKey_(data.key)) {
        return jsonOut_({ ok: false, error: "forbidden" });
      }
      const targetId = cleanStr_(data.id, 80);
      const nextStatus = cleanStr_(data.status, 20);
      if (!targetId || ALLOWED_STATUSES.indexOf(nextStatus) === -1) {
        return jsonOut_({ ok: false, error: "invalid_status" });
      }
      const sheet = ensureSheet_();
      const lastRow = sheet.getLastRow();
      if (lastRow <= 1) return jsonOut_({ ok: false, error: "not_found" });
      const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === targetId) {
          sheet.getRange(i + 2, 14).setValue(nextStatus);
          return jsonOut_({ ok: true, id: targetId, status: nextStatus });
        }
      }
      return jsonOut_({ ok: false, error: "not_found" });
    }

    // 2) 저자 전용 인라인 편집 로그 생성 / 갱신 (Upsert, 비밀키 필수)
    if (data.action === "saveEdit") {
      if (!isAuthorizedKey_(data.key)) {
        return jsonOut_({ ok: false, error: "forbidden" });
      }
      const chapterSlug = cleanStr_(data.chapter_slug, 60);
      const pid = cleanStr_(data.pid, 80);
      const beforeText = cleanStr_(data.before_text, 6000);
      const afterText = cleanStr_(data.after_text, 6000);
      if (!chapterSlug || !/^[a-z0-9-]+$/.test(chapterSlug) || !pid || !beforeText || !afterText) {
        return jsonOut_({ ok: false, error: "missing_required_fields" });
      }

      const id = cleanStr_(data.id, 80) || "ed_" + Utilities.getUuid().slice(0, 12);
      const now = nowKst_();
      const rawTags = Array.isArray(data.tags) ? data.tags.join(", ") : cleanStr_(data.tags, 240);
      const tags = cleanStr_(rawTags, 240);
      const rawScope = cleanStr_(data.scope, 40);
      const scope = ALLOWED_EDIT_SCOPES.indexOf(rawScope) !== -1 ? rawScope : "이 문장만";
      const intentNote = cleanStr_(data.intent_note, 1500);
      const rawStatus = cleanStr_(data.status, 24);
      const status = ALLOWED_EDIT_STATUSES.indexOf(rawStatus) !== -1 ? rawStatus : "대기";
      const chapterTitle = cleanStr_(data.chapter_title, 120);
      const sectionTitle = cleanStr_(data.section_title, 120);
      const pageUrl = cleanStr_(data.page_url, 260);

      const sheet = ensureEditSheet_();
      const lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        const existing = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
        for (let i = 0; i < existing.length; i++) {
          if (String(existing[i][0]) === id) {
            const origCreated =
              existing[i][1] instanceof Date
                ? Utilities.formatDate(existing[i][1], "Asia/Seoul", "yyyy-MM-dd HH:mm:ss")
                : String(existing[i][1] || now);
            writeSafeRowAt_(sheet, i + 2, [
              id,
              origCreated,
              now,
              chapterSlug,
              chapterTitle,
              sectionTitle,
              pid,
              beforeText,
              afterText,
              tags,
              scope,
              intentNote,
              status,
              pageUrl,
            ]);
            return jsonOut_({
              ok: true,
              id: id,
              created_at: origCreated,
              updated_at: now,
              updated: true,
              edit_sheet_url: getSheetUrl_(sheet),
            });
          }
        }
      }

      appendSafeRow_(
        sheet,
        [
          id,
          now,
          now,
          chapterSlug,
          chapterTitle,
          sectionTitle,
          pid,
          beforeText,
          afterText,
          tags,
          scope,
          intentNote,
          status,
          pageUrl,
        ],
        13,
        ALLOWED_EDIT_STATUSES
      );

      return jsonOut_({
        ok: true,
        id: id,
        created_at: now,
        updated_at: now,
        updated: false,
        edit_sheet_url: getSheetUrl_(sheet),
      });
    }

    // 3) 저자 전용 인라인 편집 로그 상태 변경 (비밀키 필수)
    if (data.action === "updateEditStatus") {
      if (!isAuthorizedKey_(data.key)) {
        return jsonOut_({ ok: false, error: "forbidden" });
      }
      const targetId = cleanStr_(data.id, 80);
      const nextStatus = cleanStr_(data.status, 24);
      if (!targetId || ALLOWED_EDIT_STATUSES.indexOf(nextStatus) === -1) {
        return jsonOut_({ ok: false, error: "invalid_status" });
      }
      const sheet = ensureEditSheet_();
      const lastRow = sheet.getLastRow();
      if (lastRow <= 1) return jsonOut_({ ok: false, error: "not_found" });
      const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      const now = nowKst_();
      for (let i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === targetId) {
          sheet.getRange(i + 2, 3).setNumberFormat("@").setValue(now);
          sheet.getRange(i + 2, 13).setValue(nextStatus);
          return jsonOut_({ ok: true, id: targetId, status: nextStatus, updated_at: now });
        }
      }
      return jsonOut_({ ok: false, error: "not_found" });
    }

    // 4) 저자 전용 인라인 편집 로그 삭제 (비밀키 필수)
    if (data.action === "deleteEdit") {
      if (!isAuthorizedKey_(data.key)) {
        return jsonOut_({ ok: false, error: "forbidden" });
      }
      const targetId = cleanStr_(data.id, 80);
      if (!targetId) return jsonOut_({ ok: false, error: "invalid_id" });
      const sheet = ensureEditSheet_();
      const lastRow = sheet.getLastRow();
      if (lastRow <= 1) return jsonOut_({ ok: false, error: "not_found" });
      const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (String(ids[i][0]) === targetId) {
          sheet.deleteRow(i + 2);
          return jsonOut_({ ok: true, id: targetId, deleted: true });
        }
      }
      return jsonOut_({ ok: false, error: "not_found" });
    }

    // 5) 일반 베타리더 피드백 제출 (허니팟 체크)
    if (data.website && String(data.website).trim() !== "") {
      return jsonOut_({ ok: true, ignored: true });
    }

    const chapterSlug = cleanStr_(data.chapter_slug, 60);
    const quote = cleanStr_(data.quote, 600);
    const comment = cleanStr_(data.comment, 2000);
    if (!chapterSlug || !/^[a-z0-9-]+$/.test(chapterSlug) || !quote || !comment) {
      return jsonOut_({ ok: false, error: "missing_required_fields" });
    }

    const rawCat = cleanStr_(data.category, 30);
    const category = ALLOWED_CATEGORIES.indexOf(rawCat) !== -1 ? rawCat : "내용 의견";
    const id = cleanStr_(data.id, 80) || "fb_" + Utilities.getUuid().slice(0, 12);
    const createdAt = nowKst_();

    const sheet = ensureSheet_();
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const existingIds = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < existingIds.length; i++) {
        if (String(existingIds[i][0]) === id) {
          return jsonOut_({ ok: true, id: id, duplicated: true });
        }
      }
    }

    appendSafeRow_(
      sheet,
      [
        id,
        createdAt,
        chapterSlug,
        cleanStr_(data.chapter_title, 120),
        cleanStr_(data.section_title, 120),
        cleanStr_(data.pid, 80),
        quote,
        cleanStr_(data.prefix, 60),
        cleanStr_(data.suffix, 60),
        category,
        comment,
        cleanStr_(data.author_name, 40) || "익명",
        cleanStr_(data.page_url, 260),
        "미확인",
      ],
      14,
      ALLOWED_STATUSES
    );

    return jsonOut_({ ok: true, id: id, created_at: createdAt });
  } catch (err) {
    return jsonOut_({ ok: false, error: "server_error" });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}
