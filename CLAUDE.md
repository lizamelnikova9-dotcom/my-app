# Reading Assistant

A reading assistant for a family member learning English by reading paper books. Translating word by word gives broken sentences, so the app shows, for each sentence, the in-context meaning of every word or phrase, and the meaning of the whole sentence. English → Russian first; more languages later.

## Platform & Stack

- Web app (works on laptop and phone), built with plain TypeScript + Vite rather than a framework — the app is simple enough not to need one.
- Vitest for tests.
- Key dependencies: `dictionary-en` / `dictionary-en-gb` + `nspell` for spell-checking; the free MyMemory service for whole-sentence translation; Tatoeba.org for real example sentences.
- Hosted on Netlify (currently at https://readingassistant-eng-rus.netlify.app/).
- `PLAN.md` is the project's running plan and history — what's built, what's next, decisions made and why, and problems hit along the way. Keep it current.

## Running and Testing

```sh
npm install      # first time only
npm run dev       # start the dev server (prints a localhost URL)
npm test          # run the Vitest suite
npm run build     # type-check and build to dist/
npm run format    # format with Prettier
```

Build and run the app after each significant change, and run the tests before committing. To deploy, run `npm run build`, then drag the new `dist` folder onto Netlify's Deploys page — the link stays the same.

## Conventions & Preferences

- **Collaboration style:** Explained + Guided, and detailed. Explain what and why at every step; let me make implementation decisions and write parts myself with coaching.
- **Standing corrections:**
  - Take time to think and analyze all the details every time, and explain the reasoning.
  - I'll say what done looks like before asking for a change — if a request arrives without it, ask for it before building.
  - I'll say what I like and don't like before asking for a change.
- **How I want to be taught** — go by how I type:
  - "solve this" or "show me the answer": show the answer.
  - "explain", "baby me": go in tiny steps and walk me through it.
  - A quiz when I ask for one: make the quiz, with an answer key.
