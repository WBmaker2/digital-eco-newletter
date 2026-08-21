import { DEFAULT_COPY, IMAGE_PRESETS, THEMES, getPresetUrl, getTheme } from "./content.js";
import { createLocalStore, sanitizeReport } from "./storage.js";

const form = document.getElementById("report-form");
const themeList = document.getElementById("theme-list");
const presetList = document.getElementById("preset-list");
const headlineInput = document.getElementById("headline-input");
const reporterInput = document.getElementById("reporter-input");
const factInput = document.getElementById("fact-input");
const evidenceInput = document.getElementById("evidence-input");
const importanceInput = document.getElementById("importance-input");
const actionInput = document.getElementById("action-input");
const sourceInput = document.getElementById("source-input");
const imageInput = document.getElementById("image-input");
const imageCaptionInput = document.getElementById("image-caption-input");
const message = document.getElementById("form-message");
const reviewPanel = document.getElementById("review-panel");
const reviewStatus = document.getElementById("review-status");
const reviewCompleteButton = document.getElementById("review-complete-button");
const storageStatus = document.getElementById("storage-status");
const exportButton = document.getElementById("export-button");
const importButton = document.getElementById("import-button");
const importFileInput = document.getElementById("import-file-input");
const boardList = document.getElementById("board-list");
const emptyBoard = document.getElementById("empty-board");
const boardCount = document.getElementById("board-count");
const updatesDialog = document.getElementById("updates-dialog");

const preview = {
  date: document.getElementById("preview-date"),
  badge: document.getElementById("preview-theme-badge"),
  summary: document.getElementById("preview-theme-summary"),
  headline: document.getElementById("preview-headline"),
  reporter: document.getElementById("preview-reporter"),
  fact: document.getElementById("preview-fact"),
  evidence: document.getElementById("preview-evidence"),
  importance: document.getElementById("preview-importance"),
  action: document.getElementById("preview-action"),
  source: document.getElementById("preview-source"),
  image: document.getElementById("preview-image"),
  caption: document.getElementById("preview-caption")
};

const counters = [
  [factInput, document.getElementById("fact-count")],
  [evidenceInput, document.getElementById("evidence-count")],
  [importanceInput, document.getElementById("importance-count")],
  [actionInput, document.getElementById("action-count")]
];

const reviewInputs = [
  document.getElementById("review-fact"),
  document.getElementById("review-evidence"),
  document.getElementById("review-source"),
  document.getElementById("review-action")
];

const state = {
  selectedPreset: THEMES[0].preset,
  reviewComplete: false,
  reports: []
};

const TAG_COLORS = new Set(["green", "cyan", "blue", "amber"]);

const store = createLocalStore();

function formatDate(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short"
  }).format(Number.isNaN(date.getTime()) ? new Date() : date);
}

function formatShortDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "날짜 없음";
  return new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "numeric", day: "numeric" }).format(date);
}

function setMessage(text = "", tone = "") {
  message.className = `form-message ${text ? `message-${tone || "success"}` : ""}`;
  message.textContent = text;
}

function setStorageStatus(text, tone = "") {
  storageStatus.className = `storage-status ${tone ? `storage-${tone}` : ""}`;
  storageStatus.textContent = text;
}

function selectedTheme() {
  const selected = document.querySelector("input[name='theme']:checked");
  return getTheme(selected?.value);
}

function tagClass(color, fallback = "green") {
  return `tag-${TAG_COLORS.has(color) ? color : fallback}`;
}

function safeImageUrl(value, fallbackPreset) {
  const trimmed = String(value || "").trim();
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("data:image/") ? trimmed : getPresetUrl(fallbackPreset);
}

function setImageSource(image, url, fallbackPreset, alt) {
  image.dataset.fallbackUsed = "false";
  image.alt = alt;
  image.onerror = () => {
    if (image.dataset.fallbackUsed === "true") return;
    image.dataset.fallbackUsed = "true";
    image.src = getPresetUrl(fallbackPreset);
  };
  image.src = url;
}

function renderThemeOptions() {
  themeList.replaceChildren();
  THEMES.forEach((theme, index) => {
    const label = document.createElement("label");
    label.className = "theme-option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "theme";
    input.value = theme.id;
    input.checked = index === 0;

    const title = document.createElement("span");
    title.className = "theme-option-title";
    title.textContent = theme.title;
    const prompt = document.createElement("span");
    prompt.className = "theme-option-prompt";
    prompt.textContent = theme.prompt;

    label.append(input, title, prompt);
    themeList.append(label);
  });
}

function renderPresetButtons() {
  presetList.replaceChildren();
  Object.entries(IMAGE_PRESETS).forEach(([key, preset]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "preset-button";
    button.dataset.preset = key;
    button.textContent = preset.label;
    button.classList.toggle("is-selected", key === state.selectedPreset);
    presetList.append(button);
  });
}

function updateCounters() {
  counters.forEach(([input, output]) => {
    output.value = `${input.value.length} / ${input.maxLength}`;
    output.textContent = output.value;
  });
}

function updatePreview() {
  const theme = selectedTheme();
  const preset = IMAGE_PRESETS[state.selectedPreset] || IMAGE_PRESETS[theme.preset];
  const headline = headlineInput.value.trim() || DEFAULT_COPY.headline;
  const reporter = reporterInput.value.trim() || DEFAULT_COPY.reporter;
  const imageCaption = imageCaptionInput.value.trim() || preset.caption;

  preview.date.textContent = formatDate();
  preview.badge.className = `topic-badge tag-${theme.color}`;
  preview.badge.textContent = theme.short;
  preview.summary.textContent = theme.summary;
  preview.headline.textContent = headline;
  preview.reporter.textContent = `${reporter} 작성`;
  preview.fact.textContent = factInput.value.trim() || DEFAULT_COPY.fact;
  preview.evidence.textContent = evidenceInput.value.trim() || DEFAULT_COPY.evidence;
  preview.importance.textContent = importanceInput.value.trim() || DEFAULT_COPY.importance;
  preview.action.textContent = actionInput.value.trim() || DEFAULT_COPY.action;
  preview.source.textContent = sourceInput.value.trim() || DEFAULT_COPY.source;
  preview.caption.textContent = imageCaption;
  setImageSource(preview.image, safeImageUrl(imageInput.value, state.selectedPreset), state.selectedPreset, `${theme.title} 이미지`);
  updateCounters();
}

function resetReviewState() {
  if (!state.reviewComplete) return;
  state.reviewComplete = false;
  reviewPanel.classList.remove("is-complete");
  reviewStatus.textContent = "검토 전";
  reviewCompleteButton.disabled = false;
  reviewCompleteButton.textContent = "검토 완료하기";
  reviewCompleteButton.classList.add("gi-pulse");
}

function allReviewChecksComplete() {
  return reviewInputs.every((input) => input.checked);
}

function completeReview() {
  if (!form.checkValidity()) {
    form.reportValidity();
    setMessage("먼저 제목, 내용, 출처를 모두 작성해 주세요.", "warn");
    return;
  }
  if (!allReviewChecksComplete()) {
    setMessage("체크리스트 네 항목을 모두 확인한 뒤 검토 완료를 눌러 주세요.", "warn");
    return;
  }

  state.reviewComplete = true;
  reviewPanel.classList.add("is-complete");
  reviewStatus.textContent = "검토 완료";
  reviewCompleteButton.disabled = true;
  reviewCompleteButton.textContent = "검토 완료됨";
  reviewCompleteButton.classList.remove("gi-pulse");
  setMessage("좋아요. 이제 미리보기의 ‘이 기기에 기사 저장하기’를 눌러 주세요.", "success");
}

function buildReport() {
  const theme = selectedTheme();
  const now = new Date().toISOString();
  return sanitizeReport({
    themeId: theme.id,
    themeTitle: theme.title,
    themeShort: theme.short,
    themeColor: theme.color,
    headline: headlineInput.value,
    reporter: reporterInput.value,
    fact: factInput.value,
    evidence: evidenceInput.value,
    importance: importanceInput.value,
    action: actionInput.value,
    source: sourceInput.value,
    imageUrl: safeImageUrl(imageInput.value, state.selectedPreset),
    imageCaption: imageCaptionInput.value || IMAGE_PRESETS[state.selectedPreset].caption,
    createdAt: now
  });
}

function reportDate(report) {
  return new Date(report.createdAt);
}

function appendDetail(parent, label, value) {
  const detail = document.createElement("p");
  detail.className = "archive-detail";
  const heading = document.createElement("strong");
  heading.textContent = label;
  detail.append(heading, document.createTextNode(value || "내용 없음"));
  parent.append(detail);
}

function renderArchive() {
  const reports = [...state.reports].sort((a, b) => reportDate(b) - reportDate(a));
  boardList.replaceChildren();
  emptyBoard.hidden = reports.length > 0;
  boardCount.textContent = `저장한 기사 ${reports.length}개`;
  exportButton.disabled = reports.length === 0;

  reports.forEach((report) => {
    const theme = getTheme(report.themeId);
    const card = document.createElement("article");
    card.className = "archive-card";

    const image = document.createElement("img");
    const preset = theme.preset;
    setImageSource(image, safeImageUrl(report.imageUrl, preset), preset, `${theme.title} 저장 이미지`);
    card.append(image);

    const body = document.createElement("div");
    body.className = "archive-card-body";
    const meta = document.createElement("div");
    meta.className = "archive-card-meta";
    const tag = document.createElement("span");
    tag.className = `topic-badge ${tagClass(report.themeColor, theme.color)}`;
    tag.textContent = report.themeShort || theme.short;
    const date = document.createElement("time");
    date.dateTime = report.createdAt;
    date.textContent = formatShortDate(report.createdAt);
    meta.append(tag, date);

    const headline = document.createElement("h3");
    headline.textContent = report.headline;
    const reporter = document.createElement("p");
    reporter.className = "archive-reporter";
    reporter.textContent = `${report.reporter} 작성`;
    const details = document.createElement("div");
    details.className = "archive-details";
    appendDetail(details, "사실", report.fact);
    appendDetail(details, "근거", report.evidence);
    appendDetail(details, "왜 중요한가", report.importance);
    appendDetail(details, "실천안", report.action);

    const source = document.createElement("p");
    source.className = "archive-source";
    const sourceLabel = document.createElement("strong");
    sourceLabel.textContent = "출처: ";
    source.append(sourceLabel, document.createTextNode(report.source || "출처 미입력"));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.dataset.deleteId = report.id;
    deleteButton.textContent = "이 기록 삭제";

    body.append(meta, headline, reporter, details, source, deleteButton);
    card.append(body);
    boardList.append(card);
  });
}

function saveArticle(event) {
  event.preventDefault();
  if (!form.checkValidity()) {
    form.reportValidity();
    setMessage("제목, 기자 이름, 네 가지 기사 내용, 출처를 모두 채워 주세요.", "warn");
    return;
  }
  if (!state.reviewComplete) {
    setMessage("저장하기 전에 근거 체크리스트를 확인하고 검토 완료를 눌러 주세요.", "warn");
    reviewPanel.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  try {
    const result = store.add(buildReport());
    state.reports = result.reports;
    renderArchive();
    setStorageStatus("저장 완료 · 이 브라우저에서 다시 불러올 수 있습니다.");
    setMessage("기사가 이 브라우저에 저장되었습니다. 보관함에서 다시 읽어 보세요.", "success");
    document.getElementById("local-archive").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    setStorageStatus(error.message, "error");
    setMessage(`기사를 저장하지 못했습니다: ${error.message}`, "error");
  }
}

function removeReport(id) {
  if (!window.confirm("이 브라우저에서 이 기록을 삭제할까요?")) return;
  try {
    const result = store.remove(id);
    state.reports = result.reports;
    renderArchive();
    setStorageStatus("삭제 완료 · 남은 기록은 이 브라우저에 저장되어 있습니다.");
    setMessage("기록을 삭제했습니다.", "success");
  } catch (error) {
    setStorageStatus(error.message, "error");
    setMessage(`기록을 삭제하지 못했습니다: ${error.message}`, "error");
  }
}

function exportJson() {
  try {
    const blob = new Blob([store.exportJson()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10).replaceAll("-", "");
    link.href = url;
    link.download = `green-class-environment-news-${stamp}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStorageStatus("JSON 백업 파일을 만들었습니다. 안전한 곳에 보관해 주세요.", "migrated");
  } catch (error) {
    setStorageStatus(`JSON 백업을 만들지 못했습니다: ${error.message}`, "error");
  }
}

async function importJson(file) {
  if (!file) return;
  try {
    const result = store.importJson(await file.text());
    state.reports = result.reports;
    renderArchive();
    setStorageStatus("JSON 기록을 기존 보관함과 합쳐 복원했습니다.", "migrated");
    setMessage("백업 기록을 불러왔습니다.", "success");
  } catch (error) {
    setStorageStatus(error.message, "error");
    setMessage(`JSON을 가져오지 못했습니다: ${error.message}`, "error");
  } finally {
    importFileInput.value = "";
  }
}

function openUpdates() {
  if (typeof updatesDialog.showModal === "function") {
    updatesDialog.showModal();
  } else {
    updatesDialog.setAttribute("open", "");
  }
}

function closeUpdates() {
  if (typeof updatesDialog.close === "function") updatesDialog.close();
  else updatesDialog.removeAttribute("open");
}

function handleDraftChange(event) {
  if (event.target.matches("input[type='checkbox']")) {
    if (state.reviewComplete) resetReviewState();
  } else {
    resetReviewState();
  }
  if (event.target.matches("input[name='theme']")) {
    state.selectedPreset = selectedTheme().preset;
    renderPresetButtons();
  }
  updatePreview();
}

function wireEvents() {
  form.addEventListener("input", handleDraftChange);
  form.addEventListener("change", handleDraftChange);
  form.addEventListener("submit", saveArticle);
  reviewCompleteButton.addEventListener("click", completeReview);
  reviewInputs.forEach((input) => input.addEventListener("change", () => {
    if (!state.reviewComplete) reviewStatus.textContent = allReviewChecksComplete() ? "확인 완료 준비" : "검토 전";
  }));

  presetList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-preset]");
    if (!button) return;
    state.selectedPreset = button.dataset.preset;
    imageInput.value = "";
    renderPresetButtons();
    resetReviewState();
    updatePreview();
  });

  boardList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-id]");
    if (button) removeReport(button.dataset.deleteId);
  });

  exportButton.addEventListener("click", exportJson);
  importButton.addEventListener("click", () => importFileInput.click());
  importFileInput.addEventListener("change", () => importJson(importFileInput.files?.[0]));

  document.getElementById("updates-button").addEventListener("click", openUpdates);
  document.getElementById("footer-updates-button").addEventListener("click", openUpdates);
  document.getElementById("close-updates-button").addEventListener("click", closeUpdates);
  updatesDialog.addEventListener("click", (event) => {
    if (event.target === updatesDialog) closeUpdates();
  });
}

function initialize() {
  renderThemeOptions();
  renderPresetButtons();
  wireEvents();
  updatePreview();

  const loaded = store.load();
  state.reports = loaded.reports;
  renderArchive();
  if (!loaded.ok) {
    setStorageStatus("이 브라우저의 저장 공간을 읽지 못했습니다. JSON 백업을 준비해 주세요.", "error");
  } else if (loaded.migrated) {
    setStorageStatus("이전 기록을 새 로컬 저장 형식으로 옮겼습니다.", "migrated");
  } else {
    setStorageStatus("준비 완료 · 작성한 기사는 이 브라우저에만 저장됩니다.");
  }
}

initialize();
