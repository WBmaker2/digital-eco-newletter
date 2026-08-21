const STORAGE_KEY = "green-class-environment-news-local-v3";
const LEGACY_STORAGE_KEY = "green-class-environment-news-v1";
const LEGACY_STORAGE_PREFIX = "green-class-environment-news-v2:";
const STORAGE_VERSION = 3;
const EXPORT_FORMAT = "green-class-environment-news-local";

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function text(value, fallback = "") {
  return String(value ?? fallback).trim();
}

function dateString(value) {
  const parsed = value ? new Date(value) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date().toISOString() : parsed.toISOString();
}

export function sanitizeReport(report = {}) {
  const legacyBody = text(report.body);
  const fact = text(report.fact || legacyBody);
  const evidence = text(report.evidence);
  const importance = text(report.importance);
  const action = text(report.action);

  return {
    id: text(report.id) || makeId(),
    themeId: text(report.themeId, "acid-rain").slice(0, 40),
    themeTitle: text(report.themeTitle, "환경 뉴스").slice(0, 80),
    themeShort: text(report.themeShort, "환경 뉴스").slice(0, 40),
    themeColor: text(report.themeColor, "green").slice(0, 20),
    headline: text(report.headline).slice(0, 72),
    reporter: text(report.reporter).slice(0, 24),
    fact: fact.slice(0, 500),
    evidence: evidence.slice(0, 500),
    importance: importance.slice(0, 500),
    action: action.slice(0, 500),
    source: text(report.source, "수업에서 제공한 환경 자료").slice(0, 240),
    imageUrl: text(report.imageUrl).slice(0, 20000),
    imageCaption: text(report.imageCaption || report.caption, "환경 뉴스 이미지").slice(0, 160),
    body: [fact, evidence, importance, action].filter(Boolean).join("\n\n").slice(0, 2000),
    createdAt: dateString(report.createdAt || report.createdAtClient)
  };
}

function extractReports(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.reports)) return parsed.reports;
  throw new Error("기사 목록 형식을 읽을 수 없습니다.");
}

function parseStoredValue(raw) {
  if (!raw) return [];
  return extractReports(JSON.parse(raw));
}

function readLegacyReports() {
  const legacyReports = [];
  const keys = [LEGACY_STORAGE_KEY];

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);
    if (key?.startsWith(LEGACY_STORAGE_PREFIX)) keys.push(key);
  }

  keys.forEach((key) => {
    const raw = localStorage.getItem(key);
    if (!raw) return;
    try {
      legacyReports.push(...parseStoredValue(raw));
    } catch {
      // 오래된 잘못된 값은 새 저장소를 막지 않고 건너뜁니다.
    }
  });

  const unique = new Map();
  legacyReports.map(sanitizeReport).forEach((report) => unique.set(report.id, report));
  return [...unique.values()];
}

function readEnvelope() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    return {
      reports: parseStoredValue(raw).map(sanitizeReport),
      migrated: false
    };
  }

  const legacyReports = readLegacyReports();
  return {
    reports: legacyReports,
    migrated: legacyReports.length > 0
  };
}

function writeEnvelope(reports) {
  const payload = {
    version: STORAGE_VERSION,
    updatedAt: new Date().toISOString(),
    reports: reports.map(sanitizeReport)
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  return payload.reports;
}

function validateImport(parsed) {
  const imported = extractReports(parsed).map(sanitizeReport);
  if (imported.length === 0) throw new Error("가져올 기사가 없습니다.");

  const invalid = imported.find((report) => !report.headline || !report.reporter || !report.body);
  if (invalid) throw new Error("제목, 기자 이름, 기사 내용이 없는 기록이 포함되어 있습니다.");
  return imported;
}

export function createLocalStore() {
  let reports = [];

  function load() {
    try {
      const result = readEnvelope();
      reports = result.reports;
      if (result.migrated && reports.length > 0) writeEnvelope(reports);
      return { ok: true, available: true, reports: [...reports], migrated: result.migrated };
    } catch (error) {
      reports = [];
      return {
        ok: false,
        available: false,
        reports: [],
        migrated: false,
        error: new Error("이 브라우저의 저장 공간을 읽지 못했습니다.", { cause: error })
      };
    }
  }

  function persist(nextReports) {
    try {
      reports = writeEnvelope(nextReports);
      return { ok: true, reports: [...reports] };
    } catch (error) {
      throw new Error("저장 공간이 닫혀 있거나 부족합니다. JSON 백업을 먼저 확인해 주세요.", { cause: error });
    }
  }

  return {
    load,
    list() {
      return [...reports];
    },
    add(report) {
      return persist([...reports, sanitizeReport(report)]);
    },
    remove(id) {
      return persist(reports.filter((report) => report.id !== id));
    },
    exportJson() {
      return JSON.stringify({
        format: EXPORT_FORMAT,
        version: 1,
        exportedAt: new Date().toISOString(),
        reports
      }, null, 2);
    },
    importJson(rawJson) {
      let parsed;
      try {
        parsed = JSON.parse(rawJson);
      } catch (error) {
        throw new Error("JSON 파일을 읽을 수 없습니다.", { cause: error });
      }

      const incoming = validateImport(parsed);
      const merged = new Map(reports.map((report) => [report.id, report]));
      incoming.forEach((report) => merged.set(report.id, report));
      return persist([...merged.values()]);
    }
  };
}

export { STORAGE_KEY, STORAGE_VERSION };
