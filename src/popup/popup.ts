import { loadSettings, saveSettings } from "../shared/storage";
import { isSiteActive } from "../shared/site-matcher";

const toggleEl = document.getElementById("toggleEnabled") as HTMLInputElement;
const statusEl = document.getElementById("siteStatus") as HTMLElement;
const btnOptions = document.getElementById("btnOptions") as HTMLButtonElement;

async function init() {
  const settings = await loadSettings();
  toggleEl.checked = settings.globalEnabled;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab?.url || "";

  if (url && settings.globalEnabled) {
    const active = isSiteActive(url, settings.siteRules);
    if (active) {
      statusEl.textContent = "이 사이트에서 활성화됨";
      statusEl.className = "status active";
    } else {
      statusEl.textContent = "이 사이트에서 비활성화됨";
      statusEl.className = "status inactive";
    }
  } else if (!settings.globalEnabled) {
    statusEl.textContent = "하이라이트 꺼짐";
    statusEl.className = "status inactive";
  } else {
    statusEl.textContent = "";
    statusEl.className = "status";
  }

  toggleEl.addEventListener("change", async () => {
    const newSettings = await loadSettings();
    newSettings.globalEnabled = toggleEl.checked;
    await saveSettings(newSettings);

    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, {
        type: "toggleHighlight",
        enabled: toggleEl.checked,
      }).catch(() => {});
    }

    statusEl.textContent = toggleEl.checked ? "하이라이트 켜짐" : "하이라이트 꺼짐";
    statusEl.className = toggleEl.checked ? "status active" : "status inactive";
  });

  btnOptions.addEventListener("click", () => {
    chrome.runtime.openOptionsPage();
  });
}

init();
