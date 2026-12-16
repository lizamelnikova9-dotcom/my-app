// Spotting misspelled words before translating, since a typo ("rom" for "room") gives a wrong or
// nonsense translation. Uses the standard English spell-check word lists, the kind word
// processors use, through the nspell library: American (dictionary-en) and British
// (dictionary-en-gb), both MIT and BSD licenses. A word either one knows is correct, so "colour"
// and "color", British "lorry" and American "sidewalk" all are (Liza, 2026-11-26: "all need to
// be recognised as correct").
//
// The word lists are about a megabyte, so main.ts loads this file separately in the
// background; the page itself shows up right away.

import nspell from "nspell";
import { isSpecialWord, oldVerbBase } from "./specialWords";
// The package reads these files with Node.js, which browsers don't have, so we load them directly.
import aff from "../node_modules/dictionary-en/index.aff?raw";
import dic from "../node_modules/dictionary-en/index.dic?raw";
import britishAff from "../node_modules/dictionary-en-gb/index.aff?raw";
import britishDic from "../node_modules/dictionary-en-gb/index.dic?raw";

export interface SpellChecker {
  isCorrect: (word: string) => boolean;
  // Real words close to a misspelled one, the most likely first: "rom" → room, rim, rum.
  suggest: (word: string) => string[];
  // For a real but rare word that's only ever a slip ("mil"), what was meant, most likely first.
  slipFixes?: (word: string) => string[] | undefined;
}

// The American forms of a British spelling, since the word list is American but many books are
// British: "colour" → "color", "realised" → "realized", "centre" → "center", "travelled" → "traveled".
// British pasts with -t: "learnt" is "learned" (found in Pride and Prejudice, 2026-11-25).
const BRITISH_PASTS: Record<string, string> = {
  learnt: "learned",
  spelt: "spelled",
  spilt: "spilled",
  spoilt: "spoiled",
  smelt: "smelled",
  dwelt: "dwelled",
  dreamt: "dreamed",
  burnt: "burned",
  leant: "leaned",
  leapt: "leaped",
};

function americanForms(word: string): string[] {
  return [
    BRITISH_PASTS[word.toLowerCase()] ?? word,
    word.replace(/our/g, "or"),
    word.replace(/is(e|ed|es|ing|ation|ations)$/, "iz$1"),
    word.replace(/ys(e|ed|es|ing)$/, "yz$1"),
    word.replace(/tre(s?)$/, "ter$1"),
    word.replace(/ll(ed|ing|er|ers)$/, "l$1"),
    word.replace(/ogue(s?)$/, "og$1"),
    word.replace(/ence$/, "ense"),
  ].filter((form) => form !== word);
}

export function createSpellChecker(): SpellChecker {
  const american = nspell(aff, dic);
  const british = nspell(britishAff, britishDic);
  // Words neither list has, though books use them: "zipcode", "curtsey" (Alice).
  const alsoWords = new Set([
    "zipcode",
    "zipcodes",
    "curtsey",
    "curtseys",
    "curtseyed",
    "curtseying",
  ]);
  const checker = {
    correct: (word: string) =>
      american.correct(word) || british.correct(word) || alsoWords.has(word.toLowerCase()),
    // American suggestions first, then British ones it didn't have: "colur" → color, colour.
    suggest: (word: string) => [...new Set([...american.suggest(word), ...british.suggest(word)])],
  };
  // Short forms, units and jargon the lists know, which in a book sentence are only ever a slip,
  // with what was meant: "ran out of mil" is milk (Liza, 2026-12-01). The lists suggest nothing
  // for a word they know, so the fixes are here. Real book words one letter off ("crow", "wit",
  // "nigh") stay correct.
  const onlySlips: Record<string, string[]> = {
    mil: ["milk", "mile"],
    cit: ["city"],
    int: ["into"],
    inf: ["info"],
    pres: ["press"],
    prov: ["prove"],
    suppl: ["supply"],
    soc: ["sock"],
    bu: ["but", "buy"],
    cu: ["cut", "cup"],
    ea: ["eat", "ear"],
    tr: ["try"],
    ac: ["act"],
  };
  const slipFixes = (word: string) => onlySlips[word.toLowerCase()] as string[] | undefined;
  const normalize = (word: string) => word.replace(/’/g, "'");
  // A word with that -ing form is a verb, so "goest" is "go", but "amongest" isn't "among".
  const isVerb = (base: string, ing: string) => checker.correct(base) && checker.correct(ing);
  return {
    isCorrect: (word) =>
      (checker.correct(normalize(word)) && slipFixes(word) === undefined) ||
      americanForms(normalize(word)).some((form) => checker.correct(form)) ||
      // Old and slang words aren't typos: "'Tis", "goest", "rizz" (Liza, 2026-11-23).
      isSpecialWord(word) ||
      oldVerbBase(word, isVerb) !== undefined,
    suggest: (word) => checker.suggest(normalize(word)).slice(0, 3),
    slipFixes,
  };
}
