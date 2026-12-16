// Punctuation slips fixed quietly, like extra spaces (Liza): they're forgotten keystrokes, not
// mistakes to point out. "farm , she" → "farm, she", "farm,, she" → "farm, she", "farm,she" →
// "farm, she", "hello.She" → "hello. She", "know...." → "know...", "left,." → "left.". Marks that
// make sense together stay (Liza: "if it makes sense, don't correct it"): "...", "?!", "!!",
// "...?", and a short form's dot before another mark ("etc.,", "5 p.m.?"). On purpose, "3.5",
// "3,000", "10:30" and "e.g." stay as they are too.

import { isThingWord, isWordBeforeAThing, isWordForHow } from "./suggestions";
import { endsWithAbbreviation } from "./text";

export function withTidyPunctuation(text: string): string {
  return withTidyMarks(withListCommas(withTidySpaces(text)));
}

// Spaces missing after a mark, or stray before one.
function withTidySpaces(text: string): string {
  return (
    text
      // No space after a comma, semicolon or colon before a letter: "farm,she" → "farm, she".
      // Between digits it's a number or a time ("3,000", "10:30"), so it stays.
      .replace(/([,;])(?=\p{L})/gu, "$1 ")
      .replace(/(\p{L}):(?=\p{L})/gu, "$1: ")
      // No space after the end of a sentence before a new one: "hello.She" → "hello. She". Only
      // before a capital and after a word of two letters or more, so "e.g." and "U.S." stay.
      .replace(/(\p{Ll}\p{L}|\p{L}{3,})([.!?]+)(?=\p{Lu}\p{Ll})/gu, "$1$2 ")
      // A space before a mark that sits right after its word: "farm , she", "hello .", "farm )".
      // Not a smiley: "I am happy :)" (2026-11-23).
      .replace(/[ \t]+(?![:;]-?\))([,.;:!?)\]”…]+)(?=\s|$|["”’])/g, "$1")
      // A space right after an opening bracket: "( farm" → "(farm".
      .replace(/([([“])[ \t]+/g, "$1")
  );
}

// Marks that collide: doubled, too many dots, or two that don't go together.
function withTidyMarks(text: string): string {
  return (
    text
      // A doubled comma, semicolon or colon: "farm,, she".
      .replace(/([,;:])\1+/g, "$1")
      // Too many dots: "I don't know...." or "know......." → "know...", "Wait…." → "Wait…".
      .replace(/\.{4,}/g, "...")
      .replace(/…\.+/g, "…")
      // Two periods, but not three: "hello.." → "hello.", "I don't know..." stays.
      .replace(/(?<!\.)\.\.(?!\.)/g, ".")
      // A comma and a period together before a small letter or "I": the sentence goes on, so
      // it's a comma. "the news,. she cried" → "the news, she cried", "Go away,. I'm busy" → "Go
      // away, I'm busy". A typed semicolon stays one (Liza, 2026-11-16): "tired;. she left" →
      // "tired; she left", since a comma alone there is a mistake. "etc., and" keeps its dot.
      .replace(
        /(?:[,;]+\.(?!\.)|(?<!\.)\.[,;]+)(?= (?:\p{Ll}|I\b|I['’]))/gu,
        (marks, offset: number, all: string) =>
          marks.startsWith(".") && isShortForm(all.slice(0, offset))
            ? marks
            : marks.includes(";")
              ? ";"
              : ",",
      )
      // A comma, semicolon or colon right before the end of the sentence: "left,." → "left.",
      // "left,!" → "left!", "left;?" → "left?".
      .replace(/[,;:]+(?=[.!?…])/g, "")
      // A long run of ! and ?: "!!!!" → "!!", "????" → "??", "What?!?!?!" → "What?!".
      .replace(/[!?]{3,}/g, (run) =>
        /^!+$/.test(run) ? "!!" : /^\?+$/.test(run) ? "??" : run[0] === "?" ? "?!" : "!?",
      )
      // A period after ! or ?, or a comma after them: "Why?." → "Why?", "“Stop!,” he said" →
      // "“Stop!” he said". "Why?..." stays.
      .replace(/([!?])(?:\.(?!\.)|[,;])/g, "$1")
      // A period that ends a word, next to ! ? , or ;: "left.?" → "left?", "left.," → "left.".
      // A short form keeps its dot: "etc., and", "at 5 p.m.?", "the U.S.!"; so does "...".
      .replace(/(?<!\.)\.([!?,;])/g, (marks, mark: string, offset: number, all: string) => {
        if (isShortForm(all.slice(0, offset))) {
          return marks;
        }
        return mark === "!" || mark === "?" ? mark : ".";
      })
  );
}

// Dots between two things in a list (Liza): "milk... eggs, etc., and bread" → "milk, eggs,
// etc., and bread". The next thing can be two words when the first opens it ("a dog", "brown
// eggs"), and it must end in a comma with the list going on: to "and", "or", "etc." or another
// thing with a comma ("milk... eggs, bread, butter"). A pause stays: "Well... yes, and no", "I
// don't know... she said, and left".
const LIST_DOTS = /(\p{L}+)(?:\.{2,}|…) ?((?:\p{L}+ )?\p{L}+),(?=([^.!?…]*))/gu;

function listComma(dots: string, before: string, next: string, rest: string): string {
  const words = next.split(" ");
  // "He looked at me... slowly, and smiled": a word for how is a pause too.
  const isPause =
    [before, words[0]].some((word) => PAUSE_WORDS.has(word.toLowerCase())) ||
    isWordForHow(words[words.length - 1]);
  const isThing = words.length === 1 || isWordBeforeAThing(words[0]);
  const listGoesOn = /\b(?:and|or|etc)\b/.test(rest) || /^ ?\p{L}+,/u.test(rest);
  return !isPause && isThing && listGoesOn ? `${before}, ${next},` : dots;
}

// The list rules again until nothing changes, since a fix can show the next one: in "milk...
// eggs... bread, and butter", "eggs," is only there once the second dots are a comma.
function withListCommas(text: string): string {
  const fixed = text
    .replace(LIST_WITH_AND, (list) => {
      // "milk, eggs. brown bread; " → "milk", "eggs", "brown bread", with a comma before "and".
      const items = list
        .split(LIST_MARK)
        .map((item) => item.trim())
        .filter((item) => item !== "");
      const lastWords = items.map((item) => item.split(" ").at(-1)!);
      const markBeforeAnd = LIST_MARK.test(list.slice(-4));
      return lastWords.every(isThingWord) ? items.join(", ") + (markBeforeAnd ? ", " : " ") : list;
    })
    .replace(LIST_DOTS, listComma)
    .replace(MARK_IN_LIST, (marks, item: string) =>
      PAUSE_WORDS.has(item.toLowerCase()) || endsWithAbbreviation(item) ? marks : `, ${item}, `,
    );
  return fixed === text ? text : withListCommas(fixed);
}

// Any mix of wrong marks in a list of three or more things that ends in "and" or "or": "milk;
// eggs; bread; and butter", "milk. eggs, bread, and butter", "milk, eggs. brown bread; and
// butter" → commas. Each thing is one or two words, the next one starts with a small letter (a
// capital starts a new sentence), and every thing must be a thing word, so "I was tired, so
// tired... and cold" stays.
// A mark between things in a list, right or wrong: ",", ";", "...", "!!", and mixes like ",." or
// ",,".
const MARK = String.raw`(?:[,;]*(?:\.+|…|[!?]+)[,;]*|[,;]+)`;
const LIST_MARK = new RegExp(`${MARK} `, "u");
const LIST_WITH_AND = new RegExp(
  String.raw`(?<![\p{L}'’])(?:\p{L}+ )?\p{L}+(?:${MARK} (?:\p{Ll}+ )?\p{Ll}+)+(?:${MARK} | )(?=(?:and|or) \p{L})`,
  "gu",
);

// A wrong mark in a list that's already going: after "milk, eggs" and before the next thing or
// the last "and": "milk, eggs. bread, and butter", "milk, eggs, bread; and butter", "eggs!!
// bread", "eggs... and bread" → commas. Only before a small letter, since a capital starts a new
// sentence; "etc. and" keeps its dot.
// The next thing can end in a wrong mark too ("milk, eggs. bread; and butter"), as long as the
// list then goes on to "and" or "or".
const MARK_IN_LIST =
  /, (\p{L}+),?(?:\.+|…|;|[!?]+) ?(?=(?:and|or) |(?:\p{Ll}+ )?\p{Ll}+(?:,|;|,?(?:\.+|…|[!?]+) (?:and|or) ))/gu;

// Words a speaker pauses on, so dots after or before them aren't a list: "Well... yes".
const PAUSE_WORDS = new Set([
  "well",
  "so",
  "oh",
  "ah",
  "um",
  "uh",
  "hm",
  "hmm",
  "yes",
  "no",
  "okay",
  "ok",
  "wait",
  "maybe",
  "and",
  "or",
  "but",
  "then",
  "now",
  "perhaps",
  "really",
  "please",
  "sorry",
]);

// A word whose dot is part of it: "etc", "Mr", an initial ("J"), or one with dots inside ("p.m",
// "U.S", "e.g").
function isShortForm(textBeforeDot: string): boolean {
  return endsWithAbbreviation(textBeforeDot) || /\p{L}\.\p{L}$/u.test(textBeforeDot);
}
