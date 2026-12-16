// Missing commas, added quietly like the end period (Liza: the comma rules up to B2, the same
// level as the grammar). Only where the app sees a clear clue, so a correct sentence from a book
// never gets one: commas without a clue ("milk eggs and bread") or that are optional ("Of
// course I", "Then she") are left alone.

// Words that open a sentence with a comma after them (B1: "However, I left"; A1: "Yes, I do").
// Checked on Tom Sawyer and Alice: "However", "Besides", "Anyway" and "In fact" always have one.
const OPENING_WORDS = [
  ...["however", "anyway", "unfortunately", "fortunately", "luckily", "sadly", "meanwhile"],
  ...["nevertheless", "furthermore", "moreover", "consequently", "otherwise", "honestly"],
  ...["personally", "firstly", "secondly", "thirdly", "lastly", "yes", "no", "well"],
  ...["in fact", "in my opinion", "in your opinion", "on the other hand", "for example"],
  ...["for instance", "by the way", "as a result", "in addition", "first of all", "to be honest"],
  ...["in conclusion", "in other words", "besides"],
];
// What the main part starts with, so "No one came", "Well done" and "However hard he tried" stay.
const STARTS_A_PART = new Set(
  (
    "i i'm i've i'll i'd you you're you've you'll he he's she she's we we're we've they they're " +
    "they've it it's there there's that's this the a an my your his her our their its these those"
  ).split(" "),
);
// "Besides the money, he had…" means "as well as", so only a person comes after it.
const PEOPLE = new Set("i i'm you he she we they".split(" "));

// Where the comma goes after the opening word `text` starts with, or -1 if it needs none.
function openingCommaAt(text: string): number {
  const lower = text.toLowerCase().replace(/’/g, "'");
  for (const opening of OPENING_WORDS) {
    const match = new RegExp(`^(["“'‘(]*)${opening} ([\\p{L}']+)`, "u").exec(lower);
    if (match === null) {
      continue;
    }
    const next = match[2];
    const fits = opening === "besides" ? PEOPLE.has(next) : STARTS_A_PART.has(next);
    return fits ? match[1].length + opening.length : -1;
  }
  return -1;
}

// "However I left" → "However, I left", "yes I know" → "yes, I know".
export function withOpeningComma(sentence: string): string {
  const end = openingCommaAt(sentence);
  return end === -1 ? sentence : `${sentence.slice(0, end)},${sentence.slice(end)}`;
}

// Whether `text` starts a new sentence with a capital opening word (Liza: "she left However I
// left"): "However I left", "However, I left", "In fact she was right".
export function startsWithOpeningWord(text: string): boolean {
  if (!/^\p{Lu}/u.test(text)) {
    return false;
  }
  const lower = text.toLowerCase().replace(/’/g, "'");
  return (
    openingCommaAt(text) !== -1 || OPENING_WORDS.some((opening) => lower.startsWith(`${opening},`))
  );
}

// All the comma rules, one after another: "however i was tired so she left" → "however, i was
// tired, so she left".
export function withCommas(sentence: string): string {
  return [
    withOpeningComma,
    withCommaBeforeAName,
    withCommaBeforeSoOrBut,
    withCommaBeforeATag,
    withCommasAroundAQuote,
    withCommasInADate,
    withCommaBeforeWhereas,
  ].reduce((text, rule) => rule(text), sentence);
}

// Talking to someone (A1): "Thank you Tom" → "Thank you, Tom", "hi Anna" → "hi, Anna". Only after
// a greeting, since "Tom come here" may be "Tom came here" typed wrong; "Dear Tom" has none.
const GREETINGS =
  "hi|hello|hey|thanks|thank you|good morning|good afternoon|good evening|good night|goodbye|bye|sorry|congratulations|happy birthday|welcome";

export function withCommaBeforeAName(sentence: string): string {
  const greeting = new RegExp(`^(["“'‘(]*(?:${GREETINGS})) (\\p{Lu}[\\p{L}'’-]*)`, "iu");
  return sentence.replace(greeting, (whole, start: string, name: string) =>
    name === "I" || /^\p{Ll}/u.test(name) ? whole : `${start}, ${name}`,
  );
}

// Two sentences joined by "but" or "so" (A2): "I was tired so she left" → "tired, so she left".
// Not "so he could" (in order to), "and so she", "I think so she", "nothing but he".
const PERSON =
  "i|i'm|i've|you|you're|he|he's|she|she's|we|we're|they|they're|it|it's|there|there's";
const IN_ORDER_TO = /^(could|would|can|will|might|may|should|wouldn't|couldn't|can't|won't)$/;
const NO_COMMA_BEFORE = new Set(
  (
    "and an' or not even nothing all anything anyone nobody none last think thought hope guess " +
    "believe suppose said expect imagine"
  ).split(" "),
);

export function withCommaBeforeSoOrBut(sentence: string): string {
  const joined = new RegExp(`(^|.*?\\s)([\\p{L}'’]+) (so|but) (${PERSON}) ([\\p{L}'’]+)`, "giu");
  return sentence.replace(
    joined,
    (whole, start: string, before: string, joiner: string, person: string, next: string) => {
      const wordsBefore = (start.match(/\p{L}+/gu) ?? []).length + 1;
      const lowerJoiner = joiner.toLowerCase();
      const goesOn =
        wordsBefore < 2 ||
        NO_COMMA_BEFORE.has(before.toLowerCase().replace("’", "'")) ||
        (lowerJoiner === "so" && IN_ORDER_TO.test(next.toLowerCase().replace("’", "'")));
      return goesOn ? whole : `${start}${before}, ${joiner} ${person} ${next}`;
    },
  );
}

// A question tag (B1): "It's cold isn't it?" → "cold, isn't it?", "You don't like it do you" →
// "like it, do you". Not "Why don't you?" or "What time is it?", which are whole questions.
const QUESTION_STARTS = new Set(
  (
    "why what where when who how which is are was were do does did have has had will would can " +
    "could should shall"
  ).split(" "),
);
const TAG_PERSON = "it|you|he|she|we|they|i|there";

export function withCommaBeforeATag(sentence: string): string {
  const firstWord = (sentence.match(/\p{L}+/u)?.[0] ?? "").toLowerCase();
  if (QUESTION_STARTS.has(firstWord)) {
    return sentence;
  }
  const negativeTag = new RegExp(`(\\p{L}+) (\\p{L}+n['’]t (?:${TAG_PERSON}))([?.!]?\\s*)$`, "iu");
  // A tag without "n't" needs a "not" before it: "You don't like it do you" → "like it, do
  // you?", also without the "?" (Liza, 2026-11-27). "do it", "have it" end many sentences, but
  // a helper and then a person ("do you", "are they") at the very end only does in a tag.
  const positiveTag = new RegExp(
    `(\\p{L}+) ((?:is|are|was|were|do|does|did|have|has|had|will|would|can|could|should) (?:${TAG_PERSON}))([?.]?\\s*)$`,
    "iu",
  );
  const negative = negativeTag.exec(sentence);
  const positive = /n['’]t|\bnot\b|\bnever\b/i.test(sentence) ? positiveTag.exec(sentence) : null;
  // A yes tag agrees, like any helper and its person: "does it", "do you", "are they". "Don't do
  // it" and "You may have it" end with "do it", "have it", which no tag says (2026-11-27).
  const tag = negative ?? (positive !== null && tagAgrees(positive[2]) ? positive : null);
  if (tag === null) {
    return sentence;
  }
  // "that ain't it", "why don't you": the word before is part of the question, not a sentence
  // ending. At least two words come before a tag ("I know you do" isn't one).
  const wordBefore = tag[1].toLowerCase();
  const wordsBefore = (sentence.slice(0, tag.index).match(/\p{L}+/gu) ?? []).length + 1;
  if (QUESTION_STARTS.has(wordBefore) || NOT_BEFORE_A_TAG.has(wordBefore) || wordsBefore < 2) {
    return sentence;
  }
  const end = tag.index + tag[1].length;
  // A tag is a question, so it ends with "?": "…do you." → "…do you?". "!" stays.
  const ending = /^[?!]/.test(tag[3]) ? tag[3] : `?${tag[3].replace(/^\./, "")}`;
  return `${sentence.slice(0, end)}, ${tag[2]}${ending}`;
}

// The helper and the person of a yes tag fit together: "does it", "do you", "was I".
function tagAgrees(tag: string): boolean {
  const [helper, person] = tag.toLowerCase().split(" ");
  const anyone = ["did", "had", "will", "would", "can", "could", "should"];
  const forOne = ["is", "was", "does", "has", ...anyone];
  const forMany = ["are", "were", "do", "have", ...anyone];
  if (["it", "he", "she", "there"].includes(person)) {
    return forOne.includes(helper);
  }
  if (person === "i") {
    return ["was", "do", "have", ...anyone].includes(helper);
  }
  return forMany.includes(helper);
}

// Not a tag after these: "nor do I", "neither do they", "so do we", "than are they" look like
// tags but answer or compare (2026-11-27).
const NOT_BEFORE_A_TAG = new Set(
  (
    "that this he she they we i there and but or nor neither so than as " +
    // "We didn't see what was there": a question word makes it part of the sentence.
    "what who whom which where when why how whatever wherever"
  ).split(" "),
);

// Direct speech (B1): `She said "Hello."` → `She said, "Hello."`, and `"Hello" she said` →
// `"Hello," she said`.
const SAYING_VERBS =
  "said|says|say|asked|asks|replied|replies|cried|shouted|answered|whispered|yelled|added|exclaimed";

export function withCommasAroundAQuote(sentence: string): string {
  return sentence
    .replace(new RegExp(`\\b(${SAYING_VERBS}) (["“])`, "giu"), "$1, $2")
    .replace(
      new RegExp(
        `(\\p{L})(["”]) ((?:he|she|they|i|we|you|\\p{Lu}[\\p{L}'’]*) (?:${SAYING_VERBS})\\b)`,
        "gu",
      ),
      "$1,$2 $3",
    );
}

// Dates (A2): "May 5 2024" → "May 5, 2024", "Monday May 5" → "Monday, May 5".
const MONTHS =
  "January|February|March|April|May|June|July|August|September|October|November|December";
const WEEKDAYS = "Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday";

export function withCommasInADate(sentence: string): string {
  return sentence
    .replace(new RegExp(`\\b(${MONTHS}) (\\d{1,2}(?:st|nd|rd|th)?) (\\d{4})\\b`, "g"), "$1 $2, $3")
    .replace(new RegExp(`\\b(${WEEKDAYS}) (${MONTHS})\\b`, "g"), "$1, $2");
}

// "Whereas" sets two things side by side (B2) and always has a comma: "I like tea whereas he
// likes coffee" → "tea, whereas he". "Although" may go without, so it stays.
export function withCommaBeforeWhereas(sentence: string): string {
  return sentence.replace(/(\p{L}) whereas\b/gu, "$1, whereas");
}
