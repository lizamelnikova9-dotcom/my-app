// Finding expressions like "ran out of" in a sentence, and deciding which of their meanings fits.

import { FIXED_PHRASES, PHRASAL_VERBS } from "./expressionList";
import type { Token } from "./text";

export interface Meaning {
  russian: string;
  // Starts of Russian words that show this meaning was used, like "закончи" for закончилось.
  // Needed when an expression has more than one meaning. Also marks the meaning in examples.
  stems: string[];
}

export interface Expression {
  phrase: string;
  meanings: Meaning[];
}

export interface ExpressionMatch {
  expression: Expression;
  // Positions in the token list of the expression's first and last word.
  firstToken: number;
  lastToken: number;
  // For a split expression ("picked me up"), the words in between: positions of the first and last.
  middle?: { firstToken: number; lastToken: number };
}

// Expressions whose two words can be split by what they act on: "pick me up", "turn the music up".
// Others never split ("look after me", not "look me after"), so only these are looked for.
export const SEPARABLE = new Set([
  "ask out",
  "blow off",
  "blow up",
  "bring back",
  "bring up",
  "call back",
  "call off",
  "call out",
  "call up",
  "calm down",
  "carry out",
  "check in",
  "check out",
  "cheer up",
  "clean up",
  "cool down",
  "cut off",
  "dress up",
  "drop off",
  "figure out",
  "fill in",
  "fill out",
  "fill up",
  "find out",
  "freak out",
  "get back",
  "give away",
  "give back",
  "give out",
  "give up",
  "hand in",
  "hand out",
  "hang up",
  "hit up",
  "hook up",
  "leave out",
  "let down",
  "let go",
  "look up",
  "make out",
  "make up",
  "mess up",
  "mix up",
  "pick up",
  "point out",
  "pull off",
  "put away",
  "put down",
  "put off",
  "put on",
  "put out",
  "ring up",
  "screw up",
  "set out",
  "set up",
  "show off",
  "sort out",
  "stress out",
  "take away",
  "take off",
  "take out",
  "take over",
  "text back",
  "think over",
  "throw away",
  "try on",
  "try out",
  "turn around",
  "turn down",
  "turn off",
  "turn on",
  "turn out",
  "turn up",
  "wake up",
  "warm up",
  "wear out",
  "work out",
  "write down",
]);

// What can sit in the middle: one word like "it" or "me", or a short phrase starting with a word
// like "the" or "my" ("the music", "my old coat").
const OBJECT_WORDS = new Set([
  "me",
  "you",
  "him",
  "her",
  "it",
  "us",
  "them",
  "this",
  "that",
  "these",
  "those",
  "everything",
  "something",
  "everyone",
  "someone",
  "everybody",
  "somebody",
]);
const PHRASE_STARTS = new Set([
  "the",
  "a",
  "an",
  "my",
  "your",
  "his",
  "her",
  "its",
  "our",
  "their",
  "this",
  "that",
  "these",
  "those",
  "some",
  "all",
  "both",
  "every",
  "two",
  "three",
]);
// Verbs that move something out, so "took a watch out of its pocket" is "take out".
const MOVES_SOMETHING_OUT = new Set(
  "take carry turn throw get kick let pull keep put bring drag push help".split(" "),
);

// The verb a form comes from, for the verbs in the expressions: "took" → "take".
function baseVerbOf(form: string | undefined): string {
  if (form === undefined) {
    return "";
  }
  for (const [verb, forms] of Object.entries(IRREGULAR_VERBS)) {
    if (forms.includes(form)) {
      return verb;
    }
  }
  return form.replace(/(ied)$/, "y").replace(/(ing|ed|es|s)$/, "");
}

// The longest phrase in the middle, in words.
const LONGEST_MIDDLE = 3;

// Verbs whose forms don't follow the usual rules: [he ___s, yesterday he ___, he has ___, ___ing].
export const IRREGULAR_VERBS: Record<string, string[]> = {
  blow: ["blows", "blew", "blown", "blowing"],
  break: ["breaks", "broke", "broken", "breaking"],
  bring: ["brings", "brought", "brought", "bringing"],
  catch: ["catches", "caught", "caught", "catching"],
  come: ["comes", "came", "come", "coming"],
  cut: ["cuts", "cut", "cut", "cutting"],
  deal: ["deals", "dealt", "dealt", "dealing"],
  eat: ["eats", "ate", "eaten", "eating"],
  fall: ["falls", "fell", "fallen", "falling"],
  find: ["finds", "found", "found", "finding"],
  get: ["gets", "got", "gotten", "getting"],
  give: ["gives", "gave", "given", "giving"],
  go: ["goes", "went", "gone", "going"],
  grow: ["grows", "grew", "grown", "growing"],
  hang: ["hangs", "hung", "hung", "hanging"],
  have: ["has", "had", "had", "having"],
  hold: ["holds", "held", "held", "holding"],
  keep: ["keeps", "kept", "kept", "keeping"],
  leave: ["leaves", "left", "left", "leaving"],
  let: ["lets", "let", "let", "letting"],
  lie: ["lies", "lay", "lain", "lying"],
  log: ["logs", "logged", "logged", "logging"],
  lose: ["loses", "lost", "lost", "losing"],
  make: ["makes", "made", "made", "making"],
  pay: ["pays", "paid", "paid", "paying"],
  put: ["puts", "put", "put", "putting"],
  run: ["runs", "ran", "run", "running"],
  set: ["sets", "set", "set", "setting"],
  show: ["shows", "showed", "shown", "showing"],
  shut: ["shuts", "shut", "shut", "shutting"],
  sit: ["sits", "sat", "sat", "sitting"],
  speak: ["speaks", "spoke", "spoken", "speaking"],
  stand: ["stands", "stood", "stood", "standing"],
  stick: ["sticks", "stuck", "stuck", "sticking"],
  take: ["takes", "took", "taken", "taking"],
  think: ["thinks", "thought", "thought", "thinking"],
  throw: ["throws", "threw", "thrown", "throwing"],
  wake: ["wakes", "woke", "woken", "waking"],
  wear: ["wears", "wore", "worn", "wearing"],
  write: ["writes", "wrote", "written", "writing"],
};

// All the forms a verb can take in a book: look, looks, looked, looking.
// Longer verbs stressed at the end, which also double their last letter: begin → beginning.
const DOUBLES_LAST = new Set([
  "begin",
  "forget",
  "prefer",
  "admit",
  "occur",
  "refer",
  "regret",
  "permit",
  "commit",
  "control",
  "upset",
  "submit",
  "omit",
]);

export function verbForms(verb: string): string[] {
  const irregular = IRREGULAR_VERBS[verb];
  if (irregular !== undefined) {
    return [verb, ...irregular];
  }
  const endsInConsonantY = /[^aeiou]y$/.test(verb);
  const thirdPerson = endsInConsonantY
    ? verb.slice(0, -1) + "ies"
    : /(s|x|z|ch|sh|o)$/.test(verb)
      ? verb + "es"
      : verb + "s";
  // Short verbs double their last letter: stop → stopped, swim → swimming, plan → planning.
  const doubled = DOUBLES_LAST.has(verb) || /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(verb);
  const stem = doubled ? verb + verb.at(-1) : verb;
  const past = endsInConsonantY
    ? verb.slice(0, -1) + "ied"
    : verb.endsWith("e")
      ? verb + "d"
      : stem + "ed";
  const ing = verb.endsWith("ie")
    ? verb.slice(0, -2) + "ying"
    : verb.endsWith("e") && !verb.endsWith("ee")
      ? verb.slice(0, -1) + "ing"
      : stem + "ing";
  return [verb, thirdPerson, past, ing];
}

interface Pattern {
  expression: Expression;
  // The words to look for, in order, all lowercase.
  words: string[];
}

// Patterns grouped by their first word, so each word in a sentence only checks a few of them.
function buildPatternIndex(): Map<string, Pattern[]> {
  const index = new Map<string, Pattern[]>();
  const add = (expression: Expression, words: string[]) => {
    const patterns = index.get(words[0]) ?? [];
    patterns.push({ expression, words });
    index.set(words[0], patterns);
  };
  for (const expression of PHRASAL_VERBS) {
    const [verb, ...rest] = expression.phrase.split(" ");
    for (const form of new Set(verbForms(verb))) {
      add(expression, [form, ...rest]);
    }
  }
  for (const expression of FIXED_PHRASES) {
    add(expression, expression.phrase.split(" "));
  }
  // Try longer patterns first, so "run out of" wins over a shorter "out of".
  for (const patterns of index.values()) {
    patterns.sort((a, b) => b.words.length - a.words.length);
  }
  return index;
}

const patternIndex = buildPatternIndex();

function normalize(word: string): string {
  return word.toLowerCase().replace(/’/g, "'");
}

export function findExpressions(tokens: Token[]): ExpressionMatch[] {
  const wordPositions = tokens.flatMap((token, position) => (token.isWord ? [position] : []));
  // Words belong together only if just spaces separate them: "ran out, of" is not an expression.
  const onlySpacesBetween = (from: number, to: number) =>
    tokens.slice(from + 1, to).every((token) => /^\s+$/.test(token.text));

  const wordAt = (index: number) => {
    const position = wordPositions[index];
    return position === undefined ? undefined : normalize(tokens[position].text);
  };

  // A split expression starting at word i: the verb, a middle part, then the particle.
  // "Put the book on the table" is not "put on": a particle followed by "the" or "it" is a
  // preposition there ("on the table"), so it doesn't count.
  const findSplit = (i: number): ExpressionMatch | undefined => {
    const candidates = (patternIndex.get(wordAt(i) ?? "") ?? []).filter(
      (pattern) => pattern.words.length === 2 && SEPARABLE.has(pattern.expression.phrase),
    );
    for (let middleLength = 1; middleLength <= LONGEST_MIDDLE; middleLength++) {
      const particleIndex = i + middleLength + 1;
      const particle = wordAt(particleIndex);
      const firstMiddle = wordAt(i + 1) ?? "";
      const middleFits =
        middleLength === 1 ? OBJECT_WORDS.has(firstMiddle) : PHRASE_STARTS.has(firstMiddle);
      const together = Array.from({ length: middleLength + 1 }, (_, step) => i + step).every(
        (index) => onlySpacesBetween(wordPositions[index], wordPositions[index + 1]),
      );
      const next = wordAt(particleIndex + 1);
      const nextIsObject =
        next !== undefined &&
        onlySpacesBetween(wordPositions[particleIndex], wordPositions[particleIndex + 1]) &&
        (OBJECT_WORDS.has(next) || PHRASE_STARTS.has(next));
      const pattern = candidates.find((candidate) => candidate.words[1] === particle);
      // "made this boy come out" is "come out", not "make … out": the last word in the middle makes
      // its own expression with the particle (found in Tom Sawyer, 2026-11-23).
      const lastMiddle = wordAt(i + middleLength) ?? "";
      const middleEndsAnExpression = (patternIndex.get(lastMiddle) ?? []).some(
        (other) => other.words.length === 2 && other.words[1] === particle,
      );
      // "gave a leap out of the water" is "out of": only a verb that moves something out takes
      // "… out of" ("took a watch out of its pocket").
      // "Let me go!" lets go of someone, but "let her go out" lets her go somewhere: only at the end
      // of a part (found in Tom Sawyer and Pride and Prejudice, 2026-11-23).
      // "Let us go!" is "пойдём".
      const goesSomewhere =
        pattern?.expression.phrase === "let go" && (next !== undefined || firstMiddle === "us");
      const outOfWithoutMoving =
        particle === "out" && next === "of" && !MOVES_SOMETHING_OUT.has(baseVerbOf(wordAt(i)));
      if (
        pattern !== undefined &&
        middleFits &&
        together &&
        !nextIsObject &&
        !middleEndsAnExpression &&
        !goesSomewhere &&
        !outOfWithoutMoving
      ) {
        return {
          expression: pattern.expression,
          firstToken: wordPositions[i],
          lastToken: wordPositions[particleIndex],
          middle: { firstToken: wordPositions[i + 1], lastToken: wordPositions[i + middleLength] },
        };
      }
    }
    return undefined;
  };

  const matches: ExpressionMatch[] = [];
  let i = 0;
  while (i < wordPositions.length) {
    const candidates = patternIndex.get(normalize(tokens[wordPositions[i]].text)) ?? [];
    const found = candidates.find((pattern) =>
      pattern.words.every((word, offset) => {
        const position = wordPositions[i + offset];
        return (
          position !== undefined &&
          normalize(tokens[position].text) === word &&
          (offset === 0 || onlySpacesBetween(wordPositions[i + offset - 1], position))
        );
      }),
    );
    if (found === undefined) {
      const split = findSplit(i);
      if (split !== undefined) {
        matches.push(split);
        i = wordPositions.indexOf(split.lastToken) + 1;
        continue;
      }
      i += 1;
      continue;
    }
    matches.push({
      expression: found.expression,
      firstToken: wordPositions[i],
      lastToken: wordPositions[i + found.words.length - 1],
    });
    i += found.words.length;
  }
  return matches;
}

// The main word of a meaning, without its synonyms: "забрать, заехать за (кем-то)" → "забрать".
// Liza found two synonyms side by side cluttered. Commas inside parentheses don't count:
// "найти (в словаре, в интернете)" stays whole. The synonyms still help recognize the meaning.
export function mainMeaning(russian: string): string {
  let depth = 0;
  for (let position = 0; position < russian.length; position++) {
    const character = russian[position];
    depth += character === "(" ? 1 : character === ")" ? -1 : 0;
    if (character === "," && depth === 0) {
      return russian.slice(0, position).trim();
    }
  }
  return russian.trim();
}

// Picks the meaning whose Russian shows up in a translation of the whole sentence.
// Returns its position in the list, or null when no meaning (or more than one) shows up.
export function chooseMeaning(meanings: Meaning[], sentenceTranslation: string): number | null {
  if (meanings.length === 1) {
    return 0;
  }
  const translation = sentenceTranslation.toLowerCase();
  // A stem counts only at the start of a Russian word, so "сня" matches "снял" but not "отсняли".
  const appears = (stem: string) => new RegExp(`(^|[^а-яё])${stem}`).test(translation);
  const fitting = meanings.flatMap((candidate, position) =>
    candidate.stems.some(appears) ? [position] : [],
  );
  return fitting.length === 1 ? fitting[0] : null;
}
