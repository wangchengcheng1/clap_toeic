import { WORDS } from './words';

// 入力プレフィックスに一致する単語を返す（アルファベット順の早期終了を活用）
export function suggest(prefix: string, limit = 8): string[] {
  const cleanPrefix = prefix.toLowerCase().trim();
  if (!cleanPrefix) return [];

  const matches: string[] = [];
  for (const word of WORDS) {
    if (word.toLowerCase().startsWith(cleanPrefix)) {
      matches.push(word);
      if (matches.length === limit) break;
    }
  }
  return matches;
}

export class Autocomplete {
  private ul!: HTMLUListElement;
  private matches: string[] = [];
  private activeIndex: number = -1;

  constructor(
    private input: HTMLInputElement,
    private onSelect: (word: string) => void,
  ) {
    this.initDOM();
    this.initListeners();
  }

  private initDOM(): void {
    this.input.setAttribute('aria-autocomplete', 'list');
    this.input.setAttribute('aria-haspopup', 'listbox');
    this.input.setAttribute('aria-expanded', 'false');

    this.ul = document.createElement('ul');
    this.ul.id = 'suggestions';
    this.ul.setAttribute('role', 'listbox');

    if (this.input.parentNode) {
      this.input.parentNode.appendChild(this.ul);
    }
  }

  private initListeners(): void {
    this.input.addEventListener('input', () => this.handleInput());
    this.input.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.addEventListener('click', (e) => this.handleOutsideClick(e));
  }

  private handleInput(): void {
    this.matches = suggest(this.input.value);
    this.activeIndex = -1;
    this.render();
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.matches.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        this.activeIndex = (this.activeIndex + 1) % this.matches.length;
        this.updateHighlight(true);
        break;

      case 'ArrowUp':
        e.preventDefault();
        this.activeIndex = (this.activeIndex - 1 + this.matches.length) % this.matches.length;
        this.updateHighlight(true);
        break;

      case 'Enter':
        if (this.activeIndex >= 0) {
          e.preventDefault();
          this.select(this.matches[this.activeIndex]);
        }
        break;

      case 'Escape':
        e.preventDefault();
        this.close();
        break;
    }
  }

  private handleOutsideClick(e: MouseEvent): void {
    const target = e.target as Node;
    if (!this.input.contains(target) && !this.ul.contains(target)) {
      this.close();
    }
  }

  private render(): void {
    this.ul.innerHTML = '';

    if (this.matches.length === 0) {
      this.input.setAttribute('aria-expanded', 'false');
      return;
    }

    this.input.setAttribute('aria-expanded', 'true');

    this.matches.forEach((word, index) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.textContent = word;

      li.addEventListener('mouseover', () => {
        this.activeIndex = index;
        this.updateHighlight(false);
      });

      // mousedown で blur より先にフォーカスを保持してから選択
      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
        this.select(word);
      });

      this.ul.appendChild(li);
    });
  }

  private updateHighlight(shouldScroll: boolean): void {
    const items = this.ul.querySelectorAll('li');
    items.forEach((item, index) => {
      if (index === this.activeIndex) {
        item.classList.add('active');
        if (shouldScroll) {
          item.scrollIntoView({ block: 'nearest' });
        }
      } else {
        item.classList.remove('active');
      }
    });
  }

  private select(word: string): void {
    this.onSelect(word);
    this.close();
  }

  private close(): void {
    this.matches = [];
    this.activeIndex = -1;
    this.render();
  }
}
