# Mo Tech Knowledge Base

Keep the team's recurring questions and policies in one place, search them in Arabic instantly, and export Markdown.

**[Live demo](https://motechacademyeg.github.io/motech-knowledge-base/)** — or download the repo and open `index.html`.

---

## The problem

In every small team the same questions come back: how many leave days? When is pay day? How are travel expenses handled?
The answers are scattered across WhatsApp, email and files, and everyone asks someone else.

This tool collects the answers as short articles, with Arabic search that finds the word however you type it
(with or without hamza), and a Markdown export so you can keep or move the knowledge.

## What it does

- **Smart Arabic search**: ignores diacritics, hamza forms and taa marbuta — typing "اجازة" finds "الإجازة".
- **Ranked results**: title beats tags, tags beat body text.
- **Full editing**: add, edit, delete, with tags per article.
- **Markdown import**: each `##` heading becomes an article.
- **Markdown export**: one file with every article and its tags.
- **Saved on your device** in the browser.

## Usage

1. Open the tool (three sample articles are loaded — edit or delete them).
2. Search on the side, pick an article to edit it.
3. "New" for a new article, "Export Markdown" when you are done.

## Tests

```bash
node --test
```

16 tests on Node's built-in runner: Arabic normalization (hamza, taa marbuta, alef maqsura, diacritics), tokenizing and counting,
single- and multi-word search, ranking (title > tags > body), empty search ordering by recency, tag splitting,
article cleaning, add/update/remove, Markdown generation, reading it back (a full round trip), stats and file-name cleaning.

## Project layout

```
index.html     UI
app.js         Editing, search, export, saving
kb.js          Logic: normalization, search, ranking, Markdown
kb.test.js     Tests
```

## Honest notes

- **Data lives in your browser only** (localStorage). No sync, no automatic backup — export Markdown if it matters.
- **Search is deliberately simple**: normalized text matching, not semantic search. It finds what is written, not the meaning.
- **No permissions or sharing**: this is for a small team on one machine, or for writing content to export.
- Supported Markdown is simple: headings and text lines. Tables, images and nested lists import as plain text.

## License

MIT.

## Contributing

Issues are welcome. Run `node --test` before a pull request.

**All tools in one place:** [Mo Tech tools hub](https://motechacademyeg.github.io/motech-tools/)

---

Part of the [Mo Tech tools program](https://github.com/motechacademyeg) — free, open-source tools for Arabic content.

**العربية:** [README.md](README.md)
