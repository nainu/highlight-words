import { loadSettings, saveSettings } from "../shared/storage";

chrome.runtime.onInstalled.addListener(async () => {
  const settings = await loadSettings();
  await saveSettings(settings);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "openOptions") {
    chrome.runtime.openOptionsPage();
    sendResponse({ success: true });
  }
  return true;
});
