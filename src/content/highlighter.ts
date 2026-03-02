import { WordEntry } from "../shared/types";
import { getColorForIndex, isDarkBackground, getHighlightStyle } from "../shared/colors";

const HIGHLIGHT_TAG = "hw-highlight";
const HIGHLIGHT_ATTR = "data-hw-word-id";

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEXTAREA",
  "INPUT",
  "SELECT",
  "OPTION",
  "CODE",
  "PRE",
  "SVG",
  HIGHLIGHT_TAG.toUpperCase(),
]);

export function highlightAll(words: WordEntry[]): void {
  removeAllHighlights();
  const enabledWords = words.filter((w) => w.enabled && w.word.trim());
  if (enabledWords.length === 0) return;

  const treeWalker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
        if (parent.closest(HIGHLIGHT_TAG)) return NodeFilter.FILTER_REJECT;
        if (!node.textContent?.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    }
  );

  const textNodes: Text[] = [];
  while (treeWalker.nextNode()) {
    textNodes.push(treeWalker.currentNode as Text);
  }

  for (const textNode of textNodes) {
    processTextNode(textNode, enabledWords);
  }
}

function processTextNode(textNode: Text, words: WordEntry[]): void {
  const text = textNode.textContent;
  if (!text) return;

  const matches = findAllMatches(text, words);
  if (matches.length === 0) return;

  const sorted = mergeAndSortMatches(matches);
  const fragment = document.createDocumentFragment();
  let lastIndex = 0;

  for (const match of sorted) {
    if (match.start < lastIndex) continue;

    if (match.start > lastIndex) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.start)));
    }

    const highlightEl = document.createElement(HIGHLIGHT_TAG);
    highlightEl.setAttribute(HIGHLIGHT_ATTR, match.wordId);
    highlightEl.textContent = text.slice(match.start, match.end);

    const parentEl = textNode.parentElement;
    const dark = parentEl ? isDarkBackground(parentEl) : false;
    const style = getHighlightStyle(getColorForIndex(match.colorIndex), dark);
    highlightEl.style.backgroundColor = style.backgroundColor;
    highlightEl.style.color = style.color;
    highlightEl.style.borderRadius = "2px";
    highlightEl.style.padding = "0 1px";

    fragment.appendChild(highlightEl);
    lastIndex = match.end;
  }

  if (lastIndex < text.length) {
    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
  }

  textNode.parentNode?.replaceChild(fragment, textNode);
}

interface MatchInfo {
  start: number;
  end: number;
  wordId: string;
  colorIndex: number;
}

function findAllMatches(text: string, words: WordEntry[]): MatchInfo[] {
  const matches: MatchInfo[] = [];

  words.forEach((word, index) => {
    let regex: RegExp;
    try {
      if (word.matchType === "regex") {
        regex = new RegExp(word.word, "gi");
      } else {
        regex = new RegExp(escapeRegex(word.word), "gi");
      }
    } catch {
      return; // skip invalid regex
    }

    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      if (match[0].length === 0) {
        regex.lastIndex++;
        continue;
      }
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        wordId: word.id,
        colorIndex: index,
      });
    }
  });

  return matches;
}

function mergeAndSortMatches(matches: MatchInfo[]): MatchInfo[] {
  return matches.sort((a, b) => a.start - b.start || b.end - a.end);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function removeAllHighlights(): void {
  const highlights = document.querySelectorAll(HIGHLIGHT_TAG);
  highlights.forEach((el) => {
    const parent = el.parentNode;
    if (!parent) return;
    const textNode = document.createTextNode(el.textContent || "");
    parent.replaceChild(textNode, el);
    parent.normalize();
  });
}
