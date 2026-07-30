# literature-prompt

A browser tool that generates AI prompts for looking up word etymology, collocations, and Japanese vocabulary. Type a word, pick a tab, and copy the ready-made prompt into your AI chat.

## Tabs

| Tab | What it generates |
|-----|------------------|
| English words | Etymology, related native-speaker words, and natural usage check |
| English collocations | Whether a collocation sounds natural and why that preposition is used |
| Japanese | Etymology and natural usage, explained in Japanese |

## Development

**Prerequisites:** [Bun](https://bun.sh)

```bash
bun install      # install dependencies
bun dev          # start dev server (Vite)
bun run build    # production build → dist/
bun run preview  # preview the production build
```

## Tech stack

- [Vite](https://vite.dev) — bundler / dev server
- [TypeScript](https://www.typescriptlang.org)
- No runtime dependencies
