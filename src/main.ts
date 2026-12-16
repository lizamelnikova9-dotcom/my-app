// Entry point: wires the paste form to the reader.

import "./style.css";
import { createTatoebaExampleFinder } from "./examples";
import { quietlyFixed, renderReader } from "./reader";
import type { SpellChecker } from "./spelling";
import { createMyMemoryTranslator } from "./translator";

const translate = createMyMemoryTranslator();
const findExamples = createTatoebaExampleFinder();

// The spelling word list is big, so it loads in the background while the reader pastes text.
// If it can't load, every word counts as correct and the app works as before.
const everythingCorrect: SpellChecker = { isCorrect: () => true, suggest: () => [] };
const spellingReady: Promise<SpellChecker> = import("./spelling")
  .then((spelling) => spelling.createSpellChecker())
  .catch(() => everythingCorrect);

const form = document.querySelector<HTMLFormElement>("#paste-form")!;
const input = document.querySelector<HTMLTextAreaElement>("#paragraph-input")!;
const inputError = document.querySelector<HTMLElement>("#input-error")!;
const reader = document.querySelector<HTMLElement>("#reader")!;

form.addEventListener("submit", async (event) => {
  // Without this, the browser would reload the page when the form is submitted.
  event.preventDefault();
  const paragraph = input.value.trim();
  inputError.hidden = paragraph !== "";
  if (paragraph === "") {
    reader.replaceChildren();
    return;
  }
  reader.textContent = "Checking spelling…";
  const spelling = await spellingReady;
  // Extra spaces and a missing end period are fixed in the text box too (Liza).
  input.value = quietlyFixed(paragraph, spelling);
  renderReader(reader, input.value, { translate, findExamples, spelling });
});

// When the reader taps a suggested fix, the pasted text is corrected too, so it stays fixed. The
// quiet fixes run again after it, so the text box matches the sentences (Liza: "However I left"
// got its comma only below, once the dot made it a sentence of its own).
reader.addEventListener("word-fixed", async (event) => {
  const { word, fixed } = (event as CustomEvent<{ word: string; fixed: string }>).detail;
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // A removed word ("must to go" → "must go") takes one space with it.
  const space = fixed === "" ? "\\s?" : "";
  input.value = input.value.replace(
    new RegExp(`(?<![\\p{L}'’])${escaped}(?![\\p{L}'’])${space}`, "u"),
    fixed,
  );
  input.value = quietlyFixed(input.value, await spellingReady);
});
