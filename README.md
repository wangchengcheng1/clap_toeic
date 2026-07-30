# Prompt Tabs

Small page with 3 tabs and input-driven prompt text:

- `English words`
- `English collocations`
- `Japanese`

Switch tabs, type a word, and tap **Copy** to paste into an AI chat.

## Run

```bash
cd ts-app
bun install
bun dev
```

Open the URL shown (usually `http://localhost:5173/`).

Build static files:

```bash
cd ts-app
bun run build
bun run preview
```

The tab labels and prompt text live in [`ts-app/src/phrase.ts`](ts-app/src/phrase.ts) (`PROMPT_TABS`).
