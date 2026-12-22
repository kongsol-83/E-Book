/**
 * 〈게임 기획자, 보드게임으로 출시하다〉 — 베타리더 하이라이트 코멘트 수집기 (Google Apps Script)
 *
 * [2분 배포 방법]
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
const DEFAULT_DATA_ROWS = 10000; // 기본 데이터 수용량 (헤더 1행 + 10,000행 = 총 10,001행)
const AUTO_EXPAND_ROWS = 1000; // 10,000행 초과 시 자동 증설 단위

function getReviewKey_() {
  return (PropertiesService.getScriptProperties().getProperty("REVIEW_KEY") || "").trim();
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function buildStatusValidation_() {
  return SpreadsheetApp.newDataValidation()
    .requireValueInList(ALLOWED_STATUSES, true)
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
    sheet.getRange(2, 14, totalDataRows, 1).setDataValidation(buildStatusValidation_());
  }
  return sheet;
}

/**
 * 일반 텍스트 서식(@)을 먼저 지정한 뒤 기록하여
 * '-', '+', '=', ''' 시작 텍스트가 수식(#NAME?/#ERROR!)이나 날짜로 깨지지 않게 보존한다.
 */
function appendSafeRow_(sheet, row) {
  const nextRow = sheet.getLastRow() + 1;
  const maxRows = sheet.getMaxRows();
  if (nextRow > maxRows) {
    sheet.insertRowsAfter(maxRows, AUTO_EXPAND_ROWS);
    sheet.getRange(maxRows + 1, 14, AUTO_EXPAND_ROWS, 1).setDataValidation(buildStatusValidation_());
  }
  const range = sheet.getRange(nextRow, 1, 1, row.length);
  range.setNumberFormat("@");
  SpreadsheetApp.flush();
  range.setValues([row]);
}

function cleanStr_(val, maxLen) {
  return String(val || "").replace(/\r\n/g, "\n").trim().slice(0, maxLen);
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

/**
 * 저자 전용 비공개 조회 API
 * 호출: GET https://script.google.com/macros/s/.../exec?key=<REVIEW_KEY>
 * 비밀키가 없거나 불일치하면 데이터를 절대 반환하지 않는다.
 */
function doGet(e) {
  try {
    const expected = getReviewKey_();
    const provided = cleanStr_(e && e.parameter && e.parameter.key, 128);
    if (!expected || !provided || provided !== expected) {
      return jsonOut_({ ok: false, error: "forbidden" });
    }

    const sheet = ensureSheet_();
    const sheetUrl = getSheetUrl_(sheet);
    const lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return jsonOut_({ ok: true, count: 0, items: [], sheet_url: sheetUrl });
    }

    const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    const items = [];
    for (let i = values.length - 1; i >= 0; i--) {
      const row = values[i];
      if (!row[0] && !row[6] && !row[10]) continue;
      const obj = {};
      for (let c = 0; c < HEADERS.length; c++) {
        const v = row[c];
        obj[HEADERS[c]] = v instanceof Date ? Utilities.formatDate(v, "Asia/Seoul", "yyyy-MM-dd HH:mm:ss") : String(v || "");
      }
      items.push(obj);
    }
    return jsonOut_({ ok: true, count: items.length, items: items, sheet_url: sheetUrl });
  } catch (err) {
    return jsonOut_({ ok: false, error: "server_error" });
  }
}

/**
 * 독자 무로그인 피드백 제출 + 저자 상태 업데이트 API
 * CORS Preflight 회피를 위해 Content-Type: text/plain;charset=utf-8 JSON 문자열로 수신한다.
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const raw = (e && e.postData && e.postData.contents) || "";
    if (!raw || raw.length > 10000) {
      return jsonOut_({ ok: false, error: "invalid_payload" });
    }
    const data = JSON.parse(raw);

    // 1) 저자 전용 상태 변경 요청 (비밀키 필수)
    if (data.action === "updateStatus") {
      const expected = getReviewKey_();
      const provided = cleanStr_(data.key, 128);
      if (!expected || !provided || provided !== expected) {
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

    // 2) 일반 베타리더 피드백 제출 (허니팟 체크)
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
    const createdAt = Utilities.formatDate(new Date(), "Asia/Seoul", "yyyy-MM-dd HH:mm:ss");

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

    appendSafeRow_(sheet, [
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
    ]);

    return jsonOut_({ ok: true, id: id, created_at: createdAt });
  } catch (err) {
    return jsonOut_({ ok: false, error: "server_error" });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}
