# Reading Assistant

A reading assistant for someone learning English by reading paper books. Paste a paragraph from the book and it's split into sentences; tap any word, expression, or whole sentence to see its Russian meaning, hidden until you tap it so you can try to work it out first. Before translating, it also flags likely typos, missing punctuation, and common grammar mistakes.

## Try it

https://readingassistant-eng-rus.netlify.app/

## Run it from the code

Requires [Node.js](https://nodejs.org/).

```sh
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

## Test and build

```sh
npm test         # run the test suite
npm run build    # type-check and build to dist/
```

## Built with

Plain TypeScript and Vite, no framework, tested with Vitest. Spell-checking uses `nspell` with the English and British English word lists; whole-sentence translation comes from the free MyMemory service; example sentences come from Tatoeba.org. Hosted on Netlify.

## How this was built

I built this by directing Claude Code rather than writing the code myself. [ai-logs/](ai-logs) holds the session transcripts — the full record of how.
