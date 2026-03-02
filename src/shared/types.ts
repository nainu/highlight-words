export type MatchType = "exact" | "regex";

export interface WordEntry {
  id: string;
  word: string;
  matchType: MatchType;
  enabled: boolean;
}

export interface SiteRule {
  id: string;
  pattern: string; // e.g. "*.github.com", "docs.google.com/*"
  mode: "include" | "exclude";
}

export interface HighlightSettings {
  globalEnabled: boolean;
  words: WordEntry[];
  siteRules: SiteRule[];
}

export const DEFAULT_SETTINGS: HighlightSettings = {
  globalEnabled: true,
  words: [],
  siteRules: [],
};

export interface ContentMessage {
  type: "settingsUpdated" | "toggleHighlight" | "getStatus";
  settings?: HighlightSettings;
  enabled?: boolean;
}

export interface ContentResponse {
  type: "status";
  enabled: boolean;
  active: boolean; // whether the current site matches site rules
}
