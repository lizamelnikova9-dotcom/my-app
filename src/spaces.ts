// Missing spaces (Liza): "farmshe" is two words stuck together, a forgotten keystroke, not a
// spelling mistake, so it gets a small blue space to tap instead of a pink box.

import { grammarAt } from "./grammar";
import { allSlips, isKnownWord } from "./suggestions";
import { splitIntoTokens, type Token } from "./text";
import { DICTIONARY } from "./words";

// A word in the app's own list, in any form, small words too: "farms", "she", "nobody".
const isCommonWord = (word: string) => isKnownWord(word) || DICTIONARY.has(word);

// The two words a stuck-together word is made of, or undefined if it isn't one: "farmshe" →
// ["farm", "she"]. `isEnglish` is the spell-check list, which knows words the app's own list
// doesn't ("barked", "hello").
export function missingSpaceAt(
  tokens: Token[],
  position: number,
  isEnglish: (word: string) => boolean,
): [string, string] | undefined {
  const word = tokens[position].text;
  const lower = word.toLowerCase();
  if (lower.length < 3) {
    return undefined;
  }
  // "mother's" counts as "mother".
  const isCommon = (part: string) =>
    part.length === 1 || isCommonWord(part.toLowerCase().replace(/['’]s$/, ""));
  // "a" and "I" are the only one-letter words, and "I" is written with a capital: "helli" isn't
  // "hell I".
  const isWord = (part: string) =>
    part.length === 1
      ? part === "a" || part === "A" || part === "I"
      : isCommon(part) || (part.length > 2 && isEnglish(part.toLowerCase()));
  const next = tokens.slice(position + 1).find((token) => token.text.trim() !== "");
  const isFollowedByWord = next?.isWord === true;
  const slips = allSlips(lower);
  const commonSlips = slips.filter(isCommonWord);
  const allEnglishSlips = slips.filter(
    (slip) => slip.length > 3 && !isCommonWord(slip) && isEnglish(slip),
  );
  const splits = [...Array(word.length - 1).keys()]
    .map((index) => [word.slice(0, index + 1), word.slice(index + 1)] as [string, string])
    .filter(([left, right]) => isWord(left) && isWord(right))
    // "a" goes before a sound like "b", not a vowel ("aabout" is a typo, not "a about"), and
    // never right before the end: "by thesea." isn't "these a".
    .filter(([left, right]) => left.toLowerCase() !== "a" || !/^[aeiou]/i.test(right))
    .filter(([, right]) => right.toLowerCase() !== "a" || isFollowedByWord)
    .filter((split) => {
      // A word one slip from a real word is a typo instead ("goin" → going, "sheelf" → shelf),
      // unless the slip is only the one-letter word: "asmall" is "a small", not "small". Two
      // common words count as the better guess over a rare word one slip away ("theroof" isn't
      // "thereof"), but not over a common one ("noboy" stays "nobody").
      const halves = split.map((part) => part.toLowerCase());
      const isSlip = (slip: string) => !halves.includes(slip);
      // A long word one slip away is what was meant even then: "aftermoon" isn't "after moon".
      const englishSlips = split.every(isCommon)
        ? allEnglishSlips.filter((slip) => slip.length >= 9)
        : allEnglishSlips;
      return !commonSlips.some(isSlip) && !englishSlips.some(isSlip);
    });
  // When it splits more than one way, the way with two common words wins, then the one with no
  // grammar slip, then the one with the longer second word: "livedin" → "lived in", not "live
  // din"; "a farmshe" → "farm she", not "farms he".
  const rank = (split: [string, string]) => {
    const text = [
      ...tokens.slice(0, position).map((token) => token.text),
      split.join(" "),
      ...tokens.slice(position + 1).map((token) => token.text),
    ].join("");
    const splitTokens = splitIntoTokens(text);
    const slips = [position, position + 2].filter(
      (at) => grammarAt(splitTokens, at) !== undefined,
    ).length;
    const rare = split.filter((part) => !isCommon(part)).length;
    return [rare, slips, -split[1].length];
  };
  return splits
    .map((split) => ({ split, rank: rank(split) }))
    .sort((a, b) => a.rank[0] - b.rank[0] || a.rank[1] - b.rank[1] || a.rank[2] - b.rank[2])[0]
    ?.split;
}

// Extra spaces inside a word (Liza): "a fa rm" is "a farm" with a stray space, so the pieces are
// joined quietly, with nothing to tap. Only when the joined word is a common word and a piece
// isn't one, or the joined word is in the spell-check list (`isEnglish`), a piece isn't a word at
// all and none is a common word ("gho sts", but not "teh cat"). Two real words stay apart: "a part" isn't "apart", "fat her" isn't "father".
export function withExtraSpacesRemoved(text: string, isEnglish: (word: string) => boolean): string {
  const tokens = splitIntoTokens(text);
  const pieces: string[] = [];
  for (let start = 0; start < tokens.length;) {
    const run = runFrom(tokens, start);
    if (run.length < 2) {
      pieces.push(tokens[start].text);
      start++;
      continue;
    }
    // The run's words, joined where that fixes them, and the spaces left between them.
    pieces.push(
      bestJoins(
        run.map((position) => tokens[position].text),
        isEnglish,
      ).join(" "),
    );
    start = run[run.length - 1] + 1;
  }
  return pieces.join("");
}

// The words from `start` on that only spaces split, the ones a stray space could have broken:
// "a fa rm". A capital past the first word is a name ("Mr Own"), so the run stops there.
function runFrom(tokens: Token[], start: number): number[] {
  if (!tokens[start].isWord) {
    return [];
  }
  const run = [start];
  for (let index = start + 1; index + 1 < tokens.length; index += 2) {
    const isOnlySpace = /^[ \t\u00a0]+$/.test(tokens[index].text);
    const next = tokens[index + 1];
    if (!isOnlySpace || !next.isWord || /^\p{Lu}/u.test(next.text)) {
      break;
    }
    run.push(index + 1);
  }
  return run;
}

// The best way to join the words of a run: the fewest broken pieces left, then the fewest
// uncommon words left, then the fewest whole words used up in a join. "the n ews" → "the news",
// not "then ews"; "c all back" → "call back", not "callback"; "f a r m" → "farm".
function bestJoins(words: string[], isEnglish: (word: string) => boolean): string[] {
  // The spell-check list takes every single letter as a word, so only "a" and "I" count.
  const isLetter = (part: string) => part.length === 1 && !/^[ai]$/i.test(part);
  const isUncommon = (part: string) => isLetter(part) || !isCommonWord(part.toLowerCase());
  const isNoWord = (part: string) => isLetter(part) || !isEnglish(part.toLowerCase());
  const canJoin = (parts: string[]) => {
    const word = parts.join("").toLowerCase();
    return (
      (isCommonWord(word) && parts.some(isUncommon)) ||
      (word.length > 3 && isEnglish(word) && parts.some(isNoWord) && parts.every(isUncommon))
    );
  };
  type Cost = [number, number, number];
  const better = (a: Cost, b: Cost) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
  // best[end]: the cheapest way to show the first `end` words.
  const best: { cost: Cost; shown: string[] }[] = [{ cost: [0, 0, 0], shown: [] }];
  for (let end = 1; end <= words.length; end++) {
    const word = words[end - 1];
    const before = best[end - 1];
    let choice = {
      cost: [
        before.cost[0] + (isNoWord(word) ? 1 : 0),
        before.cost[1] + (isUncommon(word) ? 1 : 0),
        before.cost[2],
      ] as Cost,
      shown: [...before.shown, word],
    };
    for (let start = Math.max(0, end - 5); start < end - 1; start++) {
      const parts = words.slice(start, end);
      if (!canJoin(parts)) {
        continue;
      }
      const used = parts.filter((part) => !isUncommon(part)).length;
      const cost: Cost = [best[start].cost[0], best[start].cost[1], best[start].cost[2] + used];
      if (better(cost, choice.cost) < 0) {
        choice = { cost, shown: [...best[start].shown, parts.join("")] };
      }
    }
    best.push(choice);
  }
  return best[words.length].shown;
}
