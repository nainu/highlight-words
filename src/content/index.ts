import { HighlightSettings } from "../shared/types";
import { loadSettings, onSettingsChanged } from "../shared/storage";
import { isSiteActive } from "../shared/site-matcher";
import { highlightAll, removeAllHighlights } from "./highlighter";
import { startObserving, stopObserving, updateWords } from "./observer";

let currentSettings: HighlightSettings | null = null;
let isActive = false;

async function init() {
  currentSettings = await loadSettings();
  applyHighlights();

  onSettingsChanged((settings) => {
    currentSettings = settings;
    applyHighlights();
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === "toggleHighlight") {
      if (currentSettings) {
        currentSettings.globalEnabled = message.enabled;
        applyHighlights();
      }
      sendResponse({ success: true });
    } else if (message.type === "getStatus") {
      sendResponse({
        type: "status",
        enabled: currentSettings?.globalEnabled ?? false,
        active: isActive,
      });
    }
    return true;
  });
}

function applyHighlights() {
  if (!currentSettings) return;

  const siteActive = isSiteActive(window.location.href, currentSettings.siteRules);
  const shouldHighlight = currentSettings.globalEnabled && siteActive;

  if (shouldHighlight) {
    isActive = true;
    const enabledWords = currentSettings.words.filter((w) => w.enabled);
    highlightAll(enabledWords);
    updateWords(enabledWords);
    startObserving(enabledWords);
  } else {
    isActive = false;
    removeAllHighlights();
    stopObserving();
  }
}

init();
