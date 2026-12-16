// The meaning of a single tapped word: from our own dictionary when the word is in it, choosing
// the meaning that fits the sentence, and from the translator only for words we don't know.

import { DICTIONARY_TEXT } from "./dictionary";
import { chooseMeaning, IRREGULAR_VERBS, mainMeaning, type Meaning } from "./expressions";
import { oldVerbBase, specialMeaning, type SpecialLabel } from "./specialWords";
import type { Translator } from "./translator";

// Russian translators often write "е" for "ё", so stems and translations are compared without "ё".
function withoutYo(text: string): string {
  return text.replace(/ё/g, "е").replace(/Ё/g, "Е");
}

// Starts of the Russian words in a meaning, so the app can spot it in a sentence translation in
// any form: "комната" gives "комнат", which finds "комнаты" and "комнате".
export function stemsOf(russian: string): string[] {
  const mainWords =
    russian
      .replace(/\(.*?\)/g, "")
      .toLowerCase()
      .match(/[а-яё]{3,}/g) ?? [];
  return mainWords.map((word) => {
    const stem = withoutYo(word)
      .replace(/(ться|тись|ть|ти)$/, "") // verbs: делать → дела
      .replace(/(ый|ий|ой|ая|ое|ые)$/, "") // adjectives: большой → больш
      .replace(/[аяоеьйиыу]$/, ""); // nouns: комната → комнат
    return stem.length >= 3 ? stem : withoutYo(word);
  });
}

type PartOfSpeech = "verb" | "noun";

export interface WordMeaning extends Meaning {
  partOfSpeech?: PartOfSpeech;
  // An explanation rather than a translation, like "артикль" for "the".
  isNote?: boolean;
}

function parseMeaning(text: string): WordMeaning {
  const tag = text.trim().match(/^(v|n|note):\s*/);
  // Extra word starts in {}, for Russian that changes inside: "подписать {подпиш}" finds
  // "подпишите" (found 2026-11-23). They aren't shown.
  const extra = /\{([^}]*)\}/.exec(text)?.[1].split(/[ ,]+/).filter(Boolean) ?? [];
  const russian = text
    .trim()
    .slice(tag?.[0].length ?? 0)
    .replace(/\s*\{[^}]*\}/, "");
  const kind = tag?.[1];
  return {
    russian,
    stems: [...stemsOf(russian), ...extra],
    partOfSpeech: kind === "v" ? "verb" : kind === "n" ? "noun" : undefined,
    isNote: kind === "note",
  };
}

// What fits under a word without pushing the next words away: the main word only, without
// notes in parentheses. "быть (часто не переводится)" → "быть", "иметь, у (кого-то) есть" → "иметь".
export function shortForm(russian: string): string {
  const main = mainMeaning(russian);
  return main.replace(/\s*\(.*?\)\s*/g, " ").trim() || main;
}

// A word's meaning from the translation service, made to look like ours: its first meaning only,
// in small letters (Liza, 2026-11-28: "upside" came with four meanings, and "Едва ли" with a
// capital). "положительные стороны; благоприятные последствия" → "положительные стороны". A short
// form in capitals stays: "СМИ".
export function fromService(translation: string): string {
  const first = shortForm(translation.split(";")[0]).replace(/[.!?]+$/, "");
  return /^\p{Lu}\p{Ll}/u.test(first) ? first.charAt(0).toLowerCase() + first.slice(1) : first;
}

// The meaning to show under a word, and whether it's a note rather than a translation.
export interface ShownMeaning {
  text: string;
  isNote: boolean;
  // "сленг" or "устар." for an old or slang word, shown as a tag beside the meaning (Liza).
  label?: SpecialLabel;
}

function shown(meaning: WordMeaning): ShownMeaning {
  return { text: shortForm(meaning.russian), isNote: meaning.isNote === true };
}

export type Section =
  "small words" | "verbs" | "nouns" | "describing words" | "greetings and other";

// Which section of the dictionary each word is in, which says what kind of word it is.
export const SECTIONS = new Map<string, Section>();

function parseDictionary(text: string): Map<string, WordMeaning[]> {
  const dictionary = new Map<string, WordMeaning[]>();
  let section: Section = "small words";
  for (const line of text.split("\n")) {
    if (line.startsWith("# ")) {
      section = line.slice(2).trim() as Section;
      continue;
    }
    const separator = line.indexOf(": ");
    if (separator === -1) {
      continue;
    }
    const meanings = line
      .slice(separator + 2)
      .split("|")
      .map(parseMeaning);
    for (const spelling of line.slice(0, separator).split("/")) {
      // The British spelling too, for any -ize word: "realize" → "realise" (Liza, 2026-11-26:
      // both need to be recognised).
      const british = spelling.trim().replace(/ize$/, "ise").replace(/yze$/, "yse");
      for (const form of new Set([spelling.trim(), british])) {
        if (!dictionary.has(form)) {
          dictionary.set(form, meanings);
          SECTIONS.set(form, section);
        }
      }
    }
  }
  return dictionary;
}

export const DICTIONARY = parseDictionary(DICTIONARY_TEXT);

// Forms that no rule can work out: "ran" is run, "children" is child.
export const IRREGULAR_FORMS = new Map<string, string>();
function addIrregular(base: string, forms: string[]): void {
  forms.forEach((form) => {
    if (!IRREGULAR_FORMS.has(form)) {
      IRREGULAR_FORMS.set(form, base);
    }
  });
}
Object.entries(IRREGULAR_VERBS).forEach(([verb, forms]) => addIrregular(verb, forms));
const MORE_IRREGULAR = `
be: am is are was were been being
do: does did done
say: says said
see: saw seen
know: knew known
tell: told
feel: felt
begin: began begun
bite: bit bitten
buy: bought
choose: chose chosen
dig: dug
drink: drank drunk
drive: drove driven
eat: ate eaten
feed: fed
fight: fought
fly: flew flown
forget: forgot forgotten
forgive: forgave forgiven
freeze: froze frozen
hear: heard
hide: hid hidden
hit: hit
hurt: hurt
lay: laid
lead: led
lend: lent
lose: lost
mean: meant
meet: met
ride: rode ridden
ring: rang rung
rise: risen
sell: sold
send: sent
shake: shook shaken
shine: shone
shoot: shot
sing: sang sung
sink: sank sunk
sleep: slept
speak: spoke spoken
spend: spent
steal: stole stolen
stick: stuck
swim: swam swum
teach: taught
tear: tore torn
understand: understood
wear: wore worn
win: won
write: wrote written
lie: lain
draw: drew drawn
become: became
strike: struck
creep: crept
sweep: swept
seek: sought
spring: sprang sprung
bear: bore borne
bend: bent
fling: flung
arise: arose arisen
awake: awoke awoken
overcome: overcame
swear: swore sworn
flee: fled
cling: clung
weep: wept
shrink: shrank shrunk
sting: stung
slide: slid
spin: spun
stride: strode
weave: wove woven
withdraw: withdrew withdrawn
build: built
burn: burnt
learn: learnt
child: children
man: men
woman: women
foot: feet
tooth: teeth
mouse: mice
knife: knives
wife: wives
bad: worse worst
`;
for (const line of MORE_IRREGULAR.trim().split("\n")) {
  const [base, forms] = line.split(": ");
  addIrregular(base, forms.split(" "));
}

// Russian adjectives end in -ый, -ий or -ой, so "bigger" is only read as "big" for adjectives.
export function isAdjective(meanings: Meaning[]): boolean {
  return /(ый|ий|ой)$/.test(meanings[0].russian.split(/[ ,(]/)[0]);
}

// Base forms a word could come from by the usual English rules, most likely first.
function possibleBaseForms(word: string): string[] {
  const forms: string[] = [];
  const undoDoubling = (stem: string) => (/([^aeiou])\1$/.test(stem) ? [stem.slice(0, -1)] : []);
  const rules: [RegExp, (stem: string) => string[]][] = [
    [/ies$/, (stem) => [stem + "y"]],
    [/es$/, (stem) => [stem, stem + "e"]],
    [/s$/, (stem) => [stem]],
    [/ied$/, (stem) => [stem + "y"]],
    [/ed$/, (stem) => [stem, stem + "e", ...undoDoubling(stem)]],
    [/ying$/, (stem) => [stem + "ie"]],
    [/ing$/, (stem) => [stem, stem + "e", ...undoDoubling(stem)]],
  ];
  for (const [ending, bases] of rules) {
    if (ending.test(word)) {
      forms.push(...bases(word.replace(ending, "")));
    }
  }
  return forms;
}

function comparativeBaseForms(word: string): string[] {
  const forms: string[] = [];
  for (const ending of [/iest$/, /ier$/]) {
    if (ending.test(word)) {
      forms.push(word.replace(ending, "y"));
    }
  }
  for (const ending of [/est$/, /er$/]) {
    if (ending.test(word)) {
      const stem = word.replace(ending, "");
      forms.push(stem, stem + "e", ...(/([^aeiou])\1$/.test(stem) ? [stem.slice(0, -1)] : []));
    }
  }
  return forms;
}

// The dictionary meanings of a word in any form, or undefined when it isn't in the dictionary.
export function lookUpWord(word: string): WordMeaning[] | undefined {
  const lowercase = word.toLowerCase().replace(/’/g, "'");
  const exact = DICTIONARY.get(lowercase);
  if (exact !== undefined) {
    return exact;
  }
  // "Tom's" → "tom", "dog's" → "dog".
  const withoutPossessive = lowercase.replace(/'s$/, "");
  const irregular = IRREGULAR_FORMS.get(withoutPossessive);
  if (irregular !== undefined && DICTIONARY.has(irregular)) {
    return DICTIONARY.get(irregular);
  }
  const candidates = [withoutPossessive, ...possibleBaseForms(withoutPossessive)];
  for (const candidate of candidates) {
    const meanings = DICTIONARY.get(candidate);
    if (meanings !== undefined) {
      return meanings;
    }
  }
  for (const candidate of comparativeBaseForms(withoutPossessive)) {
    const meanings = DICTIONARY.get(candidate);
    if (meanings !== undefined && isAdjective(meanings)) {
      return meanings;
    }
  }
  return undefined;
}

// Words in front of a verb: "to love", "I love", "will love", "don't love".
const BEFORE_VERB = new Set([
  "to",
  "i",
  "you",
  "we",
  "they",
  "he",
  "she",
  "it",
  "who",
  "will",
  "would",
  "can",
  "could",
  "should",
  "must",
  "may",
  "might",
  "shall",
  "do",
  "does",
  "did",
  "don't",
  "doesn't",
  "didn't",
  "won't",
  "can't",
  "couldn't",
  "wouldn't",
  "shouldn't",
  "let's",
  "please",
  "i'll",
  "you'll",
  "we'll",
  "they'll",
  "he'll",
  "she'll",
  "i'd",
  "you'd",
  "we'd",
  "they'd",
  "he'd",
  "she'd",
]);
// Words in front of a noun: "a smile", "my love", "with love".
const BEFORE_NOUN = new Set([
  "a",
  "an",
  "the",
  "my",
  "your",
  "his",
  "her",
  "its",
  "our",
  "their",
  "this",
  "these",
  "those",
  "in",
  "of",
  "with",
  "for",
  "no",
  "some",
  "any",
  "every",
  "each",
  "whose",
  "such",
  "first",
  "last",
  "next",
]);
// Words that can sit in between and are skipped: "a big smile", "I really love".
const IN_BETWEEN = new Set([
  "not",
  "never",
  "always",
  "really",
  "very",
  "so",
  "just",
  "also",
  "often",
  "still",
  "truly",
  "only",
  "even",
  "already",
  "ever",
  "too",
  "all",
  "both",
  "sometimes",
  "usually",
]);
// "to" before a place, not a verb: "went to work", "came back to work".
const MOVING = new Set([
  "go",
  "goes",
  "went",
  "gone",
  "going",
  "come",
  "comes",
  "came",
  "coming",
  "back",
  "way",
  "return",
  "returned",
  "walked",
  "drove",
  "ran",
  "hurried",
  "rushed",
  "late",
]);

// Whether the tapped word is used as a verb or a noun here, from its ending and the words before
// it, or undefined when grammar gives no sign.
function partOfSpeechFrom(word: string, wordsBefore: string[]): PartOfSpeech | undefined {
  const lowercase = word.toLowerCase();
  if (!DICTIONARY.has(lowercase) && /(ed|ing)$/.test(lowercase)) {
    return "verb";
  }
  const before = wordsBefore.map((other) => other.toLowerCase().replace(/’/g, "'"));
  for (let position = before.length - 1; position >= 0; position--) {
    const other = before[position];
    if (BEFORE_VERB.has(other)) {
      const isPlace = other === "to" && MOVING.has(before[position - 1] ?? "");
      return isPlace ? "noun" : "verb";
    }
    if (BEFORE_NOUN.has(other)) {
      return "noun";
    }
    const meanings = DICTIONARY.get(other);
    const isDescribing = IN_BETWEEN.has(other) || (meanings !== undefined && isAdjective(meanings));
    if (!isDescribing) {
      return undefined;
    }
  }
  return undefined;
}

// A name from the translator, tidied: it sometimes adds stray symbols ("□ Фродо") or forgets the
// capital letter ("гермиона").
export function tidyName(translation: string): string {
  const letters = translation.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
  return letters.charAt(0).toUpperCase() + letters.slice(1);
}

// A capitalized word that isn't in our dictionary is almost always a name. On its own the
// translator often gets a name wrong ("Harry" stays "Harry", "Ron" → "Акыл"), because single
// words come from other people's saved translations. In a sentence it really translates, so
// the name is asked for inside one: "My name is Harry." → "Меня зовут Гарри." → "Гарри".
// Only the first word is kept, since it sometimes adds a last name ("Дороти Чен").
export async function translateName(name: string, translate: Translator): Promise<string> {
  const sentence = await translate(`My name is ${name}.`);
  const found = sentence.match(/зовут\s+([\p{L}-]+)/u);
  return tidyName(found !== null ? found[1] : await translate(name));
}

// The base form a word comes from: "looked" → "look", "ran" → "run", "stared" → "stare".
export function baseFormOf(word: string): string {
  const lowercase = word.toLowerCase().replace(/’/g, "'");
  if (DICTIONARY.has(lowercase)) {
    return lowercase;
  }
  const irregular = IRREGULAR_FORMS.get(lowercase);
  if (irregular !== undefined) {
    return irregular;
  }
  // "stared" could be "star" + ed or "stare" + d; a verb is the likelier one.
  const bases = possibleBaseForms(lowercase).filter((base) => DICTIONARY.has(base));
  return bases.find((base) => SECTIONS.get(base) === "verbs") ?? bases[0] ?? lowercase;
}

// In Russian a preposition depends on the verb before it and the word after it, and short words
// like "на" can't be spotted in a sentence translation. So for prepositions (and "home") these
// rules decide, checked in order; the first that fits wins, otherwise the usual meaning stays.
interface ContextRule {
  russian: string;
  isNote?: boolean;
  // A verb before, in any form: "looked at" → на.
  verbs?: string[];
  // The thing after, past words like "the" or "big": "at the table" → за.
  things?: string[];
  // A verb right after: "want to go" → "to" isn't translated.
  verbAfter?: boolean;
  // An amount of time after: "for an hour" → в течение, "in a week" → через.
  timeAfter?: boolean;
}

const MOTION_VERBS = [
  "go",
  "come",
  "run",
  "walk",
  "drive",
  "return",
  "hurry",
  "rush",
  "get",
  "fly",
  "ride",
  "travel",
  "move",
  "head",
];
const TELLING = [
  "give",
  "send",
  "show",
  "tell",
  "say",
  "write",
  "explain",
  "bring",
  "hand",
  "read",
  "sell",
  "lend",
  "offer",
  "pass",
  "sing",
  "lie",
  "reply",
  "whisper",
  "throw",
  "pay",
  "wave",
  "nod",
];
const PLACES_IN = [
  "school",
  "university",
  "college",
  "hospital",
  "hotel",
  "shop",
  "store",
  "restaurant",
  "cinema",
  "theater",
  "theatre",
  "church",
  "library",
  "office",
  "bank",
  "museum",
  "park",
  "city",
  "town",
  "village",
  "country",
  "kitchen",
  "room",
  "bedroom",
  "bathroom",
  "garden",
  "forest",
  "house",
  "bed",
  "airport",
  "car",
  "box",
  "class",
  "classroom",
  "supermarket",
  "café",
  "cafe",
  "prison",
  "army",
  "village",
];
const PLACES_ON = [
  "station",
  "work",
  "party",
  "concert",
  "meeting",
  "lesson",
  "market",
  "beach",
  "corner",
  "wedding",
  "funeral",
  "stop",
  "farm",
  "street",
  "square",
  "sea",
  "island",
  "floor",
  "stage",
];
const DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
  "weekend",
  "birthday",
  "christmas",
  "holiday",
];
const LANGUAGES = [
  "english",
  "russian",
  "french",
  "german",
  "spanish",
  "italian",
  "chinese",
  "japanese",
  "ukrainian",
];
const CLOCK = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "o'clock",
  "once",
];
const TIME_AMOUNTS = [
  "second",
  "minute",
  "hour",
  "day",
  "week",
  "month",
  "year",
  "moment",
  "while",
];

const CONTEXT_RULES: Record<string, ContextRule[]> = {
  at: [
    {
      russian: "на",
      verbs: [
        "look",
        "stare",
        "glance",
        "gaze",
        "peer",
        "point",
        "shout",
        "yell",
        "scream",
        "aim",
        "throw",
        "frown",
        "bark",
        "glare",
        "rush",
        "jump",
        "be angry",
        "get angry",
      ],
    },
    { russian: "дат. падеж", isNote: true, verbs: ["smile", "wink", "nod", "grin", "wave"] },
    { russian: "за", things: ["table", "desk"] },
    {
      russian: "у",
      things: [
        "door",
        "window",
        "gate",
        "wall",
        "fire",
        "fireplace",
        "entrance",
        "edge",
        "sink",
        "stove",
      ],
    },
    { russian: "на", things: PLACES_ON },
    { russian: "в", things: [...PLACES_IN, ...CLOCK] },
  ],
  to: [
    { russian: "с", verbs: ["talk", "speak", "chat"] },
    { russian: "дат. падеж", isNote: true, verbs: TELLING },
    { russian: "на", things: PLACES_ON },
    { russian: "в", things: PLACES_IN },
    { russian: "частица", isNote: true, verbAfter: true },
  ],
  on: [
    { russian: "в", things: DAYS },
    { russian: "по", things: ["tv", "television", "radio", "phone", "telephone", "internet"] },
  ],
  in: [
    { russian: "на", things: [...LANGUAGES, "street", "picture", "photo", "photograph"] },
    { russian: "через", timeAfter: true },
  ],
  for: [
    {
      russian: "за",
      verbs: ["thank", "apologize", "apologise", "blame", "punish", "praise", "forgive", "pay"],
    },
    { russian: "в течение", timeAfter: true },
  ],
  by: [
    {
      russian: "на",
      things: [
        "car",
        "bus",
        "train",
        "plane",
        "taxi",
        "bike",
        "bicycle",
        "boat",
        "ship",
        "tram",
        "metro",
        "subway",
      ],
    },
    { russian: "у", things: ["window", "door", "river", "sea", "fire", "road", "wall", "lake"] },
    {
      russian: "к",
      things: ["tomorrow", "morning", "evening", "noon", "midnight", "night", "monday", "friday"],
    },
  ],
  home: [{ russian: "домой", verbs: MOTION_VERBS }],
};

// Words skipped to find the thing after a preposition: "at the big table" → table.
const BEFORE_THING = new Set([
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
  "each",
  "next",
  "last",
  "old",
  "new",
  "big",
  "small",
  "little",
  "front",
  "back",
  "kitchen",
  "nearest",
  "same",
  "other",
  "open",
  "closed",
]);
// Words that can stand between a verb and its preposition: "looked up at", "gave it to".
const BETWEEN_VERB_AND_PREPOSITION = new Set([
  "up",
  "down",
  "back",
  "around",
  "over",
  "straight",
  "directly",
  "again",
  "angrily",
  "closely",
  "quietly",
  "sadly",
  "only",
  "just",
  "still",
  "it",
  "them",
  "him",
  "her",
  "me",
  "us",
  "you",
  "the",
  "a",
  "an",
  "this",
  "that",
  "my",
  "your",
  "his",
  "their",
  "our",
  "book",
  "letter",
  "money",
  "ball",
]);

function isVerbWord(word: string): boolean {
  const base = baseFormOf(word);
  return SECTIONS.get(base) === "verbs" || base === "be" || base === "do" || base === "have";
}

// A word whose meaning the words around it decide surely, so a sentence's translation should
// say it too: "He was fired" → уволить, where the translator once said "По нему стреляли".
export interface SureMeaning {
  word: string;
  russian: string;
  stems: string[];
}

export function sureMeaningsIn(words: string[]): SureMeaning[] {
  return words.flatMap((word, index) => {
    const meaning = fireMeaning(word, words.slice(0, index), words.slice(index + 1));
    return meaning === undefined
      ? []
      : [{ word, russian: meaning.text, stems: stemsOf(meaning.text) }];
  });
}

// Whether a sentence's translation says the sure meaning: a stem at the start of a Russian word.
export function translationSays(translation: string, meaning: SureMeaning): boolean {
  const text = withoutYo(translation.toLowerCase());
  return meaning.stems.some((stem) => new RegExp(`(^|[^а-я])${stem}`).test(text));
}

// "fire" as an action: the words around tell "уволить" from "стрелять" better than the
// translator, which reads "He was fired" as "По нему стреляли" (Liza, 2026-11-23).
const FIRED_AT = new Set(["at", "upon", "on", "off", "away", "into", "back"]);
const PEOPLE = new Set(["me", "him", "her", "them", "us", "you"]);
const SHOTS = new Set(
  "gun guns pistol pistols rifle rifles cannon cannons shot shots arrow arrows bullet bullets volley".split(
    " ",
  ),
);

function fireMeaning(
  word: string,
  wordsBefore: string[],
  wordsAfter: string[],
): ShownMeaning | undefined {
  const lower = word.toLowerCase();
  if (!["fire", "fires", "fired", "firing"].includes(lower)) {
    return undefined;
  }
  const before = (wordsBefore.at(-1) ?? "").toLowerCase();
  const after = wordsAfter.map((other) => other.toLowerCase());
  const isShooting =
    FIRED_AT.has(after[0] ?? "") || after.slice(0, 3).some((other) => SHOTS.has(other));
  if (isShooting) {
    return { text: "стрелять", isNote: false };
  }
  const isPassive = [
    "was",
    "were",
    "been",
    "got",
    "get",
    "gets",
    "be",
    "being",
    "is",
    "are",
  ].includes(before);
  // "He was fired", "fire him": a person loses a job.
  if ((isPassive && lower === "fired") || PEOPLE.has(after[0] ?? "")) {
    return { text: "уволить", isNote: false };
  }
  return undefined;
}

function meaningFromContext(
  word: string,
  wordsBefore: string[],
  wordsAfter: string[],
): ShownMeaning | undefined {
  const rules = CONTEXT_RULES[word.toLowerCase()];
  if (rules === undefined) {
    return undefined;
  }
  const before = wordsBefore.map((other) => other.toLowerCase().replace(/’/g, "'"));
  const after = wordsAfter.map((other) => other.toLowerCase().replace(/’/g, "'"));
  // The verb before: the nearest one, past words like "it" or "up" ("gave it to", "looked up at").
  let verb: string | undefined;
  for (let index = before.length - 1; index >= Math.max(0, before.length - 4); index--) {
    if (isVerbWord(before[index]) && !BETWEEN_VERB_AND_PREPOSITION.has(before[index])) {
      verb = baseFormOf(before[index]);
      break;
    }
    if (!BETWEEN_VERB_AND_PREPOSITION.has(before[index])) {
      break;
    }
  }
  // The last noun of the thing: "at the bus stop" → stop, "at the kitchen table" → table.
  let thingIndex = after.findIndex((other) => !BEFORE_THING.has(other));
  const isNoun = (other: string | undefined) => {
    const base = baseFormOf(other ?? "");
    return (
      SECTIONS.get(base) === "nouns" ||
      (DICTIONARY.get(base) ?? []).some((meaning) => meaning.partOfSpeech === "noun")
    );
  };
  while (thingIndex >= 0 && isNoun(after[thingIndex + 1])) {
    thingIndex++;
  }
  const thingBase = thingIndex >= 0 ? baseFormOf(after[thingIndex]) : undefined;
  const nextIsVerb = after[0] !== undefined && SECTIONS.get(after[0]) === "verbs";
  const amount =
    after[0] === "a" || after[0] === "an" || CLOCK.includes(after[0] ?? "") || after[0] === "few";
  const timeAfter = amount && TIME_AMOUNTS.includes(baseFormOf(after[1] ?? ""));

  const rule = rules.find(
    (candidate) =>
      (candidate.verbs !== undefined && verb !== undefined && candidate.verbs.includes(verb)) ||
      (candidate.things !== undefined &&
        thingBase !== undefined &&
        candidate.things.includes(thingBase)) ||
      (candidate.verbAfter === true && nextIsVerb) ||
      (candidate.timeAfter === true && timeAfter),
  );
  return rule === undefined ? undefined : { text: rule.russian, isNote: rule.isNote === true };
}

// The meaning to show under a tapped word. A word with several meanings is narrowed down by
// grammar first ("I love" → любить, "my love" → любовь), then by the sentence's translation;
// when neither tells, its most common meaning is shown (also when there's no internet).
export async function meaningOfWord(
  word: string,
  wordsBefore: string[],
  sentence: string,
  translate: Translator,
  wordsAfter: string[] = [],
): Promise<ShownMeaning> {
  // An old or slang word in its old or slang place: "thou art", "he ghosted me".
  const special = specialMeaning(word, wordsBefore, wordsAfter);
  if (special !== undefined) {
    return { text: special.russian, isNote: false, label: special.label };
  }
  const allMeanings = lookUpWord(word);
  // An old verb form: "goest" means what "go" means.
  const oldBase = allMeanings === undefined ? oldVerbBase(word, isVerbWord) : undefined;
  if (oldBase !== undefined) {
    const meaning = await meaningOfWord(oldBase, wordsBefore, sentence, translate, wordsAfter);
    return { ...meaning, label: "устар." };
  }
  if (allMeanings === undefined) {
    if (/^\p{Lu}/u.test(word)) {
      return { text: await translateName(word, translate), isNote: false };
    }
    const meaning = fromService(await translate(word));
    // The service sometimes gives the English word back ("sulky" → "sulky"); that's no meaning.
    return /\p{Script=Cyrillic}/u.test(meaning)
      ? { text: meaning, isNote: false }
      : { text: "нет перевода", isNote: true };
  }
  const fromContext =
    meaningFromContext(word, wordsBefore, wordsAfter) ?? fireMeaning(word, wordsBefore, wordsAfter);
  if (fromContext !== undefined) {
    return fromContext;
  }
  const partOfSpeech = partOfSpeechFrom(word, wordsBefore);
  const sameKind = allMeanings.filter((meaning) => meaning.partOfSpeech === partOfSpeech);
  const meanings = partOfSpeech !== undefined && sameKind.length > 0 ? sameKind : allMeanings;
  if (meanings.length === 1) {
    return shown(meanings[0]);
  }
  try {
    const fitting = chooseMeaning(meanings, withoutYo(await translate(sentence)));
    return shown(meanings[fitting ?? 0]);
  } catch {
    return shown(meanings[0]);
  }
}
