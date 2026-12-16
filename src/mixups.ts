// Common mix-ups of real words: "go form here", "Their is a dog", "I can here you". A spell check
// can't see these, since each word is spelled right, so each mix-up has a rule about the words
// around it, and the word is only flagged when the sentence shows it's the wrong one.

import { isOnlyPastForm } from "./grammar";
import type { Token } from "./text";
import { DICTIONARY, IRREGULAR_FORMS, isAdjective, lookUpWord, SECTIONS } from "./words";

interface Neighbors {
  before: string | undefined; // the word right before, lowercase
  after: string | undefined; // the word right after
  afterThat: string | undefined; // the word after that
  thirdAfter: string | undefined; // the word after `afterThat`
  at: number; // where the word is in `words`
  nextMark: string; // a mark right after the word, like a quote, or ""
  beforeThat: string | undefined; // the word before `before`
  words: string[]; // every word in the sentence, lowercase, for clues about its meaning
  isFirst: boolean;
}

interface Mixup {
  wrong: string;
  right: string;
  when: (neighbors: Neighbors) => boolean;
}

const DETERMINERS = new Set([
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
  "every",
]);
const OBJECTS = new Set(["me", "you", "him", "her", "it", "us", "them", "that", "this"]);
const BE_AND_HELPERS = new Set([
  "is",
  "are",
  "was",
  "were",
  "will",
  "would",
  "has",
  "have",
  "had",
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  "can",
  "could",
  "do",
  "does",
  "did",
  "should",
  "must",
  "may",
  "might",
]);
const COMPARATIVES = new Set(["more", "less", "rather", "other", "better", "worse", "fewer"]);
// Words that can follow "you're" or "it's" although they're also things: "You're home!"
const NOT_A_THING_HERE = new Set([
  "home",
  "here",
  "there",
  "right",
  "wrong",
  "late",
  "early",
  "back",
  "fine",
  "time",
  "me",
  "okay",
  "all",
  "over",
  "done",
  "free",
  "kind",
]);

const isThing = (word: string | undefined) => {
  if (word === undefined || NOT_A_THING_HERE.has(word)) {
    return false;
  }
  const meanings = lookUpWord(word);
  const base = word.replace(/s$/, "");
  const section = SECTIONS.get(word) ?? SECTIONS.get(base);
  return section === "nouns" && meanings !== undefined && !isAdjective(meanings);
};
const isDescribing = (word: string | undefined) => {
  const meanings = word === undefined ? undefined : DICTIONARY.get(word);
  return (
    meanings !== undefined && (SECTIONS.get(word!) === "describing words" || isAdjective(meanings))
  );
};
const isIngVerb = (word: string | undefined) =>
  word !== undefined && word.length > 4 && word.endsWith("ing") && lookUpWord(word) !== undefined;
const isBaseVerb = (word: string | undefined) =>
  word !== undefined && SECTIONS.get(word) === "verbs";
// "bigger", "taller", "happier": a describing word with -er.
const isComparative = (word: string | undefined) => {
  if (word === undefined) {
    return false;
  }
  if (COMPARATIVES.has(word)) {
    return true;
  }
  const stems = [
    word.replace(/ier$/, "y"),
    word.replace(/er$/, ""),
    word.replace(/er$/, "e"),
    word.replace(/([^aeiou])\1er$/, "$1"),
  ];
  return word.endsWith("er") && stems.some((stem) => SECTIONS.get(stem) === "describing words");
};
// Nothing comes after, or only the end of the sentence: "It's to hot."
const endsHere = (word: string | undefined) => word === undefined;

// Words after which a new part of the sentence starts, so "it's", "you're" or "they're" can come
// next: "and its raining", "I think your going". After "of", "had" or "use" it's whose thing it
// is: "of its failing", "had its full effect", "no use their putting" (found in Alice).
const STARTS_A_PART = new Set(
  (
    "and but so because that if when while said says think thought know knew hope guess now then " +
    "oh well yes no maybe"
  ).split(" "),
);
const startsAPart = ({ before, isFirst }: Neighbors) =>
  isFirst || before === undefined || STARTS_A_PART.has(before);
// A thing, also as a plural the word list doesn't have: "heroes", "children", "melons".
const isThingOrPlural = (word: string | undefined) =>
  word !== undefined &&
  (isThing(word) ||
    isThing(word.replace(/es$/, "")) ||
    ["children", "men", "women", "people", "feet", "teeth", "mice"].includes(word));
// After "its" or "your", a describing word with nothing that is a thing after it: "its cold",
// "your happy", but not "your own selfishness" (a word the list doesn't know may be the thing).
// Past several describing words and "and": "Its dark brown curls", "its bright and harmless
// mirth" have a thing after them (A Christmas Carol, 2026-11-26).
const describesWithNoThing = ({ after, words, at }: Neighbors) => {
  if (!isDescribing(after) || ["own", "other", "only"].includes(after!) || couldBeThing(after)) {
    return false;
  }
  let index = at + 2;
  while (index < words.length && (isDescribing(words[index]) || words[index] === "and")) {
    index++;
  }
  const next = words[index];
  return next === undefined || (lookUpWord(next) !== undefined && !couldBeThing(next));
};
// A word that is a thing in at least one meaning: "touch", "cousin", "four".
const couldBeThing = (word: string | undefined) =>
  word !== undefined &&
  (isThingOrPlural(word) ||
    (lookUpWord(word) ?? []).some((meaning) => meaning.partOfSpeech === "noun") ||
    // "cousin" is in the things, though its Russian starts like a describing word.
    SECTIONS.get(word) === "nouns" ||
    /^(one|two|three|four|five|six|seven|eight|nine|ten)$/.test(word));

// "your coming… is", "for your being amiable", "their not marrying": an -ing after "your",
// "their" or "its" is a thing (a gerund) unless the part starts with it and no other verb comes
// after, as in "Your going home?" (found in Pride and Prejudice, 2026-11-26).
const isGerund = (neighbors: Neighbors) => {
  const { after, afterThat, words, at } = neighbors;
  const ing = after === "not" ? afterThat : after;
  if (!isIngVerb(ing)) {
    return false;
  }
  const verbLater = words
    .slice(at + (after === "not" ? 3 : 2))
    .some(
      (other) =>
        BE_AND_HELPERS.has(other) ||
        /n't$/.test(other) ||
        (isAction(other) && /(s|ed)$/.test(other) && !isThingOrPlural(other)),
    );
  // "their meeting, their conversation, and their parting": a list of things.
  const isList = words.slice(0, at).includes(words[at]);
  return !startsAPart(neighbors) || verbLater || isList;
};
const contractionWithIng = (neighbors: Neighbors) => {
  // "Your not ready", "Their not here": "not" without an -ing after it is always "you're not".
  if (neighbors.after === "not" && !isIngVerb(neighbors.afterThat)) {
    return true;
  }
  const ing = neighbors.after === "not" ? neighbors.afterThat : neighbors.after;
  return isIngVerb(ing) && !isThing(ing) && !isGerund(neighbors);
};

// Words before "there" that show it's the place: "went there", "over there", "is there".
const THERE_PLACES = new Set([
  "over",
  "out",
  "in",
  "from",
  "up",
  "down",
  "back",
  "go",
  "went",
  "get",
  "got",
  "is",
  "come",
  "came",
  "live",
  "lived",
  "stay",
  "stayed",
  "sit",
  "sat",
  "stand",
  "stood",
  "be",
  "been",
  "left",
]);
// Words before "here" that show it means "hear": "I can here", "to here".
const CAN_HEAR = new Set([
  "can",
  "can't",
  "cannot",
  "could",
  "couldn't",
  "will",
  "won't",
  "to",
  "did",
  "didn't",
  "do",
  "don't",
  "i",
  "you",
  "we",
  "they",
]);
const SOUNDS = new Set([
  "something",
  "anything",
  "nothing",
  "music",
  "voices",
  "noise",
  "footsteps",
]);
// Words before "hear" that show it means "here": "come hear", "over hear", "right hear".
const BEFORE_HERE = new Set([
  "come",
  "came",
  "coming",
  "over",
  "from",
  "live",
  "lived",
  "stay",
  "stayed",
  "sit",
  "stand",
  "is",
  "are",
  "was",
  "were",
  "right",
  "get",
  "got",
  "in",
  "out",
]);
// "her" right after these, at the end, can only be "here": "Come her." "I want to go her."
const GO = new Set(["go", "goes", "going", "went", "gone"]);
const COME_OR_GO = new Set([...GO, "come", "comes", "coming", "came"]);
// Words that can follow "here" at the end: "Come here now", "She came here yesterday".
const AFTER_HERE = new Set([
  "now",
  "again",
  "soon",
  "today",
  "tomorrow",
  "yesterday",
  "tonight",
  "quickly",
  "please",
]);
// Words before "quiet" at the end of a sentence: "She is quiet.", "keep quiet", "shy and quiet".
const BEFORE_QUIET = new Set([
  "be",
  "is",
  "was",
  "are",
  "were",
  "am",
  "been",
  "being",
  "it's",
  "he's",
  "she's",
  "that's",
  "i'm",
  "you're",
  "we're",
  "they're",
  "keep",
  "kept",
  "stay",
  "stayed",
  "seem",
  "seems",
  "seemed",
  "become",
  "became",
  "get",
  "got",
  "go",
  "went",
  "fell",
  "look",
  "looked",
  "sound",
  "sounds",
  "remain",
  "remained",
  "very",
  "so",
  "too",
  "and",
]);
const ASK_OR_KNOW = new Set(
  "know knows knew ask asks asked see sees saw wonder wondered check tell me him her us them sure".split(
    " ",
  ),
);
// After "to" these are right as they are: "to either", "to yours", "to advantage", "to which"
// (Pride and Prejudice, 2026-11-26).
const NOT_TOO = new Set(
  "either neither yours mine hers ours theirs which whom whose advantage".split(" "),
);
// Moving verbs that go with "off" only before a place you get off: "went of the bus" → "off".
const MOVE_OFF_VERBS = new Set(
  (
    "go goes going went get gets getting got jump jumps jumped jumping step steps stepped " +
    "climb climbs climbed run ran fall fell slip slipped slid roll rolled"
  ).split(" "),
);
const GET_OFF_PLACES = new Set(
  (
    "bus train plane boat ship car bike bicycle horse bed chair sofa couch stage roof wall " +
    "bridge table ladder cliff tram subway metro taxi path road track grass"
  ).split(" "),
);
// What you get on and off, so "go off the bus" is "get off" (2026-11-17).
const RIDDEN = new Set(
  "bus train plane boat ship ferry bike bicycle motorbike horse tram subway metro taxi".split(" "),
);
// Verbs that go with "off": "turn of the light" → "turn off".
const OFF_VERBS = new Set([
  "turn",
  "turned",
  "turning",
  "take",
  "took",
  "taken",
  "taking",
  "switch",
  "switched",
  "fell",
  "fall",
  "falling",
  "jump",
  "jumped",
  "get",
  "got",
  "getting",
  "put",
  "wipe",
  "wiped",
]);

// Whether any meaning of a word describes something: "close" is "закрыть" but also "близкий".
export const canDescribe = (word: string | undefined) =>
  (DICTIONARY.get(word ?? "") ?? []).some((meaning) =>
    /(ый|ий|ой|о)$/.test(meaning.russian.split(/[ ,(]/)[0]),
  );
// "wagged", "lost", "on", "of": words before "it's tail" that show it means "its tail".
const PREPOSITIONS = new Set(["in", "on", "of", "with", "for", "from", "by", "at", "into", "onto"]);
const isPastOrPreposition = (word: string | undefined) =>
  word !== undefined &&
  (PREPOSITIONS.has(word) || (word.length > 4 && word.endsWith("ed")) || IRREGULAR_FORMS.has(word));
// What can follow "we were": "we were happy", "we were going", "we were not".
const AFTER_WERE = new Set([
  "not",
  "so",
  "very",
  "all",
  "both",
  "together",
  "here",
  "there",
  "home",
  "late",
  "in",
  "at",
  "on",
]);

// "came", "barked", "is": a word that shows an action, so a thing can come right before it.
const isAction = (word: string | undefined) => {
  if (word === undefined || isThing(word)) {
    return false;
  }
  return (
    BE_AND_HELPERS.has(word) ||
    isBaseVerb(word) ||
    isBaseVerb(word.replace(/s$/, "")) ||
    isBaseVerb(word.replace(/ed$/, "")) ||
    isBaseVerb(word.replace(/d$/, "")) ||
    SECTIONS.get(IRREGULAR_FORMS.get(word) ?? "") === "verbs" ||
    // "barked", "stopped": a past form, even when the word list calls "bark" a thing.
    (word.length > 4 && word.endsWith("ed") && !isDescribing(word))
  );
};
const PERSONS = new Set(["i", "he", "she", "we", "they"]);
// "dogs" is many dogs, but "bus" and "glass" are one thing.
const isPlural = (word: string) =>
  word.endsWith("s") && !word.endsWith("ss") && isThing(word.slice(0, -1));
// Words that come before "of" for a part of something: "one of the best", "a cup of tea".
const PART_OF = new Set([
  "one",
  "some",
  "many",
  "most",
  "all",
  "each",
  "none",
  "both",
  "lot",
  "kind",
  "part",
  "because",
  "instead",
  "cup",
  "piece",
  "glass",
  "full",
  "out",
]);
// A typo that makes another real word, "he" for "the": the words after it show it's wrong.
const typoForThe = ({ before, after, afterThat, isFirst }: Neighbors) =>
  // "hers she thought was still worse": a whose-word standing alone (Pride and Prejudice).
  !["hers", "his", "mine", "yours", "ours", "theirs"].includes(before ?? "") &&
  // "He police came", "they old man left": a thing, then an action.
  // ("bus" is one thing; "dogs" would be "the dogs" or "they", so plurals are left alone.)
  ((isThing(after) && isAction(afterThat) && !isPlural(after!)) ||
    (isDescribing(after) && isThing(afterThat) && !BE_AND_HELPERS.has(before ?? "")) ||
    // "I went to he store": after a word like "to" or "in", a thing. Not "for she thought": "for"
    // can mean "because".
    (!isFirst &&
      PREPOSITIONS_AND_TO.has(before ?? "") &&
      isThing(after) &&
      !(before === "for" && (IRREGULAR_FORMS.has(after!) || after!.endsWith("ed")))));
const PREPOSITIONS_AND_TO = new Set([
  "to",
  "in",
  "on",
  "at",
  "from",
  "into",
  "with",
  "for",
  "by",
  "under",
  "near",
]);

// Words that show "form" or "farm" is an action here: "They form a line", "to farm the land".
const BEFORE_AN_ACTION = new Set([
  ...PERSONS,
  "you",
  "to",
  "will",
  "would",
  "can",
  "could",
  "should",
  "must",
  "might",
  "may",
]);
// "from" fits here: "a letter from my mom", "came from the city", "away from me".
const fromBelongs = ({ before, after }: Neighbors) =>
  // "and form her own judgment", "to form": the action "form" (Pride and Prejudice).
  !["and", "to", "will", "can", "would", "could", "should", "must", "not", "did", "may"].includes(
    before ?? "",
  ) &&
  !DETERMINERS.has(before ?? "") &&
  !BEFORE_AN_ACTION.has(before ?? "") &&
  !["fill", "out", "in", "true", "human"].includes(before ?? "") &&
  (["here", "there", "home"].includes(after ?? "") ||
    DETERMINERS.has(after ?? "") ||
    OBJECTS.has(after ?? ""));
// Only a thing can stand here: "a ___", "the ___", "a big ___". Not after "that", "this", "her"
// or "his", which also stand alone: "Is that from your mom?", "I got her from school".
const BEFORE_A_THING = new Set(["a", "an", "the", "my", "your", "our", "their", "every"]);
const thingBelongs = ({ before, beforeThat }: Neighbors) =>
  BEFORE_A_THING.has(before ?? "") ||
  (isDescribing(before) && BEFORE_A_THING.has(beforeThat ?? ""));
// For "farm" and "form", already things, "his" and "her" also show a thing: "sold his farm".
const isOwnedThing = (neighbors: Neighbors) =>
  thingBelongs(neighbors) || ["his", "her", "its"].includes(neighbors.before ?? "");
// Words that show the thing is a paper to fill in, not a farm: "fill out the form".
const FORM_CLUES = new Set([
  "fill",
  "filled",
  "fills",
  "filling",
  "sign",
  "signed",
  "complete",
  "completed",
  "application",
  "paper",
  "papers",
  "name",
  "address",
  "online",
  "print",
  "printed",
  "submit",
  "submitted",
  "questions",
]);

// Words that show the thing is a farm, not a paper: "a farm with cows".
const FARM_CLUES = new Set([
  "cow",
  "cows",
  "pig",
  "pigs",
  "chicken",
  "chickens",
  "horse",
  "horses",
  "sheep",
  "goat",
  "goats",
  "animal",
  "animals",
  "tractor",
  "barn",
  "crops",
  "hay",
  "farmer",
]);
const hasClue = (clues: Set<string>, { words }: Neighbors) => words.some((w) => clues.has(w));

// Words before "to" when it starts an action, "want to go", "I'd love to.": then the "to" is right.
const TO_AN_ACTION = new Set(
  (
    "want wants wanted need needs needed like likes liked love loves loved have has had going " +
    "try tries tried hope hopes hoped plan plans planned would ought able supposed used mean " +
    "meant decided forgot remember got came come"
  ).split(" "),
);
const ASKS_OR_POINTS_BACK = new Set(
  "what who whom which where when why how whose that whatever wherever".split(" "),
);

// "I want to go to.", "I like your house to." → "too" (2026-11-17). A sentence can end with "to"
// when it points back to someone or something: "the man I spoke to", "Where did you go to?",
// "nobody to talk to", "I'd love to." So only when the sentence starts with a person, has no
// question or pointing-back word and no second person, and every other "to" starts an action.
function endsWithAlsoTo(before: string | undefined, after: string | undefined, words: string[]) {
  if (!endsHere(after) || words.at(-1) !== "to" || before === undefined) {
    return false;
  }
  const middle = words.slice(1, -1);
  const otherToStartsAnAction = middle.every(
    (word, index) => word !== "to" || TO_AN_ACTION.has(words[index]),
  );
  return (
    PERSONS.has(words[0]) &&
    !TO_AN_ACTION.has(before) &&
    !words.some((word) => ASKS_OR_POINTS_BACK.has(word)) &&
    !middle.some((word) => PERSONS.has(word) || word === "you") &&
    otherToStartsAnAction
  );
}

const MIXUPS: Mixup[] = [
  // "go form here", "a letter form my mom", but not "fill out the form", "They form a line."
  { wrong: "form", right: "from", when: (neighbors) => fromBelongs(neighbors) },
  // "a letter farm my mom", "came farm the city", but not "They farm the land."
  { wrong: "farm", right: "from", when: (neighbors) => fromBelongs(neighbors) },
  // "fill out the farm", "Sign the farm": the words say it's a paper, and nothing says farm.
  {
    wrong: "farm",
    right: "form",
    when: (neighbors) =>
      isOwnedThing(neighbors) && hasClue(FORM_CLUES, neighbors) && !hasClue(FARM_CLUES, neighbors),
  },
  // "a form with cows", "pigs on the form", but not "What form of animal is this?"
  {
    wrong: "form",
    right: "farm",
    when: (neighbors) =>
      isOwnedThing(neighbors) &&
      neighbors.after !== "of" &&
      hasClue(FARM_CLUES, neighbors) &&
      !hasClue(FORM_CLUES, neighbors),
  },
  // "fill out the from", "Sign your from": a thing belongs there, and the words say it's a form.
  {
    wrong: "from",
    right: "form",
    when: (neighbors) => thingBelongs(neighbors) && hasClue(FORM_CLUES, neighbors),
  },
  // "She works on a from", "The from was big": a thing, and a farm when nothing says form.
  { wrong: "from", right: "farm", when: (neighbors) => thingBelongs(neighbors) },
  {
    // "Their is a dog", "over their."
    wrong: "their",
    right: "there",
    // Not "their “regalia”" (a quote) or "their can of grog" (a can).
    when: ({ after, afterThat, nextMark }) =>
      (BE_AND_HELPERS.has(after ?? "") && afterThat !== "of") ||
      (endsHere(after) && !/^["“‘']/.test(nextMark)),
  },
  // "their going home", but not "no use their putting", "for fear of their hearing her"
  {
    wrong: "their",
    right: "they're",
    when: (neighbors) => contractionWithIng(neighbors),
  },
  {
    // "I saw there dog", but not "I went there yesterday", "Is there milk?"
    wrong: "there",
    right: "their",
    when: ({ before, after }) =>
      isThing(after) && !BE_AND_HELPERS.has(before ?? "") && !THERE_PLACES.has(before ?? ""),
  },
  {
    // "I can here you", but not "Come here", "I live here"
    wrong: "here",
    right: "hear",
    when: ({ before, after }) =>
      CAN_HEAR.has(before ?? "") &&
      (OBJECTS.has(after ?? "") || DETERMINERS.has(after ?? "") || SOUNDS.has(after ?? "")),
  },
  // "Come hear", "right hear"
  { wrong: "hear", right: "here", when: ({ before }) => BEFORE_HERE.has(before ?? "") },
  {
    // "Come her.", "I want to go from her." (Liza), but not "The letter came from her",
    // "Get away from her", "Come with her", "Let her go"
    wrong: "her",
    right: "here",
    when: ({ before, beforeThat, after }) =>
      (after === undefined || AFTER_HERE.has(after)) &&
      (COME_OR_GO.has(before ?? "") ||
        (["from", "form"].includes(before ?? "") && GO.has(beforeThat ?? ""))),
  },
  {
    // "bigger then me", but not "He was taller then." (at that time)
    wrong: "then",
    right: "than",
    when: ({ before, after }) => isComparative(before) && after !== undefined,
  },
  {
    // "And than he left", "Than we went home"
    wrong: "than",
    right: "then",
    when: ({ before, isFirst }) =>
      isFirst || ["and", "but", "just", "since", "until", "back"].includes(before ?? ""),
  },
  {
    // "your welcome", "your going", "your happy", but not "your new car", "sense in your
    // knocking", "for your interesting story"
    wrong: "your",
    right: "you're",
    when: (neighbors) =>
      ["welcome", "so", "too", "always", "never"].includes(neighbors.after ?? "") ||
      // "your very confidence" is a thing.
      // "you're very happy", but "your very confidence" is a thing.
      (neighbors.after === "very" && isDescribing(neighbors.afterThat)) ||
      contractionWithIng(neighbors) ||
      (describesWithNoThing(neighbors) && !isThing(neighbors.after) && startsAPart(neighbors)),
  },
  {
    // "you're car", but not "You're home!", "you're friends with him"
    wrong: "you're",
    right: "your",
    when: ({ after }) => isThing(after) && !after!.endsWith("s"),
  },
  {
    // "its raining", "its a dog", but not "its tail", "had its full effect", "of its failing"
    wrong: "its",
    right: "it's",
    when: (neighbors) =>
      ["a", "an", "the", "not", "so", "very", "too", "been", "time", "true", "okay", "ok"].includes(
        neighbors.after ?? "",
      ) ||
      contractionWithIng(neighbors) ||
      (describesWithNoThing(neighbors) && !isThing(neighbors.after) && startsAPart(neighbors)),
  },
  {
    // "wagged it's tail", "on it's back", but not "I think it's water"
    wrong: "it's",
    right: "its",
    when: ({ before, after }) => isThing(after) && isPastOrPreposition(before),
  },
  {
    // "I want too go", "too the store", but not "too close", "too clean"
    wrong: "too",
    right: "to",
    when: ({ after }) => (isBaseVerb(after) && !canDescribe(after)) || DETERMINERS.has(after ?? ""),
  },
  {
    // "it's to hot", "to much", "Me to!", but not "I'd love to.", "from bad to worse", "from one
    // minute to another", "whenever he wants me to"
    wrong: "to",
    right: "too",
    when: ({ before, beforeThat, after, afterThat, words }) =>
      // "different to mine" is British English (2026-11-26).
      !["different", "similar", "next", "close", "due", "equal", "opposite"].includes(
        before ?? "",
      ) &&
      ((endsHere(after) && before === "me" && beforeThat === undefined) ||
        endsWithAlsoTo(before, after, words) ||
        (["late", "early", "fast", "slow", "far"].includes(after ?? "") &&
          !NOT_TOO.has(afterThat ?? "")) ||
        // "to much conversation": "much" before a thing is "to" + much (Pride and Prejudice).
        (after === "much" &&
          (afterThat === undefined || ["for", "to", "of", "now"].includes(afterThat))) ||
        (isDescribing(after) &&
          !isThing(after) &&
          !isComparative(after) &&
          !["another", "other", "one", "each"].includes(after ?? "") &&
          !NOT_TOO.has(after ?? "") &&
          endsHere(afterThat))),
  },
  {
    // "turn of the light", but not "a drop of water", "a set of keys", "a sudden falling of his
    // mercury" (a thing, after "a" and a describing word)
    wrong: "of",
    right: "off",
    when: ({ before, beforeThat, after, afterThat }) =>
      (OFF_VERBS.has(before ?? "") &&
        !DETERMINERS.has(beforeThat ?? "") &&
        !isDescribing(beforeThat) &&
        // "a nobler fall of ground" (Pride and Prejudice).
        !/er$/.test(beforeThat ?? "")) ||
      // "went of the bus", "jumped of the roof", but not "went of his own accord" (2026-11-17)
      (MOVE_OFF_VERBS.has(before ?? "") &&
        DETERMINERS.has(after ?? "") &&
        GET_OFF_PLACES.has(afterThat ?? "")),
  },
  // "He go off the bus" → "gets off": English gets off a bus, a train or a horse (Liza,
  // 2026-11-17). One fix for both slips, so "go" gets no grammar box too. Not "the alarm went
  // off", "went off to school", "the car went off the road".
  {
    // "He go off the bus": after he, she or it, "gets"; first, so it wins over "get" below.
    wrong: "go",
    right: "gets",
    when: ({ before, after, afterThat, thirdAfter }) =>
      ["he", "she", "it"].includes(before ?? "") &&
      after === "off" &&
      DETERMINERS.has(afterThat ?? "") &&
      RIDDEN.has(thirdAfter ?? ""),
  },
  ...(
    [
      ["go", "get"],
      ["goes", "gets"],
      ["went", "got"],
      ["gone", "got"],
      ["going", "getting"],
    ] as const
  ).map(([wrong, right]) => ({
    wrong,
    right,
    when: ({ after, afterThat, thirdAfter }: Neighbors) =>
      after === "off" && DETERMINERS.has(afterThat ?? "") && RIDDEN.has(thirdAfter ?? ""),
  })),
  // "I could of won"
  {
    wrong: "of",
    right: "have",
    // Not "with all his might of wonder": there "might" is a thing (A Christmas Carol).
    when: ({ before, beforeThat }) =>
      ["could", "would", "should", "must", "might"].includes(before ?? "") &&
      !DETERMINERS.has(beforeThat ?? ""),
  },
  {
    // "Were are you?", but not "Were you there?"
    wrong: "were",
    right: "where",
    when: ({ after }) =>
      ["are", "is", "was", "do", "does", "did", "can", "have", "has"].includes(after ?? ""),
  },
  {
    // "we where happy", but not "I'll show you where he is"
    wrong: "where",
    right: "were",
    when: ({ before, after }) =>
      ["we", "they", "you"].includes(before ?? "") &&
      (isDescribing(after) || isIngVerb(after) || AFTER_WERE.has(after ?? "")),
  },
  { wrong: "he", right: "the", when: typoForThe },
  { wrong: "she", right: "the", when: typoForThe },
  { wrong: "they", right: "the", when: typoForThe },
  {
    // "Yesterday the went home", "The is my brother", but not "the will of the people", "the
    // standing congregation", "the hurt finger", "the leaves and grasses", "the group loitered"
    wrong: "the",
    right: "he",
    when: ({ before, after, afterThat }) =>
      after !== undefined &&
      !after.endsWith("ing") &&
      afterThat !== undefined &&
      !["and", "or"].includes(afterThat) &&
      !isThingOrPlural(afterThat) &&
      !(isAction(afterThat) && !BE_AND_HELPERS.has(after)) &&
      // "sat on the met": after "on" or "in", "the" is right and the next word is the typo.
      !PREPOSITIONS_AND_TO.has(before ?? "") &&
      before !== "of" &&
      !["will", "can", "must", "do", "have", "saw", "left", "found", "rose", "felt"].includes(
        after,
      ) &&
      !isThing(after) &&
      !isDescribing(after) &&
      // Not "the set to", "the chosen partner", "the run of", "the lost lads" (four books,
      // 2026-11-26): only a helper or a past that is only a past, and no plural after it.
      !/s$/.test(afterThat) &&
      (BE_AND_HELPERS.has(after) || isOnlyPastForm(after)),
  },
  {
    // "one if the best", "a cup if tea", but not "even if the rain stops", "because if you speak"
    wrong: "if",
    right: "of",
    when: ({ before, after, afterThat }) =>
      // "because if it were to get round" (Pride and Prejudice, 2026-11-26).
      !["because", "even", "as", "but", "and", "or", "so", "only", "that"].includes(before ?? "") &&
      PART_OF.has(before ?? "") &&
      !((PERSONS.has(after ?? "") || after === "you") && isAction(afterThat)) &&
      (DETERMINERS.has(after ?? "") || OBJECTS.has(after ?? "") || isThing(after)),
  },
  {
    // "I don't know of he comes", but not "think of you", "of them"
    wrong: "of",
    right: "if",
    // Not "my opinion of you was", "one of you would", "required of you is" (Pride and
    // Prejudice, 2026-11-26): only after asking or knowing.
    when: ({ before, after, afterThat }) =>
      ASK_OR_KNOW.has(before ?? "") &&
      ((PERSONS.has(after ?? "") && isAction(afterThat)) ||
        // "Tell me of you can come", but not "think of you" (nothing like "can" after it), or "the
        // splendor of it was" (found in Tom Sawyer)
        (after === "you" && BE_AND_HELPERS.has(afterThat ?? ""))),
  },
  {
    // "one off the best", but not "take off the coat"
    wrong: "off",
    right: "of",
    when: ({ before, after }) =>
      PART_OF.has(before ?? "") && (DETERMINERS.has(after ?? "") || OBJECTS.has(after ?? "")),
  },
  {
    // "you an me", "An then", but not "an apple" or "an book" (that one is a/an)
    wrong: "an",
    right: "and",
    when: ({ after }) =>
      [
        "i",
        "me",
        "you",
        "he",
        "she",
        "we",
        "they",
        "the",
        "then",
        "so",
        "but",
        "my",
        "your",
        "his",
        "her",
        "our",
        "their",
      ].includes(after ?? ""),
  },
  {
    // "I ate and apple", "in and hour", but not "bread and apple", "grew troubled and unhappy",
    // "messages of hope and encouragement", "boat and captain and engine-bells"
    wrong: "and",
    right: "an",
    when: ({ before, beforeThat, after, afterThat }) =>
      after !== undefined &&
      (/^[aeiou]/.test(after) || ["hour", "honest", "honour", "honor"].includes(after)) &&
      // A thing (or a word the list doesn't know, like "actress"; or a colour like "orange")
      // right after an action or a word like "for": "bought and orange", "for and hour".
      (isThing(after) ||
        (lookUpWord(after) === undefined &&
          !/(able|ible|ful|ous|ive|al|y|less|ent|ant)$/.test(after) &&
          // A word the list doesn't know may be an action too: "eat and admire". Only after a
          // clear past: "bought and orange" (Pride and Prejudice, 2026-11-26).
          (isOnlyPastForm(before ?? "") || /ed$/.test(before ?? ""))) ||
        (isDescribing(after) && isThing(after))) &&
      !isAction(after) &&
      (PREPOSITIONS_AND_TO.has(before ?? "") ||
        (isAction(before) &&
          !isDescribing(before) &&
          // A list of things: "so much love and eloquence".
          !couldBeThing(before) &&
          !["and", "of"].includes(beforeThat ?? "") &&
          !DETERMINERS.has(beforeThat ?? "") &&
          !PREPOSITIONS_AND_TO.has(beforeThat ?? "") &&
          (endsHere(afterThat) || PREPOSITIONS_AND_TO.has(afterThat ?? "")))),
  },
  {
    // "I don't no him", "I no that", but not "No, I don't", "I can't say no"
    wrong: "no",
    right: "know",
    when: ({ before, after }) =>
      (["i", "you", "we", "they", "don't", "didn't", "doesn't"].includes(before ?? "") &&
        (OBJECTS.has(after ?? "") ||
          ["what", "how", "where", "why", "who", "about", "anything", "nothing"].includes(
            after ?? "",
          ) ||
          // "don't no the answer": "no the" can't be right
          DETERMINERS.has(after ?? "") ||
          (endsHere(after) && before !== "i" && before !== "you"))) ||
      (["don't", "didn't", "doesn't"].includes(before ?? "") && endsHere(after)),
  },
  {
    // "there is know way", "know one came", but not "I know one thing"
    wrong: "know",
    right: "no",
    when: ({ before, beforeThat, after, afterThat }) =>
      ["way", "idea", "problem", "longer", "matter", "doubt"].includes(after ?? "") ||
      // "know one came", "there was know one", but not "I don't know one" (found in Alice)
      (after === "one" &&
        (before === undefined || ["is", "was", "had", "has", "there's"].includes(before))) ||
      // "lend you know money", "I have know time", but not "I know money is tight", "Do you
      // know Tom?" (2026-11-17)
      (isThingOrPlural(after) &&
        endsHere(afterThat) &&
        ((["me", "him", "her", "us", "them", "you"].includes(before ?? "") &&
          beforeThat !== undefined &&
          !BE_AND_HELPERS.has(beforeThat) &&
          !["let", "i", "we", "they", "don't", "didn't", "doesn't"].includes(beforeThat)) ||
          ["have", "has", "had", "there's"].includes(before ?? ""))),
  },
  {
    // "I now him", but not "We now have", "now it's late"
    wrong: "now",
    right: "know",
    when: ({ before, after }) =>
      PERSONS.has(before ?? "") && ["him", "her", "them", "me", "us"].includes(after ?? ""),
  },
  // "now way", "now idea"
  {
    wrong: "now",
    right: "no",
    when: ({ after }) => ["way", "idea", "problem", "longer"].includes(after ?? ""),
  },
  {
    // "it's quiet good", "quiet a lot", but not "a quiet room", "be quiet"
    wrong: "quiet",
    right: "quite",
    when: ({ before, after }) =>
      !DETERMINERS.has(before ?? "") &&
      (["a", "sure", "well", "right", "often", "a lot"].includes(after ?? "") ||
        (isDescribing(after) && !isThing(after))),
  },
  {
    // "She is quite.", "be quite!", "quite and shy", "a quite room",
    // but not "not quite", "quite good", "quite a lot", "Quite!"
    wrong: "quite",
    right: "quiet",
    when: ({ before, after }) =>
      (BEFORE_QUIET.has(before ?? "") && (endsHere(after) || after === "and" || after === "but")) ||
      (DETERMINERS.has(before ?? "") && isThing(after)),
  },
  {
    // "don't loose it", "to loose weight", but not "loose clothes"
    wrong: "loose",
    right: "lose",
    when: ({ before, after }) =>
      ["to", "will", "can", "can't", "don't", "didn't", "never", "might", "would", "not"].includes(
        before ?? "",
      ) ||
      // "he loose the key", "they loose the game" (2026-11-17)
      (PERSONS.has(before ?? "") && DETERMINERS.has(after ?? "")),
  },
  {
    // "He sad hello", "she sad that", but not "He looked sad", "I am sad to go"
    wrong: "sad",
    right: "said",
    when: ({ before, after }) =>
      (PERSONS.has(before ?? "") || before === "you") &&
      ["hello", "goodbye", "to", "that", "yes", "no", "nothing", "something", "it", "so"].includes(
        after ?? "",
      ),
  },
  {
    // "vary happy", "vary much", but not "Prices vary a lot", "Results can vary"
    wrong: "vary",
    right: "very",
    when: ({ after }) =>
      ["much", "well", "good", "many", "often", "soon", "little", "nice"].includes(after ?? "") ||
      (isDescribing(after) && !isThing(after)),
  },
  {
    // "a peace of cake", "one peace of bread", but not "the peace of the village", "peace of mind"
    wrong: "peace",
    right: "piece",
    when: ({ before, after }) =>
      after === "of" &&
      ["a", "one", "another", "each", "every", "this", "that", "big", "small", "little"].includes(
        before ?? "",
      ),
  },
  // "come wit me"
  {
    wrong: "wit",
    right: "with",
    when: ({ after }) => OBJECTS.has(after ?? "") || DETERMINERS.has(after ?? ""),
  },
];

// The word that should stand at `position` if it looks like a mix-up, or undefined.
export function mixupAt(tokens: Token[], position: number): string | undefined {
  // A title has capitals everywhere: "The Stolen Melons" (Tom Sawyer, 2026-11-26).
  const wordTokens = tokens.filter((token) => token.isWord);
  const capitals = wordTokens.filter((token) => /^\p{Lu}/u.test(token.text)).length;
  if (wordTokens.length >= 2 && capitals > wordTokens.length / 2) {
    return undefined;
  }
  const right = mixupOnce(tokens, position);
  if (right === undefined) {
    return undefined;
  }
  // A fix the word check would flag straight back is no sure fix: in "the other from her
  // toilette", "from" → farm and then "farm" → from would go round forever (2026-11-25).
  const fixed = tokens.map((token, index) =>
    index === position ? { ...token, text: right } : token,
  );
  const back = mixupOnce(fixed, position);
  return back !== undefined && back.toLowerCase() === tokens[position].text.toLowerCase()
    ? undefined
    : right;
}

function mixupOnce(tokens: Token[], position: number): string | undefined {
  const word = tokens[position].text.toLowerCase().replace(/’/g, "'");
  const candidates = MIXUPS.filter((mixup) => mixup.wrong === word);
  if (candidates.length === 0) {
    return undefined;
  }
  // Neighbors in the same part of the sentence: punctuation ends it ("go there, then…").
  const neighbor = (from: number, step: number): [string | undefined, number] => {
    for (let index = from + step; index >= 0 && index < tokens.length; index += step) {
      if (tokens[index].isWord) {
        return [tokens[index].text.toLowerCase().replace(/’/g, "'"), index];
      }
      if (tokens[index].text.trim() !== "") {
        return [undefined, -1];
      }
    }
    return [undefined, -1];
  };
  const [before, beforeIndex] = neighbor(position, -1);
  const [beforeThat] = beforeIndex === -1 ? [undefined] : neighbor(beforeIndex, -1);
  const [after, afterIndex] = neighbor(position, 1);
  const [afterThat, afterThatIndex] = afterIndex === -1 ? [undefined, -1] : neighbor(afterIndex, 1);
  const [thirdAfter] = afterThatIndex === -1 ? [undefined] : neighbor(afterThatIndex, 1);
  const isFirst = !tokens.slice(0, position).some((token) => token.isWord);
  const words = tokens
    .filter((token) => token.isWord)
    .map((token) => token.text.toLowerCase().replace(/’/g, "'"));
  const at = tokens.slice(0, position).filter((token) => token.isWord).length;
  const nextMark =
    tokens
      .slice(position + 1)
      .find((token) => token.text.trim() !== "")
      ?.text.trim() ?? "";
  const neighbors = {
    before,
    after,
    afterThat,
    thirdAfter,
    beforeThat,
    words,
    isFirst,
    at,
    nextMark: tokens[position + 1]?.isWord === false ? nextMark : "",
  };
  return candidates.find((mixup) => mixup.when(neighbors))?.right;
}
