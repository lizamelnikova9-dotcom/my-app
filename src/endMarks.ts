// The mark a sentence ends with when the reader left it out (Liza: "?", "!" and "..." when the
// sentence shows they belong): "Do you believe in ghosts?", "What a beautiful day!", "I wanted
// to tell you, but...". Otherwise a period: "Shut the door" may be calm or shouted.

import { isDescribingWord } from "./suggestions";
import type { Token } from "./text";

export type EndMark = "." | "?" | "!" | "...";

export function endMarkFor(tokens: Token[]): EndMark {
  const words = wordsOf(tokens);
  // A saying wins over a word that looks unfinished: "Oh my!", not "Oh my...".
  if (isFeelingOrCall(words)) {
    return "!";
  }
  if (stopsInTheMiddle(words)) {
    return "...";
  }
  if (isExclamation(words)) {
    return "!";
  }
  return isQuestion(tokens) ? "?" : ".";
}

function wordsOf(tokens: Token[]): string[] {
  return tokens
    .filter((token) => token.isWord)
    .map((token) => token.text.toLowerCase().replace("’", "'"));
}

// A sentence that stops on a joining word or an article: "I wanted to tell you, but", "She opened
// the", or that is only a pause: "Well", "Hmm". Not "I think so" or "the house I live in", which
// are whole.
const UNFINISHED_ENDS = new Set(
  "and but or because if although though unless the a an my your their our".split(" "),
);
const PAUSES = new Set(["well", "um", "uh", "hmm", "hm", "er", "erm"]);

function stopsInTheMiddle(words: string[]): boolean {
  const last = words.at(-1) ?? "";
  return (
    (words.length > 1 && UNFINISHED_ENDS.has(last)) || (words.length === 1 && PAUSES.has(last))
  );
}

// Strong feeling or a warning in the words themselves: "What a day", "What lovely flowers you
// have", "How kind you are", "Wow, that's big", "Oh no", "Look out", "Well done".
const FEELING_WORDS = new Set(
  "wow ouch oops hooray hurray yay ugh yuck bravo phew whoa congratulations alas ow".split(" "),
);
const OH_WHAT = new Set(["no", "my", "dear", "god", "wow"]);
const CALLS = new Set([
  "help",
  "help me",
  "look out",
  "watch out",
  "hurry up",
  "be careful",
  "well done",
  "good job",
  "good luck",
  "happy birthday",
  "merry christmas",
  "happy new year",
  "thank goodness",
  "thank god",
  "stop it",
  "get out",
]);

function isFeelingOrCall(words: string[]): boolean {
  const [first = "", second = ""] = words;
  return (
    FEELING_WORDS.has(first) ||
    (first === "oh" && OH_WHAT.has(second)) ||
    CALLS.has(words.join(" "))
  );
}

function isExclamation(words: string[]): boolean {
  const [first = "", second = ""] = words;
  // "What a day", "What lovely flowers you have", "How kind you are"; but "What new books do you
  // have" and "How old are you" ask, with the helper before the person.
  const asks = words.some(
    (word, index) => QUESTION_HELPERS.has(word) && SOMEONE.has(words[index + 1] ?? ""),
  );
  const isWhatA = first === "what" && (second === "a" || second === "an");
  const isWhatOrHowSuch =
    (first === "what" || first === "how") &&
    !["many", "much", "long", "often", "far", "old"].includes(second) &&
    isDescribingWord(second);
  return (isWhatA || isWhatOrHowSuch) && !asks;
}

const QUESTION_WORDS = new Set([
  "where",
  "when",
  "why",
  "who",
  "whom",
  "whose",
  "which",
  "what",
  "how",
]);
// Words that start a question when someone comes right after: "Do you", "Can she", "Isn't it".
const QUESTION_HELPERS = new Set(
  (
    "do does did is are was were am can could will would should shall may might must have has " +
    "had don't doesn't didn't isn't aren't wasn't weren't can't couldn't won't wouldn't " +
    "shouldn't haven't hasn't"
  ).split(" "),
);
const ANYONE = [
  ...["anyone", "anybody", "everyone", "everybody", "someone", "somebody", "nobody"],
  ...["everything", "anything", "something", "nothing"],
];
const SOMEONE = new Set([
  ...["i", "you", "he", "she", "we", "they", "it", "there", "this", "that"],
  ...ANYONE,
]);

// "Where do you live", "What's going on", "Do you know him", "Is it true"; not "What a day",
// "Do it now", or "When the rain stops, we go" (a "when" that isn't asking). The question can
// come after a comma: "By the way, where is my book". A new statement after the last comma
// decides instead: "Can you believe it, she said yes".
export function isQuestion(tokens: Token[]): boolean {
  // After "nor" or "neither", a helper before the person is a statement: "nor, when we attempt
  // to describe it, will we begin quarrelling", "Neither do I" (Pride and Prejudice, 2026-11-27).
  if (tokens.some((token) => /^(nor|neither)$/i.test(token.text))) {
    return false;
  }
  const lastComma = tokens.map((token) => token.text.includes(",")).lastIndexOf(true);
  const lastPart = tokens.slice(lastComma + 1);
  const firstOfLast = lastPart.find((token) => token.isWord)?.text.toLowerCase() ?? "";
  if (lastComma >= 0 && LAST_PART_STATEMENTS.has(firstOfLast)) {
    return startsAQuestion(lastPart);
  }
  return [tokens, lastPart].some(startsAQuestion);
}

const SUBJECTS = new Set(["i", "you", "he", "she", "we", "they"]);
// A last part that starts like this is a statement: "Did he leave or not, nobody knows", "Will
// you or won't you, it's your choice".
const LAST_PART_STATEMENTS = new Set([...SUBJECTS, ...ANYONE, "it", "it's", "it’s"]);
// After "when", "where", "what": the start of a statement ("When the rain stops", "Where there is
// smoke", "What he said").
const STATEMENT_STARTS = new Set([
  ...SUBJECTS,
  ..."it there the a an my his her its our their your this that these those".split(" "),
]);

const THING_STARTS = new Set(
  "the a an my your his her our their this that these those some any".split(" "),
);

function startsAQuestion(tokens: Token[]): boolean {
  const [first = "", second = "", third = ""] = tokens
    .filter((token) => token.isWord)
    .map((token) => token.text.toLowerCase().replace("’", "'"));
  const questionWord = first.replace(/'(s|re|ll|d)$/, "");
  if (QUESTION_WORDS.has(questionWord)) {
    if (questionWord !== first || QUESTION_HELPERS.has(second)) {
      return true; // "Where's my pen", "Where do you live"
    }
    if (STATEMENT_STARTS.has(second)) {
      return false;
    }
    // "How many apples", "Who knows", "What happened", "What time is it", "How old are you".
    // "How many", "How come you left", "Why not".
    const isHowMuch = first === "how" && ["many", "much", "come"].includes(second);
    const isWhyNot = first === "why" && second === "not";
    return (
      isHowMuch || isWhyNot || first === "who" || first === "what" || QUESTION_HELPERS.has(third)
    );
  }
  // "Do it now" and "Do this" are asking someone to do something.
  const isDoThing = first === "do" && ["it", "this", "that"].includes(second);
  // "Is the shop open", "Can a cat swim"; but "Do the dishes" and "Have a nice day" are asking
  // someone to do something.
  const isAboutAThing = THING_STARTS.has(second) && !["do", "have", "don't"].includes(first);
  return QUESTION_HELPERS.has(first) && (SOMEONE.has(second) || isAboutAThing) && !isDoThing;
}
