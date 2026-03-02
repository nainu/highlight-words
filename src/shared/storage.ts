import { HighlightSettings, DEFAULT_SETTINGS } from "./types";

const STORAGE_KEY = "highlightSettings";

export async function loadSettings(): Promise<HighlightSettings> {
  const result = await chrome.storage.sync.get(STORAGE_KEY);
  if (result[STORAGE_KEY]) {
    return { ...DEFAULT_SETTINGS, ...result[STORAGE_KEY] };
  }
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: HighlightSettings): Promise<void> {
  await chrome.storage.sync.set({ [STORAGE_KEY]: settings });
}

export function onSettingsChanged(
  callback: (settings: HighlightSettings) => void
): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && changes[STORAGE_KEY]) {
      const newSettings = {
        ...DEFAULT_SETTINGS,
        ...changes[STORAGE_KEY].newValue,
      };
      callback(newSettings);
    }
  });
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
