import { PROMPT_TABS, buildPromptForTab } from './phrase';
import { Autocomplete } from './autocomplete';

function requireEl<T extends Element>(selector: string): T {
  const el = document.querySelector(selector);
  if (!el) {
    throw new Error(`Missing element: ${selector}`);
  }
  return el as T;
}

const form = requireEl<HTMLFormElement>('#prompt-form');
const input = requireEl<HTMLInputElement>('#text');
const textarea = requireEl<HTMLTextAreaElement>('#text-area');
const statusEl = requireEl<HTMLParagraphElement>('#status');
const tabsEl = requireEl<HTMLDivElement>('#tabs');
const output = requireEl<HTMLDivElement>('#output');
const phraseEl = requireEl<HTMLParagraphElement>('#phrase');
const copyBtn = requireEl<HTMLButtonElement>('#copy-btn');
const copyHint = requireEl<HTMLSpanElement>('#copy-hint');
let activeTabId = PROMPT_TABS[0]?.id ?? '';
const tabInputById: Record<string, string> = Object.fromEntries(PROMPT_TABS.map((tab) => [tab.id, '']));

function isMultilineTab(id: string): boolean {
  return id === 'toeic';
}

function activeInputEl(): HTMLInputElement | HTMLTextAreaElement {
  return isMultilineTab(activeTabId) ? textarea : input;
}

let copyHintTimer: ReturnType<typeof setTimeout> | null = null;

function setCopyHint(text: string): void {
  if (copyHintTimer !== null) {
    clearTimeout(copyHintTimer);
    copyHintTimer = null;
  }
  copyHint.textContent = text;
  if (text) {
    copyHintTimer = setTimeout(() => {
      copyHint.textContent = '';
      copyHintTimer = null;
    }, 2000);
  }
}

function currentPrompt(): string | null {
  return buildPromptForTab(activeTabId, tabInputById[activeTabId] ?? '');
}

function syncPrompt(): void {
  const p = currentPrompt();
  if (p) {
    phraseEl.textContent = p;
    output.classList.add('visible');
    copyBtn.disabled = false;
    statusEl.textContent = '';
    statusEl.classList.remove('visible');
  } else {
    output.classList.remove('visible');
    phraseEl.textContent = '';
    copyBtn.disabled = true;
    setCopyHint('');
    statusEl.textContent = '';
    statusEl.classList.remove('visible');
  }
}

function setActiveTab(id: string): void {
  if (activeTabId) {
    tabInputById[activeTabId] = activeInputEl().value;
  }
  activeTabId = id;
  if (isMultilineTab(id)) {
    input.style.display = 'none';
    textarea.style.display = 'block';
    textarea.value = tabInputById[id] ?? '';
  } else {
    input.style.display = '';
    textarea.style.display = 'none';
    input.value = tabInputById[id] ?? '';
  }
  for (const btn of tabsEl.querySelectorAll<HTMLButtonElement>('button[data-tab-id]')) {
    const selected = btn.dataset.tabId === id;
    btn.classList.toggle('active', selected);
    btn.setAttribute('aria-selected', selected ? 'true' : 'false');
  }
  syncPrompt();
}

function renderTabs(): void {
  tabsEl.innerHTML = '';
  for (const tab of PROMPT_TABS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.tabId = tab.id;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', tab.id === activeTabId ? 'true' : 'false');
    btn.className = tab.id === activeTabId ? 'active' : '';
    btn.textContent = tab.label;
    btn.addEventListener('click', () => {
      setActiveTab(tab.id);
    });
    tabsEl.appendChild(btn);
  }
}

function onTry(): void {
  const p = currentPrompt();
  if (!p) {
    statusEl.textContent = 'Please type a word, then press Go or Enter.';
    statusEl.classList.add('visible');
    return;
  }
  phraseEl.textContent = p;
  output.classList.add('visible');
  copyBtn.disabled = false;
  const shown = activeInputEl().value.trim();
  const shownLabel = isMultilineTab(activeTabId) ? 'your question' : `”${shown}”`;
  statusEl.textContent = `Prompt below is for ${shownLabel}. Tap Copy to use it in your AI chat.`;
  statusEl.classList.add('visible');
}

async function copyPhrase(): Promise<void> {
  const text = phraseEl.textContent ?? '';
  if (!text.trim()) return;
  try {
    await navigator.clipboard.writeText(text);
    setCopyHint('Copied');
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopyHint('Copied');
    } catch {
      setCopyHint('Copy failed');
    }
  }
}

copyBtn.addEventListener('click', () => {
  void copyPhrase();
});

input.addEventListener('input', () => {
  tabInputById[activeTabId] = input.value;
  syncPrompt();
});

textarea.addEventListener('input', () => {
  tabInputById[activeTabId] = textarea.value;
  syncPrompt();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  onTry();
});

new Autocomplete(input, (word) => {
  input.value = word;
  tabInputById[activeTabId] = word;
  syncPrompt();
});

renderTabs();
syncPrompt();
