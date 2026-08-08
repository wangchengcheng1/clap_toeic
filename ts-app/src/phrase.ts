export type PromptTab = {
  id: string;
  label: string;
  buildText: (word: string) => string;
};

export const PROMPT_TABS: PromptTab[] = [
  {
    id: 'english-words',
    label: 'English words',
    buildText: (word: string) =>
      `What's the etymology of the word "${word}"? what's the other words having same etymology and always be used by native speakers? Do native speakers always use the word "${word}"?`,
  },
  {
    id: 'english-collocations',
    label: 'English collocations',
    buildText: (word: string) =>
      `Do native speakers always use the collocation "${word}"? Why use this prepostition instead of other preposition?`,
  },
  {
    id: 'japanese',
    label: 'Japanese',
    buildText: (word: string) =>
      `What's the etymology of the word "${word}"? Do native speakers always use the word "${word}"? Explain it in Japanese.`,
  },
  {
    id: 'toeic',
    label: 'TOEIC',
    buildText: (word: string) => {
      const cleaned = word
        .replace(/\s*\(\d+%\)\s*$/gm, '')
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .join('\n');
      return cleaned;
    },
  },
];

export function buildPromptForTab(tabId: string, raw: string): string | null {
  const word = raw.trim();
  if (!word) return null;
  const safe = word.replace(/"/g, "'");
  const tab = PROMPT_TABS.find((item) => item.id === tabId);
  return tab ? tab.buildText(safe) : null;
}
