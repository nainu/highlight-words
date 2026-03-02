import { HighlightSettings, WordEntry, SiteRule, MatchType } from "../shared/types";
import { loadSettings, saveSettings, generateId } from "../shared/storage";
import { getColorForIndex } from "../shared/colors";
import Sortable from "sortablejs";

let settings: HighlightSettings;

const wordInput = document.getElementById("wordInput") as HTMLInputElement;
const matchTypeSelect = document.getElementById("matchTypeSelect") as HTMLSelectElement;
const addWordBtn = document.getElementById("addWordBtn") as HTMLButtonElement;
const wordListEl = document.getElementById("wordList") as HTMLElement;

const sitePatternInput = document.getElementById("sitePatternInput") as HTMLInputElement;
const siteModeSelect = document.getElementById("siteModeSelect") as HTMLSelectElement;
const addSiteBtn = document.getElementById("addSiteBtn") as HTMLButtonElement;
const siteRuleListEl = document.getElementById("siteRuleList") as HTMLElement;

const exportBtn = document.getElementById("exportBtn") as HTMLButtonElement;
const importBtn = document.getElementById("importBtn") as HTMLButtonElement;
const importFile = document.getElementById("importFile") as HTMLInputElement;

const toastEl = document.getElementById("toast") as HTMLElement;

async function init() {
  settings = await loadSettings();
  renderWordList();
  renderSiteRules();
  initSortable();
  bindEvents();
}

function bindEvents() {
  addWordBtn.addEventListener("click", addWord);
  wordInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addWord();
  });

  addSiteBtn.addEventListener("click", addSiteRule);
  sitePatternInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addSiteRule();
  });

  exportBtn.addEventListener("click", exportSettings);
  importBtn.addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", importSettings);
}

// --- Word management ---

function addWord() {
  const word = wordInput.value.trim();
  if (!word) return;

  const matchType = matchTypeSelect.value as MatchType;

  if (matchType === "regex") {
    try {
      new RegExp(word);
    } catch {
      showToast("유효하지 않은 정규식입니다.");
      return;
    }
  }

  const entry: WordEntry = {
    id: generateId(),
    word,
    matchType,
    enabled: true,
  };

  settings.words.push(entry);
  save();
  wordInput.value = "";
  wordInput.focus();
  renderWordList();
}

function removeWord(id: string) {
  settings.words = settings.words.filter((w) => w.id !== id);
  save();
  renderWordList();
}

function toggleWord(id: string) {
  const word = settings.words.find((w) => w.id === id);
  if (word) {
    word.enabled = !word.enabled;
    save();
    renderWordList();
  }
}

function editWord(id: string) {
  const word = settings.words.find((w) => w.id === id);
  if (!word) return;

  const newValue = prompt("단어 수정:", word.word);
  if (newValue === null) return;
  const trimmed = newValue.trim();
  if (!trimmed) return;

  if (word.matchType === "regex") {
    try {
      new RegExp(trimmed);
    } catch {
      showToast("유효하지 않은 정규식입니다.");
      return;
    }
  }

  word.word = trimmed;
  save();
  renderWordList();
}

function renderWordList() {
  if (settings.words.length === 0) {
    wordListEl.innerHTML = '<div class="empty-state">등록된 단어가 없습니다.</div>';
    return;
  }

  wordListEl.innerHTML = settings.words
    .map((w, i) => {
      const color = getColorForIndex(i);
      const opacity = w.enabled ? "1" : "0.4";
      return `
        <div class="word-item" data-id="${w.id}" style="opacity: ${opacity}">
          <span class="drag-handle">⠿</span>
          <span class="color-dot" style="background: ${color}"></span>
          <span class="word-text" title="${escapeHtml(w.word)}">${escapeHtml(w.word)}</span>
          <span class="match-type">${w.matchType === "regex" ? "정규식" : "Exact"}</span>
          <div class="word-actions">
            <button class="btn btn-sm" data-action="toggle" data-id="${w.id}">
              ${w.enabled ? "끄기" : "켜기"}
            </button>
            <button class="btn btn-sm" data-action="edit" data-id="${w.id}">수정</button>
            <button class="btn btn-sm btn-danger" data-action="remove" data-id="${w.id}">삭제</button>
          </div>
        </div>
      `;
    })
    .join("");

  wordListEl.querySelectorAll("[data-action]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const target = e.currentTarget as HTMLElement;
      const action = target.dataset.action;
      const id = target.dataset.id!;
      if (action === "remove") removeWord(id);
      else if (action === "toggle") toggleWord(id);
      else if (action === "edit") editWord(id);
    });
  });
}

function initSortable() {
  Sortable.create(wordListEl, {
    handle: ".drag-handle",
    ghostClass: "sortable-ghost",
    animation: 150,
    onEnd(evt) {
      if (evt.oldIndex == null || evt.newIndex == null) return;
      const [moved] = settings.words.splice(evt.oldIndex, 1);
      settings.words.splice(evt.newIndex, 0, moved);
      save();
      renderWordList();
    },
  });
}

// --- Site rules ---

function addSiteRule() {
  const pattern = sitePatternInput.value.trim();
  if (!pattern) return;

  const mode = siteModeSelect.value as "include" | "exclude";
  const rule: SiteRule = {
    id: generateId(),
    pattern,
    mode,
  };

  settings.siteRules.push(rule);
  save();
  sitePatternInput.value = "";
  sitePatternInput.focus();
  renderSiteRules();
}

function removeSiteRule(id: string) {
  settings.siteRules = settings.siteRules.filter((r) => r.id !== id);
  save();
  renderSiteRules();
}

function renderSiteRules() {
  if (settings.siteRules.length === 0) {
    siteRuleListEl.innerHTML = '<div class="empty-state">등록된 사이트 규칙이 없습니다.</div>';
    return;
  }

  siteRuleListEl.innerHTML = settings.siteRules
    .map(
      (r) => `
      <div class="site-rule-item" data-id="${r.id}">
        <span class="rule-mode ${r.mode}">${r.mode === "include" ? "포함" : "제외"}</span>
        <span class="rule-pattern">${escapeHtml(r.pattern)}</span>
        <button class="btn btn-sm btn-danger" data-action="remove-rule" data-id="${r.id}">삭제</button>
      </div>
    `
    )
    .join("");

  siteRuleListEl.querySelectorAll("[data-action='remove-rule']").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const id = (e.currentTarget as HTMLElement).dataset.id!;
      removeSiteRule(id);
    });
  });
}

// --- Import / Export ---

function exportSettings() {
  const data = JSON.stringify(settings, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "highlight-words-settings.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("설정을 내보냈습니다.");
}

function importSettings() {
  const file = importFile.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target?.result as string) as HighlightSettings;
      if (!data.words || !Array.isArray(data.words)) {
        throw new Error("Invalid format");
      }
      settings = {
        globalEnabled: data.globalEnabled ?? true,
        words: data.words,
        siteRules: data.siteRules ?? [],
      };
      await save();
      renderWordList();
      renderSiteRules();
      showToast("설정을 가져왔습니다.");
    } catch {
      showToast("유효하지 않은 파일입니다.");
    }
    importFile.value = "";
  };
  reader.readAsText(file);
}

// --- Helpers ---

async function save() {
  await saveSettings(settings);
}

function escapeHtml(str: string): string {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

let toastTimer: ReturnType<typeof setTimeout>;
function showToast(message: string) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2500);
}

init();
