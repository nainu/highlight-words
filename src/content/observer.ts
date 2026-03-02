import { WordEntry } from "../shared/types";
import { highlightAll } from "./highlighter";

let observer: MutationObserver | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let currentWords: WordEntry[] = [];

const DEBOUNCE_MS = 300;

export function startObserving(words: WordEntry[]): void {
  currentWords = words;
  stopObserving();

  observer = new MutationObserver((mutations) => {
    const hasRelevantMutation = mutations.some(
      (m) =>
        m.type === "childList" &&
        Array.from(m.addedNodes).some(
          (n) => n.nodeType === Node.ELEMENT_NODE || n.nodeType === Node.TEXT_NODE
        )
    );

    if (!hasRelevantMutation) return;

    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      highlightAll(currentWords);
    }, DEBOUNCE_MS);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
}

export function stopObserving(): void {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (debounceTimer) {
    clearTimeout(debounceTimer);
    debounceTimer = null;
  }
}

export function updateWords(words: WordEntry[]): void {
  currentWords = words;
}
