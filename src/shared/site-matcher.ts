import { SiteRule } from "./types";

/**
 * Determines whether the current URL is active for highlighting
 * based on the site rules.
 *
 * Logic:
 * - If there are no rules, all sites are active.
 * - If there are only "include" rules, only matching sites are active.
 * - If there are only "exclude" rules, all sites except matching ones are active.
 * - If both exist, a site must match an include rule AND not match any exclude rule.
 */
export function isSiteActive(url: string, rules: SiteRule[]): boolean {
  if (rules.length === 0) return true;

  const includeRules = rules.filter((r) => r.mode === "include");
  const excludeRules = rules.filter((r) => r.mode === "exclude");

  const matchesExclude = excludeRules.some((r) => matchPattern(url, r.pattern));
  if (matchesExclude) return false;

  if (includeRules.length === 0) return true;
  return includeRules.some((r) => matchPattern(url, r.pattern));
}

/**
 * Match a URL against a wildcard pattern.
 * Supports `*` as wildcard for any characters.
 * e.g. "*.github.com" matches "sub.github.com"
 *      "docs.google.com/*" matches "docs.google.com/document/..."
 */
function matchPattern(url: string, pattern: string): boolean {
  try {
    const hostname = new URL(url).hostname;
    const fullUrl = url;

    // Try matching against hostname first, then full URL
    const regex = patternToRegex(pattern);
    return regex.test(hostname) || regex.test(fullUrl);
  } catch {
    return false;
  }
}

function patternToRegex(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`, "i");
}
