// Shows the pasted text as sentences of clickable words, with each meaning hidden until clicked.

import { pickExample, russianKeyStems, type Example, type ExampleFinder } from "./examples";
import {
  chooseMeaning,
  findExpressions,
  mainMeaning,
  type Expression,
  type ExpressionMatch,
  type Meaning,
} from "./expressions";
import { meaningFromClues } from "./meaningClues";
import {
  endsWithAbbreviation,
  joinSentences,
  lineMarkLength,
  splitAtLineMarks,
  splitIntoSentences,
  splitIntoTokens,
  type Token,
} from "./text";
import { isQuestion } from "./endMarks";
import { TranslationError, type Translator } from "./translator";
import type { SpellChecker } from "./spelling";
import { grammarAt, isGrammarNotSpelling, type GrammarFix } from "./grammar";
import { mixupAt } from "./mixups";
import { missingPeriodsIn, withSmallLetterAfterJoiningWord, type PeriodFix } from "./periods";
import { withCommas } from "./commas";
import { withTidyPunctuation } from "./punctuation";
import { missingSpaceAt, withExtraSpacesRemoved } from "./spaces";
import {
  isSlipOnKnownWord,
  orderBySentence,
  suggestForMisspelling,
  suggestForStrayLetter,
} from "./suggestions";
import { DICTIONARY, meaningOfWord, sureMeaningsIn, translationSays } from "./words";
import { writtenExample } from "./writtenExamples";

// The outside services the page uses. Tests pass fake ones that work without the internet.
export interface ReaderServices {
  translate: Translator;
  findExamples: ExampleFinder;
  spelling: SpellChecker;
}

// Connects a button to the places its meaning appears (one for a word, two for an expression).
// The first click loads the meanings, one per place; later clicks just show or hide them.
function makeRevealable(
  button: HTMLButtonElement,
  meaningBoxes: HTMLElement[],
  loadMeanings: () => Promise<(string | Node)[]>,
): void {
  let hasMeaning = false;
  const setShown = (shown: boolean) => {
    meaningBoxes.forEach((box) => (box.hidden = !shown));
    button.setAttribute("aria-expanded", String(shown));
  };
  setShown(false);

  button.addEventListener("click", async () => {
    if (hasMeaning) {
      // hidden can also be "until-found", which still counts as hidden.
      const isHidden = meaningBoxes[0].hidden !== false;
      setShown(isHidden);
      return;
    }
    setShown(true);
    meaningBoxes.forEach((box) => {
      box.textContent = "…";
      box.classList.remove("failed");
    });
    try {
      const meanings = await loadMeanings();
      meaningBoxes.forEach((box, position) => box.replaceChildren(meanings[position]));
      hasMeaning = true;
    } catch (error) {
      // One error message is enough, so it goes in the first place only.
      const [first, ...rest] = meaningBoxes;
      first.textContent =
        error instanceof TranslationError ? error.message : "Couldn't translate. Tap to try again.";
      first.classList.add("failed");
      rest.forEach((box) => (box.hidden = true));
    }
  });
}

function paragraph(className: string, ...content: (string | Node)[]): HTMLParagraphElement {
  const element = document.createElement("p");
  element.className = className;
  element.append(...content);
  return element;
}

function bold(text: string): HTMLElement {
  const element = document.createElement("strong");
  element.textContent = text;
  return element;
}

function makeButton(className: string, text: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  return button;
}

function renderWord(
  word: string,
  wordsBefore: string[],
  wordsAfter: string[],
  sentence: string,
  translate: Translator,
): HTMLElement {
  const wrapper = document.createElement("span");
  wrapper.className = "word";

  const button = makeButton("word-button", word);

  const meaningBox = document.createElement("span");
  meaningBox.className = "word-meaning";

  makeRevealable(button, [meaningBox], async () => {
    const found = await meaningOfWord(word, wordsBefore, sentence, translate, wordsAfter);
    // Only the sentence's first word starts with a capital, like the sentence itself (Liza).
    const isFirst = wordsBefore.length === 0 && !found.isNote;
    const meaning = isFirst
      ? { ...found, text: found.text.charAt(0).toUpperCase() + found.text.slice(1) }
      : found;
    if (meaning.label !== undefined) {
      // "ты" with a grey "устар." tag, so it's clear the word is old or slang (Liza).
      const label = document.createElement("span");
      label.className = "meaning-note meaning-label";
      label.textContent = meaning.label;
      const withLabel = document.createElement("span");
      withLabel.append(meaning.text, " ", label);
      return [withLabel];
    }
    if (!meaning.isNote) {
      return [meaning.text];
    }
    // A note like "артикль" sits in a grey bubble, so it doesn't look like a translation.
    const note = document.createElement("span");
    note.className = "meaning-note";
    note.textContent = meaning.text;
    return [note];
  });
  wrapper.append(button, meaningBox);
  return wrapper;
}

// The sentence with the chosen words in bold blue.
function withHighlights(
  sentence: string,
  shouldHighlight: (token: Token, position: number) => boolean,
): Node[] {
  return splitIntoTokens(sentence).map((token, position) => {
    if (!shouldHighlight(token, position)) {
      return document.createTextNode(token.text);
    }
    const highlight = document.createElement("strong");
    highlight.className = "example-highlight";
    highlight.textContent = token.text;
    return highlight;
  });
}

// An example in English and Russian, with the expression highlighted in both, and where it's from.
function renderExample(
  example: Example,
  expression: Expression,
  fittingMeaning: number | null,
  credit: string,
): DocumentFragment {
  const englishMatch = findExpressions(splitIntoTokens(example.english)).find(
    (match) => match.expression === expression,
  );
  const inEnglishExpression = (_token: Token, position: number) =>
    englishMatch !== undefined &&
    position >= englishMatch.firstToken &&
    position <= englishMatch.lastToken;

  const stems = russianKeyStems(expression.meanings, fittingMeaning);
  const isRussianKeyWord = (token: Token) =>
    token.isWord && stems.some((stem) => token.text.toLowerCase().startsWith(stem));

  const content = document.createDocumentFragment();
  // A heading like the other cards' (💡 Grammar, ✨ Spelling), so an example can't be mistaken
  // for a problem (Liza: every kind of box should look distinct).
  const label = document.createElement("span");
  label.className = "example-label-word";
  label.textContent = "Example";
  content.append(
    paragraph("example-label", "👀 ", label),
    paragraph("example-english", ...withHighlights(example.english, inEnglishExpression)),
    paragraph("example-russian", ...withHighlights(example.russian, isRussianKeyWord)),
    paragraph("example-credit", credit),
  );
  return content;
}

// A question button that reveals an example sentence together with its translation.
// It stays hidden until the reader decides to see it. A real sentence from Tatoeba comes first;
// when Tatoeba has none with the meaning that fits (or can't be reached), our own sentence is used.
function renderExampleOffer(
  expression: Expression,
  textInBook: string,
  fittingMeaning: number | null,
  sentence: string,
  findExamples: ExampleFinder,
): HTMLElement {
  const area = document.createElement("div");
  area.className = "example-area";
  const button = makeButton("question-button", `See “${textInBook}” used in another sentence?`);
  const exampleBox = document.createElement("div");
  exampleBox.className = "example";

  makeRevealable(button, [exampleBox], async () => {
    let tatoebaProblem: unknown = null;
    try {
      const examples = await findExamples(textInBook);
      const example = pickExample(examples, expression.meanings, fittingMeaning, sentence);
      if (example !== null) {
        return [renderExample(example, expression, fittingMeaning, "Example from Tatoeba.org")];
      }
    } catch (error) {
      tatoebaProblem = error;
    }

    // When the meaning is unknown, the first meaning's example is as good a guess as any.
    const written = writtenExample(expression, fittingMeaning ?? 0);
    if (written !== undefined && written.english.toLowerCase() !== sentence.toLowerCase()) {
      return [renderExample(written, expression, fittingMeaning, "Example written for this app")];
    }
    if (tatoebaProblem !== null) {
      throw tatoebaProblem;
    }
    return ["No example sentence found for this expression yet."];
  });

  area.append(button, exampleBox);
  return area;
}

// The meanings in the box. When the app knows which meaning fits, only that one is shown, in bold
// (Liza: "only the one that fits, why cause confusion"). When it can't tell, all of them are shown
// on one numbered line, "1. бросить   2. сдаться", so the reader can choose.
function renderMeaningLine(meanings: Meaning[], fittingMeaning: number | null): HTMLElement {
  if (fittingMeaning !== null) {
    const fitting = document.createElement("span");
    fitting.className = "expression-fitting";
    fitting.append(bold(mainMeaning(meanings[fittingMeaning].russian)));
    return paragraph("expression-meanings", fitting);
  }
  const items = meanings.map((option, position) => {
    const item = document.createElement("span");
    item.className = "expression-option";
    item.append(`${position + 1}. ${mainMeaning(option.russian)}`);
    return item;
  });
  return paragraph("expression-meanings", ...items);
}

// A small grey tip under the meanings saying why the words aren't translated one by one
// (Liza's layout: meanings first, so the box isn't a tall stack of lines). It starts with 📝,
// since 💡 belongs to grammar tips and ✨ to spelling (Liza).
function renderExpressionTip(textInBook: string): HTMLElement {
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "📝 ";
  return paragraph(
    "expression-tip",
    icon,
    bold(`“${textInBook}”`),
    " is an expression, so its words aren't translated one by one. · " +
      "Это выражение, слова не переводятся по отдельности.",
  );
}

// Two things: a short meaning to show under the expression, and the full explanation for the box
// below the sentence (the numbered meanings, the tip, then the offer of an example). When the app
// can't tell which meaning fits, it lists them all without guessing.
async function explainExpression(
  match: ExpressionMatch,
  tokens: Token[],
  textInBook: string,
  sentence: string,
  services: ReaderServices,
): Promise<[string, Node]> {
  const { expression } = match;
  const explanation = document.createDocumentFragment();
  const { meanings } = expression;
  let fittingMeaning: number | null = 0;
  if (meanings.length > 1) {
    // Words like "room" or "milk" next to the expression are the surest sign. Only without them
    // does the app ask the translator, whose translation can pick the wrong word.
    fittingMeaning = meaningFromClues(match, tokens);
    if (fittingMeaning === null) {
      try {
        fittingMeaning = chooseMeaning(meanings, await services.translate(sentence));
      } catch {
        fittingMeaning = null;
      }
    }
  }

  explanation.append(renderMeaningLine(meanings, fittingMeaning));
  let shortMeaning: string;
  if (fittingMeaning === null) {
    explanation.append(
      paragraph(
        "expression-unsure",
        "Not sure which meaning fits here. Tap “Translate sentence” to check.",
      ),
    );
    shortMeaning = `${meanings.length} meanings ↓`;
  } else {
    // Under the expression there's only room for the main word: "закончиться", not "(о запасах)".
    shortMeaning = mainMeaning(meanings[fittingMeaning].russian).replace(/\s*\(.*?\)/g, "");
  }

  explanation.append(
    renderExpressionTip(textInBook),
    renderExampleOffer(expression, textInBook, fittingMeaning, sentence, services.findExamples),
  );
  return [shortMeaning, explanation];
}

function renderExpression(
  match: ExpressionMatch,
  tokens: Token[],
  sentence: string,
  services: ReaderServices,
  meaningArea: HTMLElement,
): HTMLElement {
  const textInBook = tokens
    .slice(match.firstToken, match.lastToken + 1)
    .map((token) => token.text)
    .join("");

  // Like a single word: the expression on top, its short meaning underneath.
  const wrapper = document.createElement("span");
  wrapper.className = "word";

  const button = makeButton("expression-button", textInBook);

  const shortMeaning = document.createElement("span");
  shortMeaning.className = "word-meaning";

  const explanationBox = document.createElement("div");
  explanationBox.className = "expression-meaning";
  meaningArea.append(explanationBox);

  makeRevealable(button, [shortMeaning, explanationBox], () =>
    explainExpression(match, tokens, textInBook, sentence, services),
  );
  wrapper.append(button, shortMeaning);
  return wrapper;
}

// Positions of the words that look misspelled. Capitalized words after the first are skipped,
// because they're usually names (Tom, Hogwarts), and so are words with digits.
function misspelledPositions(tokens: Token[], spelling: SpellChecker): number[] {
  const firstWord = tokens.findIndex((token) => token.isWord);
  return tokens.flatMap((token, position) => {
    const word = token.text;
    // A short form ("U.S."), an initial ("Mrs. F.", "J. K. Rowling") or a letter's plural ("dot
    // the i's") is no typo.
    const isInitial = /^\p{Lu}$/u.test(word) && tokens[position + 1]?.text.startsWith(".");
    const slipFixes = token.isWord ? apostropheSlipFixes(tokens, position) : undefined;
    const isLettersPlural = /^\p{L}['’]s$/u.test(word) && slipFixes === undefined;
    if (token.isWord && (isPartOfShortForm(tokens, position) || isInitial || isLettersPlural)) {
      return [];
    }
    if (token.isWord && (isStrayLetter(word) || slipFixes !== undefined)) {
      return [position];
    }
    // "runned" or "childs" isn't a spelling mistake but a grammar one, shown as a grammar tip.
    if (token.isWord && isGrammarNotSpelling(word)) {
      return [];
    }
    // A capitalized word is a name ("Tom", "Hermione"), and names get translated like any word
    // (Liza: in a book it's clear it's a name). Only at the start of a sentence could it also be
    // a typo, and then only if it's one slip from a common word: "Teh" → "The".
    const isCapitalized = /^\p{Lu}/u.test(word);
    const isName =
      isCapitalized &&
      (position !== firstWord || !isSlipOnKnownWord(word.toLowerCase(), spelling.isCorrect));
    // Only words written exactly as in our dictionary skip the spell check: the dictionary's
    // rules for word forms would also accept made-up forms like "runned" or "roomes".
    const inDictionary = DICTIONARY.has(word.toLowerCase().replace(/’/g, "'"));
    if (!token.isWord || isName || /\d/.test(word) || inDictionary) {
      return [];
    }
    // The capital at the start of a sentence is only sentence case, so the word is checked in
    // lowercase: "Se" is a chemical symbol, but "se" is a typo for "she".
    // But a name the list knows ("Alice", "Ann") is fine there too; "Se" is too short to count.
    const asWritten = position === firstWord ? word.toLowerCase() : word;
    const isKnownName =
      position === firstWord && isCapitalized && word.length >= 3 && spelling.isCorrect(word);
    const correct = isKnownName || asWritten.split("-").every((part) => spelling.isCorrect(part));
    return correct ? [] : [position];
  });
}

// In books the only one-letter words are "a" and "I" (also typed "i"). The spell-check list accepts every letter
// (as in "the letter u"), so any other single letter is treated as a likely typo: "picked u".
// "U.S.", "i.e.", "e.g.": single letters joined by dots are a short form, not typos (2026-11-25).
function isPartOfShortForm(tokens: Token[], position: number): boolean {
  const isLetter = (at: number) => tokens[at]?.isWord === true && /^\p{L}$/u.test(tokens[at].text);
  const isDot = (at: number) => tokens[at]?.text.startsWith(".") === true;
  return (
    isLetter(position) &&
    ((isDot(position + 1) && isLetter(position + 2)) ||
      (isDot(position - 1) && isLetter(position - 2)))
  );
}

// Words typed without the apostrophe (or the t of "It's") that the spell-check list accepts or
// reads as a name, with their fixes (Liza, 2026-11-28: "I's a pretty much downhill").
// "I's" after a word like "the" is a letter's plural ("dot the I's"), and "I's powerful glad" in
// old dialect is "I'm". "cant" and "wont" are old words too ("that wicked cant", "her wont"), so
// they're slips only right after a person: "I cant go".
const MISSING_APOSTROPHE: Record<string, string> = {
  whats: "what's",
  youre: "you're",
  hes: "he's",
  shes: "she's",
  wheres: "where's",
  hows: "how's",
  heres: "here's",
};
const PERSONS = ["i", "you", "he", "she", "it", "we", "they"];

function apostropheSlipFixes(tokens: Token[], position: number): string[] | undefined {
  const word = tokens[position].text;
  const lower = word.toLowerCase();
  const wordBefore =
    tokens
      .slice(0, position)
      .reverse()
      .find((token) => token.isWord)
      ?.text.toLowerCase() ?? "";
  const apostrophe = word.includes("’") ? "’" : "'";
  const withCapital = (fix: string) => withSameCapital(word, fix).replace("'", apostrophe);
  if (/^I['’]s$/.test(word)) {
    const isPlural = ["the", "your", "my", "his", "her", "their", "our", "all", "two", "those"];
    return isPlural.includes(wordBefore) ? undefined : [`It${apostrophe}s`, `I${apostrophe}m`];
  }
  if (MISSING_APOSTROPHE[lower] !== undefined) {
    return [withCapital(MISSING_APOSTROPHE[lower])];
  }
  if ((lower === "cant" || lower === "wont") && PERSONS.includes(wordBefore)) {
    return [withCapital(lower === "cant" ? "can't" : "won't")];
  }
  return undefined;
}

function isStrayLetter(word: string): boolean {
  // "i" typed in lowercase is still the word "I".
  return /^\p{L}$/u.test(word) && !/^[aAiI]$/.test(word);
}

// Fixes to offer for a misspelled word. The spell-check list has none for a stray letter, so
// those get words that fit the sentence instead (see suggestions.ts).
function suggestionsFor(tokens: Token[], position: number, spelling: SpellChecker): string[] {
  const word = tokens[position].text;
  const slipFixes = apostropheSlipFixes(tokens, position);
  if (slipFixes !== undefined) {
    return slipFixes;
  }
  // A rare word that's only ever a slip has its fixes listed: "mil" → milk, mile. The sentence
  // decides which comes first: "ran out of mil" → milk, "drove one mil" → mile.
  const meant = spelling.slipFixes?.(word);
  if (meant !== undefined) {
    return orderBySentence(tokens, position, meant);
  }
  return isStrayLetter(word)
    ? suggestForStrayLetter(tokens, position)
    : suggestForMisspelling(tokens, position, spelling.suggest(word), spelling.isCorrect);
}

// "rom" → "room", but "Rom" → "Room", so a fix keeps the capital letter of the word it replaces.
// "I" is always written with a capital, so "to I" → "to me", not "to Me".
function withSameCapital(original: string, suggestion: string): string {
  return /^\p{Lu}/u.test(original) && original !== "I"
    ? suggestion[0].toUpperCase() + suggestion.slice(1)
    : suggestion;
}

// A button that replaces the word at `position` with a fix and shows the fixed sentence. It also
// tells the page (event "word-fixed"), so it can correct the pasted text.
// A fix can replace several words ("more better" → "better", through = the last one) or remove
// a word ("must to go" → "must go", suggestion ""), and then the button shows the words around it
// without it (Liza: "must go" instead of "remove").
function makeFixButton(
  className: string,
  card: HTMLElement,
  tokens: Token[],
  position: number,
  suggestion: string,
  services: ReaderServices,
  through = position,
): HTMLButtonElement {
  const word = tokens
    .slice(position, through + 1)
    .map((token) => token.text)
    .join("");
  const fixed = suggestion === "" ? "" : withSameCapital(word, suggestion);
  const button = makeButton(
    className,
    fixed === "" ? wordsAround(tokens, position, through, "") : fixed,
  );
  button.addEventListener("click", () => {
    const before = tokens.slice(0, position).map((token) => token.text);
    let after = tokens.slice(through + 1).map((token) => token.text);
    if (fixed === "") {
      // Take the space after the removed word with it, and keep a capital at the start.
      after = /^\s+$/.test(after[0] ?? "") ? after.slice(1) : after;
      const isFirstWord = !tokens.slice(0, position).some((token) => token.isWord);
      const nextWord = after.findIndex((text) => /\p{L}/u.test(text));
      if (isFirstWord && nextWord !== -1) {
        after[nextWord] = after[nextWord][0].toUpperCase() + after[nextWord].slice(1);
      }
    }
    const fixedSentence = [...before, fixed, ...after].join("");
    card.dispatchEvent(new CustomEvent("word-fixed", { bubbles: true, detail: { word, fixed } }));
    replaceCard(card, fixedSentence, services);
  });
  return button;
}

// Shows a fixed sentence in place of its card. An added period can make two sentences of one:
// "farm She" → "farm. She". Words whose meaning was open stay open (Liza: fixing a period
// shouldn't hide them all again); a word the fix changed starts closed, since its meaning did too.
function replaceCard(
  card: HTMLElement,
  fixedText: string,
  services: ReaderServices,
): HTMLElement[] {
  const tappable = (element: Element) => [
    ...element.querySelectorAll<HTMLButtonElement>(".word-button, .expression-button"),
  ];
  // Each word by its text and how many times it came before: the second "the" is "the#1".
  const keysOf = (buttons: HTMLButtonElement[]) => {
    const seen = new Map<string, number>();
    return buttons.map((button) => {
      const text = button.textContent!.toLowerCase();
      seen.set(text, (seen.get(text) ?? -1) + 1);
      return `${text}#${seen.get(text)}`;
    });
  };
  const oldButtons = tappable(card);
  const open = new Set(
    keysOf(oldButtons).filter(
      (_, index) => oldButtons[index].getAttribute("aria-expanded") === "true",
    ),
  );
  const cards = splitIntoSentences(fixedText).map((sentence) => renderSentence(sentence, services));
  card.replaceWith(...cards);
  const newButtons = cards.flatMap(tappable);
  keysOf(newButtons).forEach((key, index) => {
    if (open.has(key)) {
      newButtons[index].click();
    }
  });
  return cards;
}

// A removed word with the words on each side, so a removal reads like any other fix:
// "must to go" → "must go" (removed = "to" or "").
function wordsAround(tokens: Token[], from: number, to: number, removed: string): string {
  const before = tokens
    .slice(0, from)
    .filter((token) => token.isWord)
    .at(-1)?.text;
  const after = tokens.slice(to + 1).find((token) => token.isWord)?.text;
  return [before, removed, after].filter((text) => text !== undefined && text !== "").join(" ");
}

// In the example of an explanation, the words that make the sentence right are highlighted
// (Liza): "They was" → "(e.g. they **were**)", "listen music" → "(e.g. listen **to** music)".
// Words that were already in the sentence stay plain, and explanations that mark their own
// highlight ("goe**s**") are left as they are.
function highlightCorrection(rule: string, right: string, wrongText: string): string {
  const start = rule.lastIndexOf("(e.g. ");
  if (rule.includes("**") || rule.includes("~~") || start === -1 || right === "") return rule;
  const wrongWords = new Set(wrongText.toLowerCase().split(/\s+/));
  const rightWords = right.toLowerCase().split(/\s+/);
  const added = rightWords.filter((word) => !wrongWords.has(word));
  // "Where you are going?" → "are you": the same words in a new order, so all of them count.
  const highlighted = added.length > 0 ? added : rightWords;
  const isHighlighted = (word: string) => highlighted.includes(word);
  const example = rule
    .slice(start)
    .replace(/[A-Za-z']+/g, (word) => (isHighlighted(word.toLowerCase()) ? `**${word}**` : word));
  return rule.slice(0, start) + example;
}

// One word check row, laid out like the spelling and grammar rows so all three look the same
// (Liza): "🔀 Word check · check it in the book   sad → [said]".
function renderMixupTip(
  card: HTMLElement,
  tokens: Token[],
  position: number,
  right: string,
  services: ReaderServices,
): HTMLElement {
  const label = document.createElement("span");
  label.className = "mixup-label";
  label.textContent = "Word check";
  const wrong = document.createElement("span");
  wrong.className = "mixup-wrong";
  wrong.textContent = tokens[position].text;
  return paragraph(
    "mixup-hint",
    "🔀 ",
    label,
    " · check it in the book",
    wrong,
    " →",
    makeFixButton("hint-button", card, tokens, position, right, services),
  );
}

// A missing period is a small thing, so it gets a small mark, not a box (Liza): a blue dot with
// a darker centre between the two words, on the line where the period goes. Tapping it opens the
// choices right next to it, in the sentence (Liza picked this from five previews, 2026-11-16),
// since the book may have another mark there, or none: "tired ⏺ (.)(;)(nothing missing) she".
function periodDot(
  card: HTMLElement,
  tokens: Token[],
  fix: PeriodFix,
  services: ReaderServices,
): HTMLButtonElement {
  const dot = makeButton("period-dot", "");
  // After a question it adds "?" instead: "Do you believe in ghosts? He left."
  // Any other mark shows itself, so it doesn't look like a period (Liza): "?", "!" or "…".
  const shown = markOf(tokens, fix);
  const names: Record<string, string> = { "?": "question mark", "!": "exclamation mark", "…": "…" };
  dot.classList.toggle("shown-mark", shown !== ".");
  dot.dataset.mark = shown;
  dot.dataset.label = `Missing ${names[shown] ?? "period"}?`;
  dot.setAttribute(
    "aria-label",
    `A ${names[shown] ?? "period"} may be missing here. Tap for choices.`,
  );
  dot.setAttribute("aria-expanded", "false");
  dot.addEventListener("click", () => {
    const wasOpen = dot.getAttribute("aria-expanded") === "true";
    // One dot open at a time: tapping another dot swaps it, the same dot closes it.
    card.querySelector(".period-choices")?.remove();
    for (const other of card.querySelectorAll(".period-dot")) {
      other.setAttribute("aria-expanded", "false");
    }
    if (!wasOpen) {
      dot.after(periodChoices(card, tokens, fix, services));
      dot.setAttribute("aria-expanded", "true");
    }
  });
  return dot;
}

// The mark a dot adds: ".", or "?", "!" or "…".
function markOf(tokens: Token[], fix: PeriodFix): string {
  const mark = fix.right.slice(tokens[fix.from].text.length).trim().split(" ")[0];
  return mark === "..." ? "…" : mark;
}

// Dots the reader said were fine ("nothing missing"), by sentence and place, so they stay gone
// when the card is drawn again or the text is shown again.
const dotsLeftAsTyped = new Set<string>();

function dotKey(tokens: Token[], fix: PeriodFix): string {
  return `${tokens.map((token) => token.text).join("")}#${fix.from}`;
}

function periodsToShow(tokens: Token[]): PeriodFix[] {
  return missingPeriodsIn(tokens).filter((fix) => !dotsLeftAsTyped.has(dotKey(tokens, fix)));
}

// The choices next to a tapped dot: (.) (;) (nothing missing). Each says in full what it does when read aloud
// or hovered: "Add a period: tired. She". A semicolon only where a period is missing, with a small
// letter after it ("I" keeps its capital); not a comma, since "I was tired, she left" is a
// mistake in English.
function periodChoices(
  card: HTMLElement,
  tokens: Token[],
  fix: PeriodFix,
  services: ReaderServices,
): HTMLElement {
  const mark = markOf(tokens, fix);
  const names: Record<string, string> = {
    ".": "a period",
    ";": "a semicolon",
    "?": "a question mark",
    "!": "an exclamation mark",
    "…": "“…”",
  };
  const choice = (shown: string, right: string) => {
    const button = makeFixButton("period-choice", card, tokens, fix.from, right, services, fix.to);
    button.textContent = shown;
    button.title = `Add ${names[shown]}: ${right}`;
    button.setAttribute("aria-label", button.title);
    return button;
  };
  const choices = [choice(mark, fix.right)];
  if (mark === ".") {
    const next = tokens[fix.to].text;
    const small = /^I(?![\p{L}])/u.test(next) ? next : next[0].toLowerCase() + next.slice(1);
    choices.push(choice(";", `${tokens[fix.from].text}; ${small}`));
  }
  // In words, not "✕", which reads as "close" (Liza: "the x part is a bit confusing").
  const asTyped = makeButton("period-choice as-typed", "nothing missing");
  asTyped.setAttribute("aria-label", "Nothing missing");
  asTyped.addEventListener("click", () => {
    dotsLeftAsTyped.add(dotKey(tokens, fix));
    replaceCard(card, tokens.map((token) => token.text).join(""), services);
  });
  const open = document.createElement("span");
  open.className = "period-choices";
  open.append(...choices, asTyped);
  return open;
}

// The spaces between two words: the dot for a missing period between them, or just the spaces.
function gapAt(
  card: HTMLElement,
  tokens: Token[],
  position: number,
  periods: PeriodFix[],
  services: ReaderServices,
): string | Node {
  const fix = periods.find((period) => period.from + 1 === position && period.to > position);
  if (fix === undefined) {
    return tokens[position].text;
  }
  const gap = document.createElement("span");
  // Marks in the gap stay, with the dot after them: `"hello,"⏺ He asked` (2026-11-27).
  const marks = tokens[position].text.trim();
  gap.append(marks, periodDot(card, tokens, fix, services), " ");
  return gap;
}

// A small fix the reader taps instead of reading a box: a missing period or a missing space. The
// tokens `from`..`to` become `right`.
type QuickFix = PeriodFix;

// Words stuck together by a missing space: "farmshe" → "farm she". The spell checker flags them,
// but they aren't spelling mistakes, so they get a blue space instead of a pink box (Liza).
function missingSpacesIn(
  tokens: Token[],
  misspelled: number[],
  spelling: SpellChecker,
): QuickFix[] {
  return misspelled.flatMap((position) => {
    const split = missingSpaceAt(tokens, position, spelling.isCorrect);
    return split === undefined ? [] : [{ from: position, to: position, right: split.join(" ") }];
  });
}

// "farmshe" shown as "farm", a blue space to tap, "she" (Liza: "a space highlighted in blue").
function stuckWord(
  card: HTMLElement,
  tokens: Token[],
  fix: QuickFix,
  services: ReaderServices,
): HTMLElement {
  const [left, right] = fix.right.split(" ");
  const space = makeFixButton("space-mark", card, tokens, fix.from, fix.right, services);
  space.textContent = "";
  space.dataset.label = "Add space";
  space.setAttribute("aria-label", `Add a space between “${left}” and “${right}”`);
  const stuck = document.createElement("span");
  stuck.className = "stuck-word";
  stuck.append(left, space, right);
  return stuck;
}

// Tapping "Translate" before a missing space is tapped adds it first, so the translation is of the
// right words (Liza: it's a typing slip, fixed for the reader instead of pointed out). A missing
// period isn't added this way: it changes the meaning, so the reader taps it
// (askForThePeriodOnTap).
function addQuickFixesAndTranslate(
  card: HTMLElement,
  tokens: Token[],
  fixes: QuickFix[],
  services: ReaderServices,
): void {
  const texts = tokens.map((token) => token.text);
  for (const fix of [...fixes].sort((a, b) => b.from - a.from)) {
    const word = texts.slice(fix.from, fix.to + 1).join("");
    texts.splice(fix.from, fix.to - fix.from + 1, fix.right);
    card.dispatchEvent(
      new CustomEvent("word-fixed", { bubbles: true, detail: { word, fixed: fix.right } }),
    );
  }
  replaceCard(card, texts.join(""), services).forEach((newCard) =>
    newCard.querySelector<HTMLButtonElement>(":scope > .sentence-button")?.click(),
  );
}

// A missing period changes what the sentences mean (Liza: it "interferes with the meaning"), so
// Translate doesn't add it. Pointing at Translate shows a bubble asking for the blue dot, like the
// dot's own "Add period" (Liza: a notice, not a box below); tapping it shows the bubble for a few
// seconds too, since a phone can't point, and the dot pulses once to be found. A missing space
// changes no meaning, so Translate still adds that itself.
function askForThePeriodOnTap(button: HTMLButtonElement, words: HTMLElement): void {
  const dots = [...words.querySelectorAll<HTMLElement>(".period-dot")];
  const marks = new Set(dots.map((dot) => dot.dataset.mark));
  const names: Record<string, string> = {
    ".": "a period is",
    "?": "a question mark is",
    "!": "an exclamation mark is",
    "…": "a “…” is",
  };
  const missing =
    dots.length === 1
      ? names[dots[0].dataset.mark ?? "."]
      : marks.size === 1 && marks.has(".")
        ? "periods are"
        : "marks are";
  const request = `Tap the blue ${dots.length === 1 ? "dot" : "dots"} first: ${missing} missing`;
  button.dataset.waiting = request;
  button.setAttribute("aria-label", `Translate. ${request}.`);
  let hideLater: ReturnType<typeof setTimeout> | undefined;
  button.addEventListener("click", () => {
    button.classList.add("show-waiting");
    clearTimeout(hideLater);
    hideLater = setTimeout(() => button.classList.remove("show-waiting"), 4000);
    for (const dot of dots) {
      dot.classList.remove("pulse");
      // Reading the size starts the animation again on a second tap.
      void dot.offsetWidth;
      dot.classList.add("pulse");
    }
  });
}

// A period missing at the very end is always safe to add, so the app adds it quietly (Liza):
// "She said hello" → "She said hello.". A question gets a question mark, also in place of a
// period (Liza, from Grammarly): "Do you believe in ghosts" or "Do you believe in ghosts." →
// "Do you believe in ghosts?".
function withEndPeriod(sentence: string): string {
  const tokens = splitIntoTokens(sentence);
  const fixes = missingPeriodsIn(tokens);
  const end = fixes.find((fix) => fix.from === fix.to);
  if (end !== undefined) {
    const mark = end.right.slice(tokens[end.from].text.length);
    return sentence.replace(/\s*$/, (spaces) => mark + spaces);
  }
  // Only the last sentence counts: in "Do you believe in ghosts He left." it's "He left.".
  const lastStart = Math.max(0, ...fixes.map((fix) => fix.to));
  const period = /(?<!\.)\.(["”’)]*\s*)$/.exec(sentence);
  // `"Don't you be afraid of that," returned the woman.`, `"Do you like it?" she asked.`: a quote
  // and then who said it is a statement; the quote has its own mark inside (A Christmas Carol,
  // 2026-11-27).
  const quoteThenWhoSaid = /[,?!]["”]\s+\p{L}[^"“”]*$/u.test(sentence);
  if (period === null || quoteThenWhoSaid || !isQuestion(tokens.slice(lastStart))) {
    return sentence;
  }
  // A short form keeps its dot: "Do you live in the U.S.?"
  const before = sentence.slice(0, period.index);
  const keepsDot = endsWithAbbreviation(before) || /\p{L}\.\p{L}$/u.test(before);
  return before + (keepsDot ? ".?" : "?") + period[1];
}

// A sentence starts with a capital letter, added quietly like the end period (Liza): "have a nice
// day." → "Have a nice day.", "“hello,” she said." → "“Hello,” she said.". A sentence starting
// with a number stays, and so does a word with a capital inside ("iPhone", not "IPhone").
function withCapitalStart(sentence: string): string {
  // After a mark at the start of a line: "1. she left" → "1. She left".
  const markLength = lineMarkLength(sentence);
  const first = /[\p{L}\p{N}]/u.exec(sentence.slice(markLength));
  if (first === null || !/\p{Ll}/u.test(first[0])) {
    return sentence;
  }
  const at = markLength + first.index;
  const after = sentence.slice(at + 1);
  if (/^\p{L}*\p{Lu}/u.test(after)) {
    return sentence;
  }
  return sentence.slice(0, at) + first[0].toUpperCase() + after;
}

// A row for one mistake, with where its word is in the sentence and what kind of box it goes in.
interface Tip {
  position: number;
  kind: "spelling" | "mixup" | "grammar";
  row: HTMLElement;
}

// The boxes go in the order their words come in the sentence, so the first mistake is on top
// (Liza). Rows of the same kind right after each other share one box: "spelling-tips".
function appendTipsInOrder(card: HTMLElement, tips: Tip[]): void {
  let box: HTMLElement | undefined;
  let boxKind: Tip["kind"] | undefined;
  for (const tip of [...tips].sort((a, b) => a.position - b.position)) {
    if (box === undefined || tip.kind !== boxKind) {
      box = document.createElement("div");
      box.className = `${tip.kind}-tips`;
      boxKind = tip.kind;
      card.append(box);
    }
    box.append(tip.row);
  }
}

// One grammar tip row: "💡 Grammar · Present Simple: he/she/it + s   go → [goes]".
function renderGrammarTip(
  card: HTMLElement,
  tokens: Token[],
  grammar: GrammarFix,
  services: ReaderServices,
): HTMLElement {
  const label = document.createElement("span");
  label.className = "grammar-label";
  label.textContent = "Grammar";
  const rule = document.createElement("span");
  rule.className = "grammar-rule";
  // "**" marks the highlighted part of an example: "goe**s**" shows the s in bold.
  // Every explanation starts with a capital letter, like a sentence.
  const wrongText = tokens
    .slice(grammar.from, grammar.to + 1)
    .map((token) => token.text)
    .join("");
  const highlightedRule = highlightCorrection(grammar.rule, grammar.right, wrongText);
  const sentence = highlightedRule.charAt(0).toUpperCase() + highlightedRule.slice(1);
  // "**goes**" is shown in bold, and "~~to~~" crossed out in red.
  rule.append(
    ...sentence.split(/(\*\*[^*]+\*\*|~~[^~]+~~)/).map((part) => {
      if (part.startsWith("**")) return bold(part.slice(2, -2));
      if (!part.startsWith("~~")) return part;
      const crossed = document.createElement("s");
      crossed.textContent = part.slice(2, -2);
      return crossed;
    }),
  );
  const wrong = document.createElement("span");
  wrong.className = "grammar-wrong";
  wrong.textContent =
    grammar.right === "" ? wordsAround(tokens, grammar.from, grammar.to, wrongText) : wrongText;
  return paragraph(
    "grammar-hint",
    "💡 ",
    label,
    " · ",
    rule,
    wrong,
    " →",
    makeFixButton(
      "grammar-fix-button",
      card,
      tokens,
      grammar.from,
      grammar.right,
      services,
      grammar.to,
    ),
  );
}

// A sentence with a mistake (a misspelling, a word check or a grammar slip) is shown in English
// only, and nothing in it is translated until it's fixed: not the sentence, an expression or a
// word, because a mistake gives a wrong translation (Liza: "nothing translates until it's
// corrected"). Each mistake is marked, with fixes to tap. A fix also tells the page (event
// "word-fixed"), so it can correct the pasted text.
function renderSentenceToFix(
  tokens: Token[],
  positions: number[],
  spaces: QuickFix[],
  services: ReaderServices,
): HTMLElement {
  const card = document.createElement("article");
  card.className = positions.length > 0 ? "sentence spelling-check" : "sentence";

  // Word checks and grammar slips in the other words show too (Liza: all at once). A word check
  // reads the words around it, so a misspelled one counts as its first fix: in "go form hre",
  // "hre" is read as "here", so "form" → "from" shows right away (Liza). Next to a misspelling
  // with no fix, it waits.
  const fixesAt = new Map(
    positions.map((position) => [position, suggestionsFor(tokens, position, services.spelling)]),
  );
  const asMeant = tokens.map((token, position) => {
    const best = fixesAt.get(position)?.[0];
    return best === undefined ? token : { ...token, text: best };
  });
  const wordPositions = tokens.flatMap((token, position) => (token.isWord ? [position] : []));
  const isNextToUnfixable = (position: number) => {
    const index = wordPositions.indexOf(position);
    return wordPositions
      .slice(Math.max(0, index - 2), index + 3)
      .some((neighbor) => fixesAt.get(neighbor)?.length === 0);
  };
  const mixups = wordPositions.flatMap((position) => {
    const right =
      positions.includes(position) || isNextToUnfixable(position)
        ? undefined
        : mixupAt(asMeant, position);
    return right === undefined ? [] : [{ position, right }];
  });
  const grammarFixes = wordPositions.flatMap((position) => {
    const grammar =
      positions.includes(position) || mixups.some((mixup) => mixup.position === position)
        ? undefined
        : grammarAt(tokens, position);
    return grammar === undefined ? [] : [grammar];
  });
  // A word that has a fix can't also start a new sentence, so no dot goes before it: in "He
  // picked she up" it's "she → her", not "picked. She" (2026-11-16).
  const isFixed = (position: number) =>
    positions.includes(position) ||
    mixups.some((mixup) => mixup.position === position) ||
    grammarFixes.some((grammar) => grammar.from === position);
  const periods = periodsToShow(tokens).filter((fix) => fix.from === fix.to || !isFixed(fix.to));
  const words = paragraph(
    "sentence-words",
    ...tokens.map((token, position) => {
      if (!token.isWord) {
        return gapAt(card, tokens, position, periods, services);
      }
      const space = spaces.find((fix) => fix.from === position);
      if (space !== undefined) {
        return stuckWord(card, tokens, space, services);
      }
      if (mixups.some((mixup) => mixup.position === position)) {
        const dotted = document.createElement("span");
        dotted.className = "mixup-word";
        dotted.textContent = token.text;
        return dotted;
      }
      if (grammarFixes.some((grammar) => grammar.from === position)) {
        const wavy = document.createElement("span");
        wavy.className = "grammar-word";
        wavy.textContent = token.text;
        return wavy;
      }
      if (!positions.includes(position)) {
        return token.text;
      }
      const highlight = document.createElement("mark");
      highlight.className = "misspelled";
      highlight.textContent = token.text;
      return highlight;
    }),
  );
  card.append(words);

  // Each misspelling is a row on a pink card, laid out like the grammar card (Liza):
  // "✨ Spelling · check it in the book   scool → [school] [cool]".
  const tips: Tip[] = positions.map((position) => {
    const word = tokens[position].text;
    const fixes = (fixesAt.get(position) ?? []).map((suggestion) =>
      makeFixButton("suggestion-button", card, tokens, position, suggestion, services),
    );
    const label = document.createElement("span");
    label.className = "spelling-label";
    label.textContent = "Spelling";
    const wrong = document.createElement("span");
    wrong.className = "spelling-wrong";
    wrong.textContent = word;
    const row =
      fixes.length > 0
        ? paragraph("spelling-tip", "✨ ", label, " · check it in the book", wrong, " →", ...fixes)
        : paragraph(
            "spelling-tip",
            "✨ ",
            label,
            ` · “${word}”: no suggestions, fix it in the text above and tap “Start translating”`,
          );
    return { position, kind: "spelling", row };
  });
  for (const { position, right } of mixups) {
    tips.push({
      position,
      kind: "mixup",
      row: renderMixupTip(card, tokens, position, right, services),
    });
  }
  for (const grammar of grammarFixes) {
    tips.push({
      position: grammar.from,
      kind: "grammar",
      row: renderGrammarTip(card, tokens, grammar, services),
    });
  }
  appendTipsInOrder(card, tips);
  return card;
}

// The small fixes made without asking (Liza): punctuation slips ("farm , she" → "farm, she"),
// extra spaces undone ("a fa rm" → "a farm", "farm   she" → "farm she") and a missing period at
// the end added, a capital letter at the start, and none after a joining word ("so She" → "so
// she"), and missing commas ("However, I left", "tired, so she left").
function withQuietFixes(text: string, spelling: SpellChecker): string {
  const tidy = withTidyPunctuation(text);
  const spaced = withExtraSpacesRemoved(tidy, spelling.isCorrect).replace(/ {2,}/g, " ");
  return withCapitalI(
    withCapitalStart(
      withEndPeriod(withSmallLetterAfterJoiningWord(withQuoteAtTheEnd(withCommas(spaced)))),
    ),
  );
}

// Someone's words in quotes at the end are a small sentence of their own, with a capital and
// their end mark inside (Liza, 2026-11-27): `She said, "hello"` → `She said, "Hello."`, `He
// asked, "where are you going"` → `"Where are you going?"`. Only right after a saying word and
// a comma, and only double quotes, since a single one is also an apostrophe.
const QUOTE_AT_THE_END =
  /(\b(?:said|says|say|asked|asks|replied|cried|shouted|answered|whispered|yelled|added|exclaimed), )(["“])([^"“”]+?)([.?!…,]?)(["”])([.?!]?)(\s*)$/iu;

function withQuoteAtTheEnd(sentence: string): string {
  const quote = QUOTE_AT_THE_END.exec(sentence);
  if (quote === null) {
    return sentence;
  }
  // `“I shall sit here,” he said, “on and off…”`: with a quote earlier in the sentence, the last
  // one goes on with it, so it keeps its small letter (Alice, Pride and Prejudice).
  if (/["“”]/.test(sentence.slice(0, quote.index))) {
    return sentence;
  }
  const [, saying, open, words, markInside, close, markOutside, spaces] = quote;
  // The iPhone rule, as for the first word of a sentence: "iPhone" keeps its small letter.
  const firstLetter = /\p{L}/u.exec(words);
  const capitalized =
    firstLetter === null || /^\p{L}\p{Lu}/u.test(words.slice(firstLetter.index))
      ? words
      : words.slice(0, firstLetter.index) +
        firstLetter[0].toUpperCase() +
        words.slice(firstLetter.index + 1);
  const typed = (markInside === "," ? "" : markInside) || markOutside;
  const mark = typed || (isQuestion(splitIntoTokens(words)) ? "?" : ".");
  return sentence.slice(0, quote.index) + saying + open + capitalized + mark + close + spaces;
}

// "I" is always a capital, quietly like the start of a sentence (Liza): "However, i was tired" →
// "However, I was tired", "i'm" → "I'm". Not the letter itself ("the letter i", "dot another i"), a
// short form ("i.e.") or a list mark ("(i)") (2026-11-25).
const BEFORE_THE_LETTER = new Set(
  "letter the a an another each every small capital lowercase".split(" "),
);

function withCapitalI(sentence: string): string {
  const tokens = splitIntoTokens(sentence);
  return tokens
    .map((token, position) => {
      if (!token.isWord || !/^i(['’](m|ve|ll|d))?$/.test(token.text)) {
        return token.text;
      }
      const previousWord = tokens
        .slice(0, position)
        .reverse()
        .find((other) => other.isWord)
        ?.text.toLowerCase();
      const next = tokens[position + 1]?.text ?? "";
      const previous = tokens[position - 1]?.text ?? "";
      const isTheLetter = BEFORE_THE_LETTER.has(previousWord ?? "");
      const isShortFormOrMark = /^[.)]/.test(next) || /\($/.test(previous);
      return isTheLetter || isShortFormOrMark ? token.text : "I" + token.text.slice(1);
    })
    .join("");
}

// The pasted text with the quiet fixes made in every sentence, so the text box can be fixed too
// (Liza). When only spaces between words were extra, just those go, and line breaks stay.
export function quietlyFixed(paragraph: string, spelling: SpellChecker): string {
  const fixed = joinSentences(
    sentencesOf(paragraph).map((sentence) => withQuietFixes(sentence, spelling)),
  );
  return fixed === joinSentences(splitIntoSentences(paragraph))
    ? paragraph.replace(/[ \t]{2,}/g, " ")
    : fixed;
}

// The sentences of a paragraph, after its punctuation slips are fixed, so "hello.She" is two.
function sentencesOf(paragraph: string): string[] {
  // Each line that starts with a mark is tidied on its own, so no fix reaches across lines.
  const pieces = splitAtLineMarks(paragraph);
  return pieces.flatMap((piece, index) =>
    splitIntoSentences(
      withTidyPunctuation(index === pieces.length - 1 ? withoutMarkAtTheEnd(piece) : piece),
    ),
  );
}

// A mark that can't end a sentence, left at the very end of the text, goes quietly, so the end
// period (or "?") comes in its place (Liza, 2026-11-23): "She gave up smoking:" → "smoking.",
// "Do you smoke," → "smoke?". Only at the end: "He said: Hello." and a ":" before a list stay.
// A long dash stays too, since books end a broken-off line with it: "I was going to—". So does a
// smiley: "I am happy :)".
function withoutMarkAtTheEnd(text: string): string {
  // A colon after a word that introduces what follows is right: "he said:", "as follows:", "(In
  // which the cook and the baby joined):" in a book (2026-11-27).
  const beforeColon = /(\p{L}+|\))\s*:\s*$/u.exec(text)?.[1].toLowerCase();
  if (beforeColon !== undefined && (beforeColon === ")" || INTRODUCES.has(beforeColon))) {
    return text;
  }
  return text.replace(/(?:[,;:]|\s-+)+\s*$/, "");
}

const INTRODUCES = new Set(
  (
    "said says say replied cried asked answered added exclaimed shouted whispered wrote " +
    "follows following these this thus as namely"
  ).split(" "),
);

function renderSentence(text: string, services: ReaderServices): HTMLElement {
  const sentence = withQuietFixes(text, services.spelling);
  const tokens = splitIntoTokens(sentence);
  const misspelled = misspelledPositions(tokens, services.spelling);
  const spaces = missingSpacesIn(tokens, misspelled, services.spelling);
  const misspellings = misspelled.filter(
    (position) => !spaces.some((fix) => fix.from === position),
  );
  const hasMistake = tokens.some(
    (token, position) =>
      token.isWord &&
      (mixupAt(tokens, position) !== undefined || grammarAt(tokens, position) !== undefined),
  );
  if (misspellings.length > 0 || hasMistake) {
    return renderSentenceToFix(tokens, misspellings, spaces, services);
  }

  const card = document.createElement("article");
  card.className = "sentence";
  const expressionsByFirstToken = new Map(
    findExpressions(tokens).map((match) => [match.firstToken, match]),
  );

  const words = paragraph("sentence-words");
  const periods = periodsToShow(tokens);
  const expressionMeanings = document.createElement("div");
  // With a blue dot nothing translates, single words too, like with every other box (Liza,
  // 2026-11-23: "everything should be uniformal"). The words come back once the dot is handled.
  const isWaitingForDot = periods.length > 0;
  for (let position = 0; position < tokens.length; position++) {
    const match = expressionsByFirstToken.get(position);
    const space = spaces.find((fix) => fix.from === position);
    if (space !== undefined) {
      words.append(stuckWord(card, tokens, space, services));
    } else if (isWaitingForDot && tokens[position].isWord) {
      words.append(tokens[position].text);
    } else if (match !== undefined) {
      const expression = renderExpression(match, tokens, sentence, services, expressionMeanings);
      words.append(expression);
      position = match.lastToken;
    } else if (tokens[position].isWord) {
      const wordsIn = (part: Token[]) =>
        part.filter((token) => token.isWord).map((token) => token.text);
      const wordsBefore = wordsIn(tokens.slice(0, position));
      const wordsAfter = wordsIn(tokens.slice(position + 1));
      const word = renderWord(
        tokens[position].text,
        wordsBefore,
        wordsAfter,
        sentence,
        services.translate,
      );
      words.append(word);
    } else {
      words.append(gapAt(card, tokens, position, periods, services));
    }
  }

  // With a period missing it's really a few sentences, so the button just says "Translate" (Liza).
  const button = makeButton(
    "sentence-button",
    periods.length > 0 ? "Translate" : "Translate sentence",
  );
  const meaningBox = paragraph("sentence-meaning");
  if (periods.length > 0) {
    askForThePeriodOnTap(button, words);
  } else if (spaces.length > 0) {
    button.addEventListener("click", () =>
      addQuickFixesAndTranslate(card, tokens, spaces, services),
    );
  } else {
    makeRevealable(button, [meaningBox], async () => [
      await translationShown(sentence, tokens, services),
    ]);
  }

  card.append(words, button, meaningBox, expressionMeanings);
  return card;
}

// The sentence's translation. Of the translator's versions, the one that says what the app is
// sure a word means: "He was fired." → "Его уволили.", not its first "По нему стреляли." (Liza
// chose this, 2026-11-23). When no version says it, the first one, with a warning under it.
async function translationShown(
  sentence: string,
  tokens: Token[],
  services: ReaderServices,
): Promise<Node> {
  const first = await services.translate(sentence);
  const words = tokens.filter((token) => token.isWord).map((token) => token.text);
  const sure = sureMeaningsIn(words);
  const versions = [first, ...(services.translate.otherTranslationsOf?.(sentence) ?? [])];
  const agreeing = versions.find((version) =>
    sure.every((meaning) => translationSays(version, meaning)),
  );
  const shown = document.createElement("span");
  shown.append(agreeing ?? first);
  const unsaid =
    agreeing === undefined ? sure.filter((meaning) => !translationSays(first, meaning)) : [];
  if (unsaid.length > 0) {
    const warning = document.createElement("span");
    warning.className = "translation-warning";
    warning.textContent = `⚠ The translator may be wrong here: ${unsaid
      .map((meaning) => `“${meaning.word}” means ${meaning.russian}`)
      .join(", ")}.`;
    shown.append(warning);
  }
  return shown;
}

export function renderReader(
  container: HTMLElement,
  paragraphText: string,
  services: ReaderServices,
): void {
  container.replaceChildren(
    ...sentencesOf(paragraphText).map((sentence) => renderSentence(sentence, services)),
  );
}
