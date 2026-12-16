// Splitting pasted text into sentences, and sentences into words.

// Words that end in a period but do not end a sentence ("Mr. Smith").
const ABBREVIATIONS = new Set([
  "mr",
  "mrs",
  "ms",
  "dr",
  "prof",
  "sr",
  "jr",
  "st",
  "mt",
  "vs",
  "etc",
  "esq",
  "e.g",
  "i.e",
]);

// A piece of a sentence: either a word the reader can click, or punctuation and spaces.
export interface Token {
  text: string;
  isWord: boolean;
}

export function endsWithAbbreviation(textBeforePeriod: string): boolean {
  const lastWord = textBeforePeriod.split(/\s+/).pop() ?? "";
  const cleaned = lastWord.replace(/^["'(“‘]+/, "").toLowerCase();
  // A single capital letter is an initial, as in "J. K. Rowling".
  return ABBREVIATIONS.has(cleaned) || /^[a-z]$/.test(cleaned);
}

// A mark at the start of a line, then a space: a list ("- milk", "• eggs", "1. bread") or
// dialogue ("— Hello, — he said."). Such a line is a sentence of its own (Liza), even with no
// period before it. A dash inside a line ("I was — well — tired") or a hyphen stays.
const LINE_MARK = /^(?:[-–—•*]|\d{1,3}[.)])[ \t]+/;

// The pasted text in pieces, a new piece at each line that starts with a mark.
export function splitAtLineMarks(paragraph: string): string[] {
  return paragraph.split(/\n(?=[ \t]*(?:[-–—•*]|\d{1,3}[.)])[ \t])/).map((piece) => piece.trim());
}

// Sentences back into text: one that starts with a mark goes on its own line again, so the text
// box splits the same way the next time.
export function joinSentences(sentences: string[]): string {
  return sentences
    .map(
      (sentence, index) =>
        (index > 0 && LINE_MARK.test(sentence) ? "\n" : index > 0 ? " " : "") + sentence,
    )
    .join("");
}

// How long the mark at the start of a sentence is ("- " is 2), or 0 with none.
export function lineMarkLength(sentence: string): number {
  return LINE_MARK.exec(sentence)?.[0].length ?? 0;
}

const EXCLAMATION_WORDS = new Set(
  "alas oh ah wow hush hark ha aha hurrah hooray o well why dear".split(" "),
);

// Words of the "who said it" part after a quote: “Help!” / she cried, said the Duchess, my mother
// asked.
const SPEECH_PERSONS = new Set("he she i they we it".split(" "));
const SPEECH_VERBS = new Set(
  (
    "said says asked cried replied answered exclaimed whispered shouted called added continued " +
    "thought muttered repeated returned observed remarked sobbed screamed yelled murmured sighed " +
    "laughed roared began inquired enquired"
  ).split(" "),
);

export function splitIntoSentences(paragraph: string): string[] {
  return splitAtLineMarks(paragraph).flatMap(splitAfterQuoteLines).flatMap(sentencesInPiece);
}

// A quote on a line of its own ends its sentence, even if the next line starts with a small
// letter (Liza, 2026-11-28): “Happy birthday, Haymitch!” / the upside of… is two sentences. A
// quote that only ends a line goes on, since books wrap lines anywhere: “Humbug!” / but stopped.
// So does a quote followed by who said it in the next few words: “Wait!” / the boy cried.
function splitAfterQuoteLines(piece: string): string[] {
  return piece
    .split(/(?<=^[ \t]*["“'‘][^\n]*[.!?…]["”'’][ \t]*)\n/m)
    .reduce<string[]>((pieces, line) => {
      const words = (line.toLowerCase().match(/\p{L}+/gu) ?? []).slice(0, 4);
      const saysWho =
        SPEECH_PERSONS.has(words[0] ?? "") || words.some((word) => SPEECH_VERBS.has(word));
      if (pieces.length > 0 && saysWho) {
        pieces[pieces.length - 1] += `\n${line}`;
      } else {
        pieces.push(line);
      }
      return pieces;
    }, []);
}

function sentencesInPiece(piece: string): string[] {
  // Line breaks inside a pasted paragraph usually come from the page layout, not the text.
  const text = piece.replace(/\s+/g, " ").trim();
  // A mark with nothing after it ("-" on a line of its own) is no sentence.
  if (!/[\p{L}\p{N}]/u.test(text.slice(lineMarkLength(text)))) {
    return [];
  }

  const sentences: string[] = [];
  // The dot of a number mark ("1. bread") doesn't end a sentence.
  const markLength = lineMarkLength(text);
  // A sentence ends at . ! ? or … (possibly repeated, like "?!" or "..."),
  // optionally followed by closing quotes or brackets, then a space.
  const sentenceEnd = /[.!?…]+["'”’)\]]*(?=\s)/g;
  let start = 0;
  for (const match of text.matchAll(sentenceEnd)) {
    if (match.index < markLength) {
      continue;
    }
    const end = match.index + match[0].length;
    const isSinglePeriod = match[0].startsWith(".") && !match[0].startsWith("..");
    if (isSinglePeriod && endsWithAbbreviation(text.slice(start, match.index))) {
      continue;
    }
    // "in the U.K. now": a short form with dots goes on before a small letter (2026-11-25). Before
    // a capital it can end the sentence: "I live in the U.S. My dad…".
    const isDottedShortForm = /\p{L}\.\p{L}$/u.test(text.slice(start, match.index));
    if (isSinglePeriod && isDottedShortForm && /\p{Ll}/u.test(text.charAt(end + 1))) {
      continue;
    }
    // In dialogue like “Oh no!” he said, and after "..." as in "I don't know... maybe", the
    // sentence keeps going with a lowercase word. After a plain period it doesn't: someone who
    // types in lowercase writes "he went home. she slept." as two sentences.
    const nextCharacter = text.charAt(end + 1);
    const isDialogue = /["'”’]$/.test(match[0]);
    const isTrailingOff = /\.\.|…/.test(match[0]);
    if (/\p{Ll}/u.test(nextCharacter) && (isDialogue || isTrailingOff)) {
      continue;
    }
    // A writing habit, not a new sentence: the same word again ("Wow! wow! wow!") or after an
    // exclamation word ("Alas! it was too late"), with a small letter (Alice, 2026-11-27).
    const wordBefore = (text.slice(start, match.index).match(/\p{L}+$/u)?.[0] ?? "").toLowerCase();
    const wordAfter = (text.slice(end).match(/^\s*(\p{L}+)/u)?.[1] ?? "").toLowerCase();
    // The exclamation is that one word on its own: "Wow!" in "Wow! wow!", not "it!" in "I love
    // it! it is great".
    const exclamation = text.slice(start, match.index).split(/[!?]/).at(-1) ?? "";
    const isOneWord = /^[\s"“‘']*\p{L}+$/u.test(exclamation);
    const isHabit =
      match[0].startsWith("!") &&
      /\p{Ll}/u.test(nextCharacter) &&
      isOneWord &&
      (wordAfter === wordBefore || EXCLAMATION_WORDS.has(wordBefore));
    if (isHabit) {
      continue;
    }
    sentences.push(text.slice(start, end).trim());
    start = end;
  }
  const rest = text.slice(start).trim();
  if (rest !== "") {
    sentences.push(rest);
  }
  return sentences;
}

export function splitIntoTokens(sentence: string): Token[] {
  // A word is letters, possibly joined by an apostrophe or hyphen: "don't", "well-known".
  const wordPattern = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
  const tokens: Token[] = [];
  let position = 0;
  for (const match of sentence.matchAll(wordPattern)) {
    if (match.index > position) {
      tokens.push({ text: sentence.slice(position, match.index), isWord: false });
    }
    tokens.push({ text: match[0], isWord: true });
    position = match.index + match[0].length;
  }
  if (position < sentence.length) {
    tokens.push({ text: sentence.slice(position), isWord: false });
  }
  return tokens;
}
