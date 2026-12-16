// Common grammar slips from typing a sentence in, the grammar of the first couple of years of
// English lessons: "He go to school", "They was happy", "I have went", "two book", "more better".
// Each comes with the fix and the short rule behind it, shown as
// "💡 Grammar · Present Simple: he/she/it + s   go → goes" (Liza: say the rule, keep it short).
// Each rule only fires on a clear pattern, so correct sentences are left alone.

import { verbForms } from "./expressions";
import type { Token } from "./text";
import { baseFormOf, DICTIONARY, IRREGULAR_FORMS, isAdjective, SECTIONS } from "./words";

// "He left", "She lay down", "It rose": the past of another verb (leave, lie, rise), though the
// dictionary also has it as a word of its own, marked "(от leave)" (Liza: "He left" showed
// "lefts"). So no -s for it.
function isPastOfAnotherVerb(word: string): boolean {
  const base = IRREGULAR_FORMS.get(word);
  return (
    (base !== undefined && base !== word) ||
    (DICTIONARY.get(word) ?? []).some((meaning) => /\(от [a-z]+\)/.test(meaning.russian))
  );
}

export interface GrammarFix {
  // The words to put in, or "" to remove them ("must to go" → "must go").
  right: string;
  rule: string;
  // Token positions of the first and last word replaced: usually just the one word, but
  // "more better" → "better" replaces two.
  from: number;
  to: number;
}

// Irregular verbs: base, past, and the third form (V3) used after "have".
const IRREGULAR = new Map<string, [string, string]>();
`be was been · become became become · begin began begun · bite bit bitten · blow blew blown ·
break broke broken · bring brought brought · build built built · buy bought bought ·
catch caught caught · choose chose chosen · come came come · cost cost cost · cut cut cut ·
dig dug dug · do did done · draw drew drawn · drink drank drunk · drive drove driven ·
eat ate eaten · fall fell fallen · feed fed fed · feel felt felt · fight fought fought ·
find found found · fly flew flown · forget forgot forgotten · forgive forgave forgiven ·
freeze froze frozen · get got got · give gave given · go went gone · grow grew grown ·
hang hung hung · have had had · hear heard heard · hide hid hidden · hit hit hit · hold held held ·
hurt hurt hurt · keep kept kept · know knew known · lay laid laid · lead led led · leave left left ·
lend lent lent · let let let · lie lay lain · lose lost lost · make made made · mean meant meant ·
meet met met · pay paid paid · put put put · read read read · ride rode ridden · ring rang rung ·
rise rose risen · run ran run · say said said · see saw seen · sell sold sold · send sent sent ·
set set set · shake shook shaken · shine shone shone · shoot shot shot · show showed shown ·
shut shut shut · sing sang sung · sink sank sunk · sit sat sat · sleep slept slept ·
speak spoke spoken · spend spent spent · stand stood stood · steal stole stolen ·
swim swam swum · take took taken · teach taught taught · tear tore torn · tell told told ·
think thought thought · throw threw thrown · understand understood understood ·
wake woke woken · wear wore worn · win won won · write wrote written ·
arise arose arisen · awake awoke awoken · bend bent bent · bet bet bet · bind bound bound ·
bleed bled bled · breed bred bred · burst burst burst · cast cast cast · cling clung clung ·
creep crept crept · deal dealt dealt · flee fled fled · fling flung flung · forbid forbade forbidden ·
foresee foresaw foreseen · grind ground ground · mislead misled misled · mistake mistook mistaken ·
misunderstand misunderstood misunderstood · overcome overcame overcome · overhear overheard overheard ·
oversleep overslept overslept · overtake overtook overtaken · rebuild rebuilt rebuilt ·
seek sought sought · shed shed shed · shrink shrank shrunk · slide slid slid · sling slung slung ·
spin spun spun · split split split · spread spread spread · spring sprang sprung ·
stick stuck stuck · sting stung stung · stink stank stunk · stride strode stridden ·
strike struck struck · string strung strung · swear swore sworn · sweep swept swept ·
swing swung swung · tread trod trodden · undergo underwent undergone · undo undid undone ·
upset upset upset · weave wove woven · weep wept wept · wind wound wound ·
withdraw withdrew withdrawn · wring wrung wrung · forecast forecast forecast ·
thrust thrust thrust · quit quit quit · bid bid bid`
  .split("·")
  .forEach((entry) => {
    const [base, past, third] = entry.trim().split(/\s+/);
    IRREGULAR.set(base, [past, third]);
  });

const pastOf = (base: string) => IRREGULAR.get(base)?.[0] ?? verbForms(base)[2];
// A past that is only a past: "went", "saw", "lost", not "set" (also the base), "chosen" (the 3rd
// form) or "run".
// The past of a verb, even one that's also another word: "left" (of "leave", and "the left").
function isPastOf(word: string): boolean {
  const base = IRREGULAR_FORMS.get(word) ?? baseFormOf(word);
  return base !== word && pastOf(base) === word;
}

export function isOnlyPastForm(word: string): boolean {
  const base = baseFormOf(word);
  return base !== word && pastOf(base) === word && IRREGULAR.has(base);
}
const thirdFormOf = (base: string) => IRREGULAR.get(base)?.[1] ?? verbForms(base)[2];
const sFormOf = (base: string) =>
  base === "have" ? "has" : base === "be" ? "is" : verbForms(base)[1];
const ingFormOf = (base: string) => (base === "be" ? "being" : verbForms(base).at(-1)!);

// Who uses each form, for explanations: "with you, we or they, use “were”".
const WHO_USES: Record<string, string> = {
  am: "I",
  is: "he, she or it",
  are: "you, we or they",
  was: "I, he, she or it",
  were: "you, we or they",
  has: "he, she or it",
  have: "I, you, we or they",
  does: "he, she or it",
  do: "I, you, we or they",
  "doesn't": "he, she or it",
  "don't": "I, you, we or they",
  "hasn't": "he, she or it",
  "haven't": "I, you, we or they",
  "isn't": "he, she or it",
  "aren't": "you, we or they",
  "wasn't": "I, he, she or it",
  "weren't": "you, we or they",
};

// Verbs that also describe how something is: "The shop was open", "The floor is dry".
const ALSO_DESCRIBING = new Set([
  "open",
  "clean",
  "dry",
  "empty",
  "free",
  "clear",
  "warm",
  "cool",
  "wet",
  "slow",
  "quiet",
  "calm",
  "close",
  "busy",
  "ready",
]);

// he, she and it: the explanation names them; other subjects ("my brother") are described.
const SINGULAR_PRONOUNS = new Set(["he", "she", "it"]);

// "~~" marks a word that is crossed out in red in an example: it is there but shouldn't be (Liza):
// "(e.g. must ~~to~~ go)".

// A word as it's shown in an explanation: "i" → "I"; nothing when there is no word.
const shownWord = (word: string | undefined) => (word === "i" ? "I" : (word ?? ""));

// A word with its last "s" in bold, for explanations: "goes" → "goe**s**". "**" marks bold.
const withBoldS = (form: string) => (form.endsWith("s") ? `${form.slice(0, -1)}**s**` : form);

const SINGULAR = new Set([
  "he",
  "she",
  "it",
  "everybody",
  "everyone",
  "somebody",
  "someone",
  "nobody",
  "anybody",
  "anyone",
  "everything",
  "something",
  "nothing",
]);
const OTHERS = new Set(["i", "you", "we", "they"]);
// Nouns that are already plural without -s: "People is" → are.
const PLURAL_NOUNS = new Set([
  "people",
  "children",
  "men",
  "women",
  "feet",
  "teeth",
  "mice",
  "police",
  "cattle",
]);
// Words that can stand between a subject or helper and its verb: "he always go", "can't really go".
const IN_BETWEEN = new Set([
  "always",
  "never",
  "often",
  "usually",
  "sometimes",
  "really",
  "also",
  "just",
  "still",
  "only",
  "already",
  "even",
  "rarely",
  "seldom",
  "almost",
  "nearly",
  "probably",
  "certainly",
  "not",
  "ever",
]);
// Words before a subject that keep the verb in its base form: "Does he go?", "let it go",
// "I saw him go", "If I were you".
const KEEP_BASE = new Set([
  // "wouldn't it be", "can't he come" (found in Alice)
  ...["doesn't", "didn't", "don't", "can't", "couldn't", "won't", "wouldn't", "shouldn't"],
  ...["mustn't", "mightn't"],
  "does",
  "did",
  "do",
  "can",
  "could",
  "will",
  "would",
  "should",
  "must",
  "may",
  "might",
  "let",
  "make",
  "makes",
  "made",
  "help",
  "helps",
  "helped",
  "saw",
  "see",
  "watch",
  "watched",
  "hear",
  "heard",
  "feel",
  "felt",
  "let's",
  "to",
  "don't",
  "doesn't",
  "didn't",
  "won't",
  "can't",
  "if",
  "wish",
]);
const MODALS = new Set([
  "can",
  "could",
  "will",
  "would",
  "should",
  "must",
  "may",
  "might",
  "shall",
  "can't",
  "cannot",
  "couldn't",
  "won't",
  "wouldn't",
  "shouldn't",
  "mustn't",
  "i'll",
  "you'll",
  "he'll",
  "she'll",
  "we'll",
  "they'll",
  "it'll",
  "i'd",
  "you'd",
  "he'd",
  "she'd",
  "we'd",
  "they'd",
]);
const DO_FORMS = new Set(["do", "does", "did", "don't", "doesn't", "didn't"]);
const BE_FORMS = new Set([
  "am",
  "is",
  "are",
  "was",
  "were",
  "i'm",
  "you're",
  "he's",
  "she's",
  "it's",
  "we're",
  "they're",
]);
const HAVE_FORMS = new Set(["have", "has", "had", "i've", "you've", "we've", "they've"]);
// Verbs that describe a state, which Russian speakers often use with "am": "I am agree".
const STATE_VERBS = new Set([
  "agree",
  "disagree",
  "want",
  "know",
  "need",
  "understand",
  "remember",
  "believe",
  "hate",
  "prefer",
  "mean",
]);
const PAST_TIME = new Set(["yesterday", "ago"]);
// Not "soon": "as soon as I get home", "she very soon finished" (Alice, Pride and Prejudice).
const FUTURE_TIME = new Set(["tomorrow", "tonight", "later"]);
// "this weekend", "in an hour", "in two days", "in the future" (2026-11-25).
const THIS_TIME = new Set(["evening", "afternoon", "weekend", "summer", "winter", "spring"]);
const FUTURE_UNITS = /^(minute|hour|day|week|month|year)s?$/;
const HOW_MANY = /^(a|an|one|two|three|four|five|six|seven|eight|nine|ten|few|couple)$/;
// With these it's a habit, not the future: "I read a book in an hour every day".
const HABIT_WORDS = new Set([
  "every",
  "always",
  "usually",
  "often",
  "sometimes",
  "never",
  "rarely",
]);
const NEXT_TIME = new Set(
  "week year month summer winter weekend monday tuesday wednesday thursday friday saturday sunday".split(
    " ",
  ),
);
// The present is right for these with a future time: timetables and trips.
const TIMETABLE_VERBS = new Set(
  "leave start begin open close arrive depart finish end come go fly return".split(" "),
);
const CONDITION_WORDS = new Set(["if", "when", "unless", "until", "before", "after", "once"]);
// States, not actions, stay in the present: "I hope we shall be more lucky", "any man I know",
// "See you tomorrow" (Pride and Prejudice, 2026-11-25).
// Groups that take "is" or "are", "has" or "have" in British English (2026-11-26).
const GROUPS = new Set(
  "family team government staff crew class committee audience band company crowd public jury army club group".split(
    " ",
  ),
);
const STAYS_IN_PRESENT = new Set(
  (
    "know think believe hope wish want like love hate need mean understand remember forget feel " +
    "seem prefer suppose guess see expect doubt agree reckon fancy imagine wonder bet"
  ).split(" "),
);
const LAST_TIME = new Set([
  "night",
  "week",
  "year",
  "month",
  "time",
  "summer",
  "winter",
  "weekend",
]);
// "an hour", "a university": the sound counts, not the letter.
// "an hour", "an honorable man", "an hour-glass": the h is silent (found in Tom Sawyer).
const AN_ANYWAY = /^(hour|honest|honou?r|heir)/;
// "a university", "a unanimous call": a "y" sound (found in Tom Sawyer).
const A_ANYWAY = /^(uni|unan|use|usu|uti|eu|one|once|ewe)/;
const NUMBERS = new Set([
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
  "twenty",
  "hundred",
  "thousand",
  "many",
  "several",
  "few",
  "both",
]);
// Things that can't be counted: "much water", not "many water"; no plural after "two".
export const UNCOUNTABLE = new Set([
  "water",
  "money",
  "bread",
  "milk",
  "information",
  "advice",
  "furniture",
  "news",
  "music",
  "weather",
  "homework",
  "work",
  "food",
  "rice",
  "sugar",
  "coffee",
  "luggage",
  "hair",
  "love",
  "help",
  "fun",
  "sand",
  "snow",
  "rain",
  "air",
  "salt",
  "butter",
  "cheese",
  "meat",
  "traffic",
  "knowledge",
  "luck",
  "peace",
  "silence",
  "space",
  "wood",
  // Added with the everyday words (2026-11-27).
  ...["assistance", "equipment", "software", "hardware", "happiness", "health", "courage"],
  ...["patience", "wealth", "progress", "nonsense", "laughter", "anger", "gratitude"],
  ...["astonishment", "curiosity", "admiration", "satisfaction", "kindness", "politeness"],
  ...["civility", "vanity", "misery", "justice", "felicity", "resentment", "composure"],
  ...["contempt", "compassion", "ignorance", "cheerfulness", "eagerness", "warmth", "leisure"],
  ...["furniture", "clothing", "jewelry", "jewellery", "electricity", "safety", "privacy"],
]);
// Short describing words take -er ("bigger"); long ones take "more" ("more beautiful").
const SHORT_DESCRIBING = new Set([
  "big",
  "small",
  "tall",
  "short",
  "old",
  "young",
  "fast",
  "slow",
  "cold",
  "hot",
  "warm",
  "long",
  "nice",
  "hard",
  "strong",
  "weak",
  "rich",
  "poor",
  "cheap",
  "clean",
  "dark",
  "high",
  "low",
  "near",
  "new",
  "quick",
  "safe",
  "sad",
  "wide",
  "kind",
  "easy",
  "happy",
  "busy",
  "funny",
  "pretty",
  "heavy",
  "lucky",
  "early",
  "late",
  "large",
  "deep",
  "fat",
  "thin",
  "loud",
  "quiet",
  "smart",
  "brave",
  "close",
  "clever",
  "simple",
  "angry",
  "hungry",
  "dirty",
]);
const LONG_DESCRIBING = new Set([
  "beautiful",
  "expensive",
  "interesting",
  "difficult",
  "important",
  "dangerous",
  "comfortable",
  "careful",
  "famous",
  "popular",
  "modern",
  "intelligent",
  "boring",
  "exciting",
  "wonderful",
  "terrible",
  "delicious",
  "useful",
  "serious",
  "polite",
  "honest",
]);
const IRREGULAR_COMPARATIVE: Record<string, [string, string]> = {
  good: ["better", "best"],
  bad: ["worse", "worst"],
  far: ["further", "furthest"],
};
const NEGATIVES = new Set([
  "not",
  "never",
  "don't",
  "doesn't",
  "didn't",
  "can't",
  "cannot",
  "won't",
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  "haven't",
  "hasn't",
  "hadn't",
  "couldn't",
  "wouldn't",
  "shouldn't",
]);
const DOUBLE_NEGATIVES: Record<string, string> = {
  nothing: "anything",
  nobody: "anybody",
  nowhere: "anywhere",
  no: "any",
};

// Russian verbs end in -ть, -ти or -чь ("делать", "идти", "мочь"), also with -ся.
const RUSSIAN_VERB_ENDING = /(ть|ться|ти|тись|чь|чься)$/;

// Small words that are also verbs: "I like it" (как | нравиться), "they own a farm".
const SMALL_WORDS_THAT_ARE_VERBS = new Set(["like", "own", "be", "do", "have", "can"]);

// Whether a dictionary word can be a verb: it's in the verbs section, a meaning is marked as a
// verb, or it's a small word that is also one. Not every Russian word ending in -ть is a verb:
// "nine" (девять), "night" (ночь), "away" (прочь) and "almost" (почти) aren't, so "she was nine
// feet high" isn't "was nining" (found in Alice).
function canBeVerb(base: string): boolean {
  return (
    SECTIONS.get(base) === "verbs" ||
    SMALL_WORDS_THAT_ARE_VERBS.has(base) ||
    (DICTIONARY.get(base) ?? []).some((meaning) => meaning.partOfSpeech === "verb")
  );
}

// Whether a word can also be a thing or describe one, like "love" or "close": then "is love" and
// "have work" are fine, so the verb rules leave it alone.
function isAlsoNounOrDescribing(word: string): boolean {
  return (DICTIONARY.get(word) ?? []).some(
    (meaning) =>
      meaning.partOfSpeech === "noun" ||
      (meaning.partOfSpeech === undefined &&
        !RUSSIAN_VERB_ENDING.test(meaning.russian.split(/[ ,(]/)[0])),
  );
}

// Whether a word is mainly a verb, like "play" (играть first), not "like" (как first).
const isMainlyVerb = (word: string) => {
  const first = DICTIONARY.get(word)?.[0];
  return (
    SECTIONS.get(word) === "verbs" &&
    first !== undefined &&
    (first.partOfSpeech === "verb" || RUSSIAN_VERB_ENDING.test(first.russian.split(/[ ,(]/)[0]))
  );
};

const isBaseVerb = (word: string) => baseFormOf(word) === word && canBeVerb(word);
const isSVerb = (word: string) => {
  const base = baseFormOf(word);
  return base !== word && canBeVerb(base) && sFormOf(base) === word;
};
const isPastVerb = (word: string) => {
  const base = baseFormOf(word);
  return base !== word && canBeVerb(base) && pastOf(base) === word;
};
const isIngVerb = (word: string) => {
  const base = baseFormOf(word);
  return base !== word && canBeVerb(base) && ingFormOf(base) === word;
};
// Any form of a verb that isn't the base: goes, went, gone, going.
const isOtherVerbForm = (word: string) => {
  const base = baseFormOf(word);
  return (
    base !== word &&
    canBeVerb(base) &&
    [sFormOf(base), pastOf(base), thirdFormOf(base), ingFormOf(base)].includes(word)
  );
};

const isNoun = (word: string) => SECTIONS.get(word) === "nouns";
// A noun in the plural: "books", "children".
function pluralBase(word: string): string | undefined {
  const irregular: Record<string, string> = {
    people: "person",
    children: "child",
    men: "man",
    women: "woman",
    feet: "foot",
    teeth: "tooth",
    mice: "mouse",
  };
  if (irregular[word] !== undefined) {
    return irregular[word];
  }
  const base = baseFormOf(word);
  return base !== word && isNoun(base) && word.endsWith("s") ? base : undefined;
}
function pluralOf(noun: string): string {
  const irregular: Record<string, string> = {
    person: "people",
    child: "children",
    man: "men",
    woman: "women",
    foot: "feet",
    tooth: "teeth",
    mouse: "mice",
    knife: "knives",
    wife: "wives",
    life: "lives",
  };
  return (
    irregular[noun] ??
    noun
      .replace(/([^aeiou])y$/, "$1ie")
      .replace(/(s|x|z|ch|sh)$/, "$1e")
      .replace(/^(potat|tomat|her|ech)o$/, "$1oe") + "s"
  );
}
// Nouns that stay the same in the plural: "many fish", and both "the sheep was" and "were".
const SAME_IN_PLURAL = new Set([
  "fish",
  "sheep",
  "deer",
  "aircraft",
  "series",
  "species",
  "salmon",
]);
const isSingularCountable = (word: string) =>
  isNoun(word) &&
  !UNCOUNTABLE.has(word) &&
  !SAME_IN_PLURAL.has(word) &&
  pluralBase(word) === undefined;

function comparativeOf(describing: string): string {
  const irregular = IRREGULAR_COMPARATIVE[describing];
  if (irregular !== undefined) return irregular[0];
  if (describing.endsWith("e")) return describing + "r";
  if (/[^aeiou]y$/.test(describing)) return describing.slice(0, -1) + "ier";
  if (/^[^aeiou]*[aeiou][^aeiouwy]$/.test(describing)) return describing + describing.at(-1) + "er";
  return describing + "er";
}
function superlativeOf(describing: string): string {
  const irregular = IRREGULAR_COMPARATIVE[describing];
  if (irregular !== undefined) return irregular[1];
  return comparativeOf(describing).replace(/er$/, "est");
}
const isComparativeForm = (word: string) =>
  Object.values(IRREGULAR_COMPARATIVE).some(([comparative]) => comparative === word) ||
  [...SHORT_DESCRIBING].some((describing) => comparativeOf(describing) === word);
const isSuperlativeForm = (word: string) =>
  Object.values(IRREGULAR_COMPARATIVE).some(([, superlative]) => superlative === word) ||
  [...SHORT_DESCRIBING].some((describing) => superlativeOf(describing) === word);

// Articles, which Russian doesn't have, so they're easy to leave out or add (Liza, 2026-11-25:
// "She is happiest girl", "and fix all of them"). Each rule only fires where English is sure,
// checked on four classic books: "She was happiest when…" and "He was most kind" are right.
const PROFESSIONS = new Set(
  (
    "teacher doctor nurse student driver engineer lawyer writer singer dancer actor actress " +
    "artist farmer pilot cook waiter waitress policeman soldier scientist dentist builder " +
    "manager programmer journalist musician painter baker shopkeeper firefighter vet " +
    "photographer secretary cashier mechanic plumber electrician librarian professor"
  ).split(" "),
);
// Not "present", "room", "cake" or "watch": "he was present", "there was room", "there was cake"
// are right (Pride and Prejudice, A Christmas Carol).
const COUNTABLE_THINGS = new Set(
  (
    "dog cat car house flat apartment book phone computer bike bicycle brother sister son " +
    "daughter friend boyfriend girlfriend husband wife job ticket pen bag dress umbrella " +
    "horse bird rabbit idea question problem garden bed table chair camera key " +
    "letter toy ball coat hat jacket sandwich apple banana egg man woman boy girl " +
    "child person baby city town village school"
  ).split(" "),
);
// Not "china" or "turkey": "the china" is plates, and "the Turkey" in A Christmas Carol a bird.
const PLACES = new Set(
  (
    "russia moscow france paris germany berlin italy rome spain madrid beijing japan " +
    "tokyo england london canada europe asia africa israel ukraine kyiv poland greece " +
    "egypt india brazil mexico australia america"
  ).split(" "),
);
const LANGUAGES = new Set(
  "english russian french german spanish italian chinese japanese hebrew arabic ukrainian".split(
    " ",
  ),
);
const SPORTS = new Set(
  "football soccer tennis basketball hockey volleyball chess golf baseball rugby".split(" "),
);
const MEALS = new Set(["breakfast", "lunch", "dinner", "supper"]);
const ORDINAL_THINGS = new Set(
  "time floor day place prize step page chapter lesson row grade week year month one chance child thing way person".split(
    " ",
  ),
);
const BE_BEFORE_A_THING = new Set([
  "is",
  "was",
  "am",
  "are",
  "were",
  "i'm",
  "he's",
  "she's",
  "it's",
]);
const JOB_BEFORE = new Set([
  ...BE_BEFORE_A_THING,
  "as",
  "become",
  "became",
  "becomes",
  "be",
  "been",
]);
const ONE_THING_BEFORE = new Set([
  ...["have", "has", "had", "saw", "see", "buy", "bought", "want", "need", "got", "found"],
  ...BE_BEFORE_A_THING,
  "as",
]);
const TRANSPORT = new Set("bus car train plane taxi bike boat ship metro subway tram".split(" "));
// A describing word that isn't also a thing: "new", "big", "honest", not "light" or "present".
const isOnlyDescribing = (word: string | undefined) =>
  word !== undefined && SECTIONS.get(word) === "describing words" && !isNoun(word);
const anOrA = (next: string) =>
  (/^[aeiou]/.test(next) && !A_ANYWAY.test(next)) || AN_ANYWAY.test(next) ? "an" : "a";

function articleFixAt(
  word: string,
  wordAt: (offset: number) => string | undefined,
  fix: (right: string, rule: string) => GrammarFix,
  // The words before, across commas: "the proudest, most disagreeable man".
  wordsBefore: string[] = [],
): GrammarFix | undefined {
  const before = wordAt(-1);
  const next = wordAt(1);
  const afterNext = wordAt(2);
  // "the" or "her" may sit a few words back: "her two youngest girls", "the very same", "the best
  // and safest way" (found in Pride and Prejudice, 2026-11-25).
  const isDeterminer = (other: string | undefined) =>
    other !== undefined && (DETERMINERS_FOR_NOUNS.has(other) || /['’]s$/.test(other));
  let back = -1;
  while (
    back > -4 &&
    /^(very|and|two|three|four|five|six|seven|eight|nine|ten|few|\w+est|best|worst|first|last)$/.test(
      wordAt(back) ?? "",
    )
  ) {
    back--;
  }
  const hasDeterminer = isDeterminer(before) || isDeterminer(wordAt(back));
  const isThing = (other: string | undefined) =>
    other !== undefined && (isNoun(other) || pluralBase(other) !== undefined);

  // "She is happiest girl" → the happiest; "one of best players" → the best. Not "She was
  // happiest when…" (no thing after it), and not "most people" (most = most of).
  const isSuperlative =
    isSuperlativeForm(word) && !["most", "least", "more", "less"].includes(word);
  // After "of" only as "one of best players": "the gloom of darkest night" is poetry.
  const afterOf =
    before !== "of" ||
    ["one", "some", "many", "all", "each", "most", "two", "three"].includes(wordAt(-2) ?? "");
  // After "one of", a word with -s is a group of things even if the word list doesn't know it:
  // "one of best players".
  const isGroupAfterOf = (other: string | undefined) =>
    before === "of" && afterOf && /[a-z]s$/.test(other ?? "");
  if (
    isSuperlative &&
    (isThing(next) || isGroupAfterOf(next)) &&
    !hasDeterminer &&
    before !== "at" &&
    afterOf
  ) {
    return fix(
      `the ${word}`,
      `Before a thing, “${word}” needs “the” (e.g. **the** ${word} ${next})`,
    );
  }
  // "most beautiful girl" → the most beautiful girl.
  // Only before one thing: "most painful sensations" means most of them, or very (Pride and
  // Prejudice). Not in a list after "the": "the happiest, wisest, and most reasonable end".
  const inListAfterThe = [1, 2, 3, 4, 5].some(
    (offset) =>
      (isSuperlativeForm(wordsBefore.at(-offset) ?? "") ||
        /^[a-z]{3,}est$/.test(wordsBefore.at(-offset) ?? "")) &&
      wordsBefore.at(-offset - 1) === "the",
  );
  if (
    word === "most" &&
    next !== undefined &&
    SECTIONS.get(next) === "describing words" &&
    (isSingularCountable(afterNext ?? "") || isGroupAfterOf(afterNext)) &&
    !hasDeterminer &&
    !inListAfterThe
  ) {
    return fix(
      "the most",
      `Before a thing, “most ${next}” needs “the” (e.g. **the** most ${next} ${afterNext})`,
    );
  }
  // "It was first time" → the first time; "for first time" → for the first time.
  if (
    ["first", "second", "third", "fourth", "fifth"].includes(word) &&
    ORDINAL_THINGS.has(next ?? "") &&
    [...BE_BEFORE_A_THING, "for", "that's", "this"].includes(before ?? "")
  ) {
    return fix(`the ${word}`, `“${word}” needs “the” (e.g. **the** ${word} ${next})`);
  }
  // "We have same car" → the same.
  // Only before a thing: "same as cats" is everyday speech in Tom Sawyer.
  if (word === "same" && !hasDeterminer && isThing(next)) {
    return fix("the same", "“same” always goes with “the” (e.g. **the** same)");
  }
  // "She is teacher" → a teacher; "I have dog" → a dog. Only common jobs and things, so "He is
  // president" or "I have time" stay.
  // "works as teacher", "became doctor", "want to be pilot" too (2026-11-25).
  const isJob = PROFESSIONS.has(word) && JOB_BEFORE.has(before ?? "");
  // "It is book", "as friend" too.
  const isOneThing =
    COUNTABLE_THINGS.has(word) && ONE_THING_BEFORE.has(before ?? "") && !isThing(next);
  // Not a pair: "we are brother and sister".
  const isPair = next === "and" || next === "or";
  if ((isJob || isOneThing) && !isPair) {
    const article = anOrA(word);
    return fix(
      `${article} ${word}`,
      isJob
        ? `Saying what someone is, one person takes “a” or “an” (e.g. she is **${article}** ${word})`
        : `One thing you can count takes “a” or “an” (e.g. **${article}** ${word})`,
    );
  }
  // A describing word in between: "I bought new car" → a new car, "He is honest man" → an
  // honest man, "very good idea" → a very good idea (2026-11-25).
  if (
    (JOB_BEFORE.has(before ?? "") || ONE_THING_BEFORE.has(before ?? "")) &&
    !hasDeterminer &&
    (word === "very" || isOnlyDescribing(word))
  ) {
    let offset = 1;
    while (offset < 4 && (wordAt(offset) === "very" || isOnlyDescribing(wordAt(offset)))) {
      offset++;
    }
    const thing = wordAt(offset);
    const isOne =
      thing !== undefined &&
      (PROFESSIONS.has(thing) || COUNTABLE_THINGS.has(thing)) &&
      !isThing(wordAt(offset + 1));
    // "very" needs a describing word after it: "very good idea", not "very idea".
    if (isOne && (word !== "very" || offset >= 2)) {
      const article = anOrA(word);
      return fix(
        `${article} ${word}`,
        `One ${thing} takes “a” or “an”, before the describing word (e.g. **${article}** ${word} ${thing})`,
      );
    }
  }
  // "This is last chance" → the last; "She is only child" → the only.
  if (
    (word === "last" || word === "only") &&
    ORDINAL_THINGS.has(next ?? "") &&
    // "only one mile" means "всего лишь".
    !(word === "only" && next === "one") &&
    BE_BEFORE_A_THING.has(before ?? "")
  ) {
    return fix(
      `the ${word}`,
      `“${word}” before a thing needs “the” (e.g. **the** ${word} ${next})`,
    );
  }
  // Two words for whose: "the my friends", "a my book" → my friends.
  if (
    ["a", "an", "the"].includes(word) &&
    ["my", "your", "his", "her", "our", "their"].includes(next ?? "")
  ) {
    return fix("", `“${next}” already says whose, so “${word}” goes (e.g. ~~${word}~~ ${next})`);
  }
  // "a happiest girl" → the happiest: the top one is only one.
  if (
    (word === "a" || word === "an") &&
    next !== undefined &&
    isSuperlativeForm(next) &&
    next !== "best"
  ) {
    return fix("the", `The top one takes “the” (e.g. **the** ${next})`);
  }
  if (word !== "the" || next === undefined) {
    return undefined;
  }
  const remove = (rule: string) => fix("", rule);
  // Phrases that go without "the": "at work", "at night", "go to work", "watch TV", "by bus", "on
  // foot" (2026-11-25). Not "at the work of", "the night of the party", "by the car" (next to it).
  const goingBefore = (offset: number) =>
    ["go", "come", "get", "travel", "return", "arrive", "walk", "run", "drive"].includes(
      baseFormOf(wordAt(offset) ?? ""),
    );
  if (
    afterNext !== "of" &&
    ((before === "at" &&
      ["work", "night", "noon", "midnight"].includes(next) &&
      // "at the work upon the table" is the work itself.
      (afterNext === undefined ||
        ["today", "now", "again", "late", "early", "all", "every"].includes(afterNext))) ||
      (before === "to" && next === "work" && goingBefore(-2)) ||
      (next === "tv" && baseFormOf(before ?? "") === "watch") ||
      (before === "by" && TRANSPORT.has(next) && goingBefore(-2) && !isThing(afterNext)) ||
      (before === "on" && next === "foot" && goingBefore(-2)))
  ) {
    return remove(`“${before} ${next}” goes without “the” (e.g. ${before} ~~the~~ ${next})`);
  }
  // "in the Moscow" → in Moscow; not "the Moscow of my childhood".
  // Not "the London road": there the city describes a thing.
  if (PLACES.has(next) && afterNext !== "of" && !isThing(afterNext)) {
    return remove(
      `Names of cities and countries go without “the” (e.g. in ~~the~~ ${capitalized(next)})`,
    );
  }
  // "I speak the English" → speak English; not "the English language".
  if (
    LANGUAGES.has(next) &&
    ["speak", "learn", "study", "teach", "know", "understand"].includes(baseFormOf(before ?? "")) &&
    afterNext !== "language"
  ) {
    return remove(`Languages go without “the” (e.g. speak ~~the~~ ${capitalized(next)})`);
  }
  // "play the football" → play football; "play the piano" is right.
  if (SPORTS.has(next) && baseFormOf(before ?? "") === "play") {
    return remove(`Sports go without “the” (e.g. play ~~the~~ ${next})`);
  }
  // "at the home" → at home; not "at the home of Mr Darcy".
  if (next === "home" && before === "at" && afterNext !== "of") {
    return remove("“at home” goes without “the” (e.g. at ~~the~~ home)");
  }
  // "go to the bed" → go to bed, when it means sleeping (nothing more after it).
  const ending = afterNext === undefined || ["early", "late", "now", "soon"].includes(afterNext);
  if (next === "bed" && before === "to" && baseFormOf(wordAt(-2) ?? "") === "go" && ending) {
    return remove("“go to bed” goes without “the” (e.g. go to ~~the~~ bed)");
  }
  // "I had the breakfast" → had breakfast; not "the breakfast you made".
  if (
    MEALS.has(next) &&
    ["have", "eat"].includes(baseFormOf(before ?? "")) &&
    (ending || ["at", "with", "together", "today", "yesterday"].includes(afterNext ?? ""))
  ) {
    return remove(`Meals go without “the” (e.g. have ~~the~~ ${next})`);
  }
  // "Life is the beautiful" → is beautiful: "the" with a describing word and nothing after.
  if (
    BE_FORMS.has(before ?? "") &&
    SECTIONS.get(next) === "describing words" &&
    !isNoun(next) &&
    afterNext === undefined &&
    !isSuperlativeForm(next) &&
    // A describing word that also names a person or one of two: "Darcy was the superior", "the
    // latter" (Pride and Prejudice).
    ![
      ...["same", "first", "last", "only", "best", "worst", "rich", "poor", "young", "old"],
      ...["superior", "inferior", "elder", "former", "latter", "favourite", "favorite"],
    ].includes(next)
  ) {
    return remove(`A describing word alone goes without “the” (e.g. is ~~the~~ ${next})`);
  }
  return undefined;
}

const capitalized = (word: string) => word[0].toUpperCase() + word.slice(1);

// Verbs whose regular past is correct too ("He was hanged", "She shined her shoes"), so their
// -ed form is never flagged. Verbs like learn/learnt or dream/dreamt aren't in the list at all.
// "lie" too: "lay" is lying down, "lied" is telling a lie ("He lied to me").
const ALSO_REGULAR = new Set([
  "quit",
  "hang",
  "shine",
  "show",
  "light",
  "dive",
  "fit",
  "speed",
  "wet",
  "lie",
]);
// Wrong irregular pasts people really say: "brang", "brung", "swang", "thunk".
// Made-up comparisons and the right forms: "badder" → bad, worse, worst.
const WRONG_COMPARISONS: Record<string, [string, string, string]> = {
  badder: ["bad", "worse", "worst"],
  baddest: ["bad", "worse", "worst"],
  gooder: ["good", "better", "best"],
  goodest: ["good", "better", "best"],
  farer: ["far", "farther", "farthest"],
  farest: ["far", "farther", "farthest"],
};

const COMMON_WRONG_PASTS: Record<string, string> = {
  brang: "bring",
  brung: "bring",
  swang: "swing",
  thunk: "think",
};

const IRREGULAR_PLURALS: Record<string, string> = {
  child: "children",
  man: "men",
  woman: "women",
  foot: "feet",
  tooth: "teeth",
  mouse: "mice",
};

// A verb or noun made with the usual rule where English has an exception: "runned", "goed",
// "childs", or a past form with an extra -s, "rans". These aren't spelling mistakes but grammar
// ones, so they get a grammar tip instead of the spelling card (Liza). `past` says whether the
// sentence is about the past ("yesterday"), which decides "rans" → "ran" or "runs".
export function madeUpForm(
  word: string,
  past = false,
): { right: string; rule: string } | undefined {
  const lowercase = word.toLowerCase();
  // A real word isn't made up, even if it looks like one: "bed" isn't "be" + d, "seed" isn't
  // "see" + d (Liza: "She lay on the bed" showed "bed → was").
  if (DICTIONARY.has(lowercase)) {
    return undefined;
  }
  const pastFix = (base: string) => ({
    right: pastOf(base),
    rule: `Past Simple: ${base} becomes **${pastOf(base)}**`,
  });
  // "badder" → worse, "gooder" → better
  const comparison = WRONG_COMPARISONS[lowercase];
  if (comparison !== undefined) {
    const [base, more, most] = comparison;
    const right = lowercase.endsWith("est") ? most : more;
    const forms = [base, more, most].map((form) => (form === right ? `**${form}**` : form));
    return { right, rule: `“${base}” has special forms for comparing (e.g. ${forms.join(" → ")})` };
  }
  const wrong = COMMON_WRONG_PASTS[lowercase];
  if (wrong !== undefined) {
    return pastFix(wrong);
  }
  if (lowercase.endsWith("ed")) {
    const stem = lowercase.slice(0, -2);
    const bases = [
      stem,
      stem + "e",
      /([^aeiou])\1$/.test(stem) ? stem.slice(0, -1) : "",
      lowercase.endsWith("ied") ? lowercase.slice(0, -3) + "y" : "", // "flied" → fly
    ];
    const base = bases.find(
      (candidate) => IRREGULAR.has(candidate) && !ALSO_REGULAR.has(candidate),
    );
    if (base !== undefined && pastOf(base) !== lowercase) {
      return pastFix(base);
    }
    // A past with -ed on top: "tooked" → took, "wented" → went.
    const doublePast = [...IRREGULAR].find(
      ([verb, [pastForm]]) =>
        pastForm !== verb && (lowercase === pastForm + "ed" || lowercase === pastForm + "d"),
    );
    if (doublePast !== undefined && !ALSO_REGULAR.has(doublePast[0])) {
      return pastFix(doublePast[0]);
    }
  }
  if (lowercase.endsWith("s")) {
    const withoutS = lowercase.slice(0, -1);
    // "cuts" is a real form ("cut" is its own past), so only pasts unlike their base count. And
    // not a past that is also a thing of its own: "roses" (роза), "bits", "thoughts", "grounds"
    // are plurals, not "rose" + s (found in Alice and Tom Sawyer).
    const isAlsoAThing = (DICTIONARY.get(withoutS) ?? []).some(
      (meaning) => !meaning.russian.includes("(от "),
    );
    const base = isAlsoAThing
      ? undefined
      : [...IRREGULAR].find(
          ([verb, [pastForm]]) => pastForm === withoutS && pastForm !== verb,
        )?.[0];
    if (base !== undefined) {
      return past
        ? {
            right: withoutS,
            rule: `Past Simple: ${base} becomes **${withoutS}**`,
          }
        : {
            right: sFormOf(base),
            rule: `Present Simple: after he, she or it, the verb ends with s (e.g. she ${withBoldS(sFormOf(base))})`,
          };
    }
    // "childrens" → children: the special plural already means more than one.
    const plural = Object.values(IRREGULAR_PLURALS).find((form) => form === withoutS);
    if (plural !== undefined) {
      return {
        right: plural,
        rule: `“${plural}” is already plural, so it's used without s (e.g. two ${plural})`,
      };
    }
    const singular = Object.keys(IRREGULAR_PLURALS).find((noun) => noun === withoutS);
    if (singular !== undefined) {
      return {
        right: IRREGULAR_PLURALS[singular],
        rule: `“${singular}” has a special plural (e.g. one ${singular}, two ${IRREGULAR_PLURALS[singular]})`,
      };
    }
  }
  return undefined;
}

// Whether a word that isn't a real word is a grammar mistake rather than a spelling one:
// "runned", "rans", "childs", "informations". Those get a grammar tip, not the spelling card.
export function isGrammarNotSpelling(word: string): boolean {
  return madeUpForm(word) !== undefined || NO_PLURAL[word.toLowerCase()] !== undefined;
}

interface Word {
  text: string; // lowercase
  index: number; // token position
}

// ---- Mistakes up to B1–B2, many typical for Russian speakers ------------------------------

// Nouns that have no plural: "informations" → information.
const NO_PLURAL: Record<string, string> = {
  informations: "information",
  advices: "advice",
  furnitures: "furniture",
  homeworks: "homework",
  knowledges: "knowledge",
  equipments: "equipment",
  luggages: "luggage",
  baggages: "baggage",
  evidences: "evidence",
  feedbacks: "feedback",
  softwares: "software",
  traffics: "traffic",
  researches: "research",
  newses: "news",
};
// Nouns that never take "a": "a advice" → advice.
const NEVER_A = new Set([
  "advice",
  "information",
  "furniture",
  "homework",
  "knowledge",
  "equipment",
  "luggage",
  "news",
  "weather",
  "music",
  "bread",
  "money",
  "rice",
  "traffic",
  "fun",
  "luck",
  "progress",
  "research",
  "evidence",
  "feedback",
  "software",
]);
const OBJECT_PRONOUNS = new Set(["me", "him", "her", "us", "them"]);
// "she" → "her" after "with" or an action: Russian marks this with an ending (она/её), so it's
// a common slip for Russian speakers (classmates, 11/03).
const OBJECT_FORM: Record<string, string> = {
  i: "me",
  he: "him",
  she: "her",
  we: "us",
  they: "them",
};
// Words like "with": a pronoun right after them is the one something is done to.
// ("after", "before", "until", "since" and "for" can also start a new part: "after he left".)
// Words that start a thing, so the next word or the one after is a thing: "no stranger land".
const THING_STARTS = new Set(
  "a an the no my your his her our their this that these those every some any".split(" "),
);
const BEFORE_OBJECT = new Set([
  "with",
  "for",
  "to",
  "at",
  "of",
  "about",
  "from",
  "without",
  "among",
  "into",
  "onto",
  "toward",
  "towards",
  "behind",
  "near",
  "beside",
  "under",
  "after",
  "before",
  "until",
  "since",
  "by",
  "against",
  "around",
  "through",
  "upon",
  "in",
  "on",
]);
// Words that end an expression after its object: "picked her up", "turn them off".
const PARTICLES = new Set(["up", "down", "out", "off", "away", "back", "over", "around"]);
// Words that can follow the object of an action: "called us yesterday", "love her too".
const AFTER_OBJECT = new Set(["yesterday", "today", "tomorrow", "tonight", "again", "too", "now"]);
const TIME_UNITS = new Set([
  "second",
  "seconds",
  "minute",
  "minutes",
  "hour",
  "hours",
  "day",
  "days",
  "week",
  "weeks",
  "month",
  "months",
  "year",
  "years",
  "while",
]);
const AMOUNT_WORDS = new Set([...NUMBERS, "a", "an", "one", "few", "several", "many"]);
// Verbs followed by -ing ("enjoy swimming") and by "to" ("want to go").
const ING_AFTER = new Set([
  "enjoy",
  "finish",
  "avoid",
  "mind",
  "suggest",
  "keep",
  "consider",
  "practise",
  "practice",
  "miss",
  "imagine",
  "deny",
  "risk",
  "recommend",
  "admit",
  "dislike",
  "quit",
]);
const TO_AFTER = new Set([
  "want",
  "decide",
  "hope",
  "plan",
  "agree",
  "refuse",
  "promise",
  "learn",
  "expect",
  "manage",
  "offer",
  "afford",
  "seem",
  "wish",
  "choose",
  "pretend",
  "tend",
  "deserve",
  "intend",
]);
// Verbs about a state, not an action, which don't take -ing: "I am knowing" → I know.
// ("love" and "like" aren't here: "I'm loving it" is fine in modern English.)
const STATIVE = new Set([
  "know",
  "want",
  "hate",
  "need",
  "understand",
  "believe",
  "remember",
  "prefer",
  "own",
  "belong",
  "mean",
  "seem",
  "agree",
  "recognize",
  "recognise",
  "doubt",
  "contain",
]);
// Verbs that describe what something is like, not how it's done, so "good" after them is fine.
const LINKING = new Set([
  "be",
  "look",
  "seem",
  "feel",
  "sound",
  "taste",
  "smell",
  "become",
  "get",
  "appear",
  "stay",
  "remain",
  "turn",
  "grow",
  "keep",
]);
// make / do / take with the nouns they go with: "do homework", "make a mistake", "take a photo".
const DO_NOUNS = new Set([
  "homework",
  "housework",
  "sport",
  "sports",
  "exercise",
  "exercises",
  "business",
  "shopping",
  "dishes",
  "favour",
  "favor",
  "best",
  "research",
  "job",
  "work",
  "yoga",
  "laundry",
]);
const MAKE_NOUNS = new Set([
  "mistake",
  "mistakes",
  "decision",
  "decisions",
  "noise",
  "friends",
  "money",
  "progress",
  "effort",
  "promise",
  "promises",
  "plan",
  "plans",
  "choice",
  "choices",
  "excuse",
  "excuses",
  "call",
  "suggestion",
  "difference",
  "fortune",
  "joke",
  "jokes",
  "speech",
  "complaint",
]);
const TAKE_NOUNS = new Set([
  "photo",
  "photos",
  "picture",
  "pictures",
  "shower",
  "break",
  "exam",
  "exams",
  "seat",
  "nap",
  "bus",
  "taxi",
  "train",
  "medicine",
  "risk",
  "risks",
]);
// Words that start a question: "Where you are going?" → Where are you going?
const QUESTION_WORDS = new Set(["where", "what", "when", "why", "how", "which", "whose"]);
const SUBJECT_PRONOUNS = new Set(["i", "you", "he", "she", "it", "we", "they"]);
const QUESTION_HELPERS = new Set([
  "am",
  "is",
  "are",
  "was",
  "were",
  "can",
  "could",
  "will",
  "would",
  "should",
  "have",
  "has",
  "had",
  "must",
  "may",
  "might",
  "can't",
  "won't",
  "don't",
  "doesn't",
  "didn't",
  "isn't",
  "aren't",
  "wasn't",
  "weren't",
  "couldn't",
  "wouldn't",
  "shouldn't",
  "haven't",
  "hasn't",
]);
// Words before "if" / "when" that would make it a question inside a sentence, where "will" is
// fine: "I don't know if he will come".
const CONJUNCTIONS_AT_START = new Set(["if", "when", "unless", "before", "after", "until", "once"]);
// Verbs and describing words with the preposition that goes with them, where Russian speakers
// often use another one: "depend of" → depend on.
const PREPOSITION_AFTER: Record<string, { wrong: string[]; right: string }> = {
  depend: { wrong: ["of", "from"], right: "on" },
  married: { wrong: ["with", "on"], right: "to" },
  interested: { wrong: ["about", "for", "to", "on", "with"], right: "in" },
  afraid: { wrong: ["from", "about"], right: "of" },
  proud: { wrong: ["with", "for", "about"], right: "of" },
  similar: { wrong: ["with", "on"], right: "to" },
  different: { wrong: ["of", "with"], right: "from" },
  consist: { wrong: ["from", "with"], right: "of" },
  congratulate: { wrong: ["with", "for"], right: "on" },
  good: { wrong: ["in"], right: "at" },
  bad: { wrong: ["in"], right: "at" },
  arrive: { wrong: ["to"], right: "at" },
};

// The same form of another verb: "made" → "did", "making" → "doing".
function inSameForm(form: string, newBase: string): string {
  const base = baseFormOf(form);
  if (form === base) return newBase;
  if (form === sFormOf(base)) return sFormOf(newBase);
  if (form === ingFormOf(base)) return ingFormOf(newBase);
  if (form === thirdFormOf(base) && form !== pastOf(base)) return thirdFormOf(newBase);
  return pastOf(newBase);
}

// Whether a word is a form of this verb, even when the verb isn't in our dictionary:
// "discussed" is a form of "discuss".
function isFormOf(word: string, verb: string): boolean {
  const irregularForms: string[] = IRREGULAR.get(verb) ?? [];
  return word === verb || verbForms(verb).includes(word) || irregularForms.includes(word);
}

interface Context {
  word: string;
  // The word as written, with its capital letter: "London".
  originalAt: (offset: number) => string | undefined;
  at: number;
  position: number;
  words: Word[];
  partStart: number;
  isQuestion: boolean;
  wordAt: (offset: number) => string | undefined;
  indexAt: (offset: number) => number;
  fix: (right: string, rule: string, to?: number, from?: number) => GrammarFix;
}

// Tenses (Liza, 2026-11-25: "does it work for all tenses?"). Each rule needs a clear sign in the
// sentence, a time word or a helper, so a correct sentence in another tense stays free.
const RIGHT_NOW = ["now", "currently"];
const FOR_A_WHILE = /^(minute|hour|day|week|month|year)s$/;
const LASTING_STATES = new Set("know live work be have teach study love wait own stay".split(" "));
// "I'm staying for two weeks" is a plan, not how long so far.
const TRIPS = new Set("go leave stay come travel fly visit".split(" "));
const IF_STATES = new Set(["have", "be", "know", "own", "live", "understand"]);
const THING_STARTERS = new Set("a an the my your his her our their some".split(" "));

function tenseFix(context: Context): GrammarFix | undefined {
  const { word, wordAt, indexAt, fix } = context;
  const sentence = context.words.map((other) => other.text);
  const before = wordAt(-1);
  const next = wordAt(1);
  const base = baseFormOf(word);
  const startsPart = (offset: number) => context.at + offset === context.partStart;
  const pastTime =
    sentence.some((other) => PAST_TIME.has(other)) ||
    sentence.some((other, index) => other === "last" && LAST_TIME.has(sentence[index + 1] ?? ""));
  const forAWhile = sentence.some(
    (other, index) =>
      other === "for" &&
      (HOW_MANY.test(sentence[index + 1] ?? "") || /^\d+$/.test(sentence[index + 1] ?? "")) &&
      FOR_A_WHILE.test(sentence[index + 2] ?? ""),
  );
  // Right after the word: "cook at the moment", "read now".
  const nowAfter =
    RIGHT_NOW.includes(next ?? "") ||
    (next === "at" && wordAt(2) === "the" && wordAt(3) === "moment");

  // "I am read a book" → reading: only a word that is nothing but an action, with a thing after
  // it; "She is cook at the moment" → cooking: a thing that's also an action, with "now" right
  // after. Not "was open", "is like", "was left", "there is hope" (found in four books).
  // Not a third form that looks like the base with no thing after it: "was overcome with grief"
  // (A Christmas Carol); "I am read a book" still is.
  if (
    BE_FORMS.has(before ?? "") &&
    word === base &&
    canBeVerb(word) &&
    !STATE_VERBS.has(word) &&
    (thirdFormOf(word) !== word ||
      !IRREGULAR.has(word) ||
      THING_STARTERS.has(next ?? "") ||
      OBJECT_PRONOUNS.has(next ?? ""))
  ) {
    // Not "that": "the door was open that he might keep his eye on him" (A Christmas Carol).
    const isPureAction =
      isActionOnly(word) && (THING_STARTERS.has(next ?? "") || OBJECT_PRONOUNS.has(next ?? ""));
    const isActionNow = nowAfter && !isDescribingWord(word) && !isPastOfAnotherVerb(word);
    if ((isPureAction || isActionNow) && !["be", "do", "have", "can"].includes(word)) {
      const ing = ingFormOf(word);
      return fix(
        ing,
        `Continuous: after “${before}”, an action takes -ing (e.g. ${before} **${ing}**)`,
      );
    }
  }

  // "It rain now" → is raining: a slip already, and "now" says which tense it should be. A
  // sentence right without "now" never gets a box for it ("Now you tell me", "I take it now").
  const subject = before;
  const isAgreementSlip =
    (["he", "she", "it"].includes(subject ?? "") && word === base && canBeVerb(word)) ||
    (["i", "you", "we", "they"].includes(subject ?? "") && isSVerbForm(word));
  if (
    isAgreementSlip &&
    nowAfter &&
    startsPart(-1) &&
    !STATE_VERBS.has(base) &&
    !STAYS_IN_PRESENT.has(base) &&
    !["be", "do", "have"].includes(base)
  ) {
    const be = subject === "i" ? "am" : ["he", "she", "it"].includes(subject!) ? "is" : "are";
    const ing = ingFormOf(base);
    return fix(
      `${be} ${ing}`,
      `Present Continuous: “now” means it's happening, so use “${be}” + -ing (e.g. ${be} **${ing}**)`,
    );
  }

  // "I have seen him yesterday" → I saw him. Only "have"/"has" right after the person: not "had
  // seen… last week", "must have met long ago" or "I've got the keys" (found in four books).
  if ((word === "have" || word === "has") && SUBJECT_PRONOUNS.has(before ?? "") && pastTime) {
    const nextBase = baseFormOf(next ?? "");
    if (
      next !== undefined &&
      canBeVerb(nextBase) &&
      thirdFormOf(nextBase) === next &&
      nextBase !== next &&
      next !== "got"
    ) {
      const past =
        nextBase === "be"
          ? ["i", "he", "she", "it"].includes(before!)
            ? "was"
            : "were"
          : pastOf(nextBase);
      return fix(
        past,
        `Past Simple: with a finished time like “yesterday”, use **${past}**, not “${word} ${next}”`,
        indexAt(1),
      );
    }
  }

  // "Have you ever went to Paris?" → gone: a question starting with "have".
  const haveStarts =
    (HAVE_FORMS.has(wordAt(-2) ?? "") && startsPart(-2) && SUBJECT_PRONOUNS.has(before ?? "")) ||
    (HAVE_FORMS.has(wordAt(-3) ?? "") &&
      startsPart(-3) &&
      SUBJECT_PRONOUNS.has(wordAt(-2) ?? "") &&
      before === "ever");
  if (haveStarts && pastOf(base) === word && thirdFormOf(base) !== word) {
    const third = thirdFormOf(base);
    return fix(
      third,
      `Present Perfect: after “have”, the 3rd form (e.g. have you ever **${third}**)`,
    );
  }

  // "She has been work here" → has been working.
  if (
    before === "been" &&
    HAVE_FORMS.has(wordAt(-2) ?? "") &&
    word === base &&
    isActionOnly(word) &&
    thirdFormOf(word) !== word
  ) {
    const ing = ingFormOf(word);
    return fix(ing, `Present Perfect Continuous: “have been” + -ing (e.g. has been **${ing}**)`);
  }

  // "I am waiting for two hours" → have been waiting: how long so far.
  if (
    ["am", "is", "are"].includes(word) &&
    forAWhile &&
    isIngVerbForm(next ?? "") &&
    !TRIPS.has(baseFormOf(next ?? "")) &&
    SUBJECT_PRONOUNS.has(before ?? "") &&
    startsPart(-1)
  ) {
    const have = ["he", "she", "it"].includes(before!) ? "has" : "have";
    return fix(
      `${have} been`,
      `Present Perfect Continuous: “for” + a time so far takes “${have} been” (e.g. ${have} been ${next})`,
    );
  }

  // "I know him for ten years" → have known: a state that lasts until now.
  if (
    forAWhile &&
    SUBJECT_PRONOUNS.has(before ?? "") &&
    startsPart(-1) &&
    (word === base || isSVerbForm(word)) &&
    LASTING_STATES.has(base) &&
    !["be", "have"].includes(base) &&
    !sentence.some((other) => HABIT_WORDS.has(other))
  ) {
    const have = ["he", "she", "it"].includes(before!) ? "has" : "have";
    const third = thirdFormOf(base);
    return fix(
      `${have} ${third}`,
      `Present Perfect: “for” + a time until now takes “${have}” (e.g. ${have} **${third}**)`,
    );
  }

  // "If I would have money" → If I had money: only an "if" that starts the part, not "asked if
  // she would" (= whether) or "as if he would"; not "you" ("if you would like" is polite).
  if (
    word === "would" &&
    next !== undefined &&
    wordAt(-2) === "if" &&
    startsPart(-2) &&
    SUBJECT_PRONOUNS.has(before ?? "") &&
    before !== "you" &&
    // Only a state: "if I would present him" means "if I were willing to" (Pride and Prejudice).
    IF_STATES.has(next)
  ) {
    const past = next === "be" ? "were" : pastOf(next);
    return fix(past, `After “if”, use the past, not “would” (e.g. if I **${past}**)`, indexAt(1));
  }
  return undefined;
}

// A word that is only an action: "read", "write", not "open" (describing), "hope" (a thing),
// "left" (a past) or "like" (also "как").
function isActionOnly(word: string): boolean {
  const meanings = DICTIONARY.get(word) ?? [];
  return (
    canBeVerb(word) &&
    SECTIONS.get(word) === "verbs" &&
    !isPastOfAnotherVerb(word) &&
    meanings.every((meaning) => meaning.partOfSpeech !== "noun") &&
    !isAlsoNounOrDescribing(word) &&
    !isDescribingWord(word)
  );
}
const isDescribingWord = (word: string) =>
  SECTIONS.get(word) === "describing words" || isAdjective(DICTIONARY.get(word) ?? []);

const isSVerbForm = (word: string) => {
  const base = baseFormOf(word);
  return base !== word && canBeVerb(base) && sFormOf(base) === word;
};
const isIngVerbForm = (word: string) => {
  const base = baseFormOf(word);
  return base !== word && canBeVerb(base) && ingFormOf(base) === word;
};

// Mistakes up to B1–B2 that are about one word and its close neighbours.
function intermediateFix(context: Context): GrammarFix | undefined {
  const { word, wordAt, indexAt, fix } = context;
  const next = wordAt(1);
  const before = wordAt(-1);
  const baseOfWord = baseFormOf(word);

  // "He picked she up", "Come with we", "Between you and I" → her, us, me
  const objectForm = OBJECT_FORM[word];
  if (objectForm !== undefined && before !== undefined) {
    const shown = word === "i" ? "I" : word;
    // "for they haven't got much evidence", "for I never was so small": "for" can mean
    // "because", and the pronoun does the next verb, so it stays (found in Alice).
    const verbAfter = IN_BETWEEN.has(next ?? "") || /ly$/.test(next ?? "") ? wordAt(2) : next;
    const startsNewPart =
      verbAfter !== undefined &&
      (BE_FORMS.has(verbAfter) ||
        MODALS.has(verbAfter) ||
        DO_FORMS.has(verbAfter) ||
        HAVE_FORMS.has(verbAfter) ||
        verbAfter.endsWith("n't") ||
        canBeVerb(baseFormOf(verbAfter)) ||
        // a past: "before he struck wood", "for she thought" (думал, от think), or "before he
        // contributed", which the word list doesn't have
        isPastOfAnotherVerb(verbAfter) ||
        [...IRREGULAR.values()].some(([past]) => past === verbAfter) ||
        verbAfter.endsWith("ed"));
    if (before === "and" && wordAt(-3) === "between") {
      return fix(
        objectForm,
        `After “between”, use “${objectForm}”, not “${shown}” (e.g. between ${wordAt(-2)} and **${objectForm}**)`,
      );
    }
    // "By and by they separated": "by and by" means "after a while" (found in Tom Sawyer).
    const isByAndBy = before === "by" && wordAt(-2) === "and" && wordAt(-3) === "by";
    if (BEFORE_OBJECT.has(before) && !startsNewPart && !isByAndBy) {
      return fix(
        objectForm,
        `After “${before}”, use “${objectForm}”, not “${shown}” (e.g. ${before} **${objectForm}**)`,
      );
    }
    // After an action, at the end or before "up" or "yesterday": not "is he", "said he", "so do I".
    const isAction =
      canBeVerb(baseFormOf(before)) &&
      !BE_FORMS.has(before) &&
      !MODALS.has(before) &&
      !DO_FORMS.has(before) &&
      !HAVE_FORMS.has(before) &&
      baseFormOf(before) !== "say" &&
      // "no stranger land I now must part": after "no", "the" or "my" it's a thing, not an action
      // (Tom Sawyer, 2026-11-23).
      ![wordAt(-2), wordAt(-3)].some((other) => THING_STARTS.has(other ?? ""));
    const endsAfterIt = next === undefined || PARTICLES.has(next) || AFTER_OBJECT.has(next);
    if (isAction && endsAfterIt) {
      const particle = next !== undefined && PARTICLES.has(next) ? ` ${next}` : "";
      return fix(
        objectForm,
        `After an action, use “${objectForm}”, not “${shown}” (e.g. ${before} **${objectForm}**${particle})`,
      );
    }
  }
  // "informations" → information
  if (NO_PLURAL[word] !== undefined) {
    return fix(
      NO_PLURAL[word],
      `“${NO_PLURAL[word]}” has no plural (e.g. some ${NO_PLURAL[word]})`,
    );
  }
  // "a advice" → advice
  // Past describing words too: "a new furniture", "an useful advice".
  let nounOffset = 1;
  const isDescribing = (other: string) =>
    SECTIONS.get(other) === "describing words" || /(ful|ous|ive|less)$/.test(other);
  while (isDescribing(wordAt(nounOffset) ?? "")) nounOffset++;
  const noun = wordAt(nounOffset);
  if ((word === "a" || word === "an") && noun !== undefined && NEVER_A.has(noun)) {
    const words = Array.from({ length: nounOffset }, (_, index) => wordAt(index + 1)).join(" ");
    return fix(
      "",
      `“${noun}” can't be counted, so it goes without “${word}” (e.g. ~~${word}~~ ${words})`,
    );
  }
  // "a little friends" → a few; "a few water" → a little
  if (before === "a" && next !== undefined) {
    if (word === "little" && pluralBase(next) !== undefined) {
      return fix("few", `Use “a few” for things you can count (e.g. a few ${next})`);
    }
    if (word === "few" && UNCOUNTABLE.has(next)) {
      return fix("little", `Use “a little” for things you can't count (e.g. a little ${next})`);
    }
  }
  // "every days" → day
  if ((before === "every" || before === "each") && pluralBase(word) !== undefined) {
    return fix(
      pluralBase(word)!,
      `After “${before}” comes one thing (e.g. ${before} ${pluralBase(word)})`,
    );
  }
  // "the same like" → as
  if (word === "like" && before === "same") {
    return fix("as", "“the same” always goes with “as” (e.g. the same as mine)");
  }
  // "for 2010" → since; "since five years" → for
  if (word === "for" && next !== undefined && /^\d{4}$/.test(next)) {
    return fix("since", "“since” goes with a starting time (e.g. since 2010)");
  }
  if (
    word === "since" &&
    next !== undefined &&
    AMOUNT_WORDS.has(next) &&
    TIME_UNITS.has(wordAt(2) ?? "")
  ) {
    return fix("for", "“for” goes with how long something lasts (e.g. for five years)");
  }

  // Prepositions: "depend of" → on, "married with" → to, "good in" → at
  const rule = Object.entries(PREPOSITION_AFTER).find(
    ([key]) => before !== undefined && isFormOf(before, key),
  )?.[1];
  if (rule !== undefined && rule.wrong.includes(word)) {
    const key = before!;
    // "arrive in London" (a city), "arrive at the station"
    const right = isFormOf(key, "arrive")
      ? /^\p{Lu}/u.test(context.originalAt(1) ?? "")
        ? "in"
        : "at"
      : rule.right;
    const why = isFormOf(key, "arrive")
      ? "“arrive” goes with “in” for cities and “at” for places (e.g. arrive in London)"
      : `“${key in PREPOSITION_AFTER ? key : baseFormOf(key)}” always goes with “${right}” (e.g. ${key} ${right})`;
    return fix(right, why);
  }
  // "discuss about" → discuss
  if (word === "about" && before !== undefined && isFormOf(before, "discuss")) {
    return fix("", `“discuss” goes without “about” (e.g. ${before} ~~about~~ ${next ?? "it"})`);
  }
  // "call to me" → call me
  if (
    word === "to" &&
    before !== undefined &&
    isFormOf(before, "call") &&
    OBJECT_PRONOUNS.has(next ?? "")
  ) {
    return fix("", `“call” goes without “to” (e.g. ${before} ~~to~~ ${next})`);
  }
  // "listen music" → listen to music; "wait me" → wait for me; "explain me" → explain to me
  const needsPreposition: Record<string, string> = { listen: "to", wait: "for", explain: "to" };
  const missing = needsPreposition[baseOfWord];
  if (missing !== undefined && next !== undefined && canBeVerb(baseOfWord)) {
    const isObject =
      OBJECT_PRONOUNS.has(next) ||
      (baseOfWord === "wait" && next === "you") ||
      (baseOfWord === "listen" && (isNoun(next) || DETERMINERS_FOR_NOUNS.has(next)));
    const alreadyThere = ["to", "for", "carefully", "out", "up", "and", "but"].includes(next);
    // "He listened a moment", "listen a whole minute": for how long, not what (Tom Sawyer).
    const forHowLong = [next, wordAt(2), wordAt(3)].some((other) =>
      /^(moment|minute|second|while|hour|instant|time)s?$/.test(other ?? ""),
    );
    if (
      isObject &&
      !alreadyThere &&
      !forHowLong &&
      !(baseOfWord === "explain" && !OBJECT_PRONOUNS.has(next))
    ) {
      return fix(
        `${word} ${missing}`,
        `“${baseOfWord}” always goes with “${missing}” (e.g. ${word} ${missing} ${next})`,
      );
    }
  }
  // "she said me" → told me
  if (baseOfWord === "say" && next !== undefined && ["me", "him", "us", "them"].includes(next)) {
    return fix(
      inSameForm(word, "tell"),
      `We tell a person, and say words (e.g. ${inSameForm(word, "tell")} me, ${word} hello)`,
    );
  }

  // make / do / take: "make homework" → do, "do a mistake" → make, "make a photo" → take
  if (baseOfWord === "make" || baseOfWord === "do") {
    let offset = 1;
    while (
      DETERMINERS_FOR_NOUNS.has(wordAt(offset) ?? "") ||
      SECTIONS.get(wordAt(offset) ?? "") === "describing words"
    )
      offset++;
    const noun = wordAt(offset);
    const right =
      noun === undefined
        ? undefined
        : DO_NOUNS.has(noun) && baseOfWord === "make"
          ? "do"
          : MAKE_NOUNS.has(noun) && baseOfWord === "do"
            ? "make"
            : TAKE_NOUNS.has(noun)
              ? "take"
              : undefined;
    // "do the dishes" and "make a mistake" need the noun right after a short phrase.
    if (right !== undefined && noun !== undefined && offset <= 3) {
      const shown = inSameForm(word, right);
      const why =
        right === "do"
          ? `We do tasks and work, and make things we create (e.g. ${shown} ${noun}, make a cake)`
          : `“${noun}” always goes with “${right}” (e.g. ${shown} a ${noun.replace(/s$/, "")})`;
      return fix(shown, why);
    }
  }

  // "enjoy to swim" → enjoy swimming
  // Not after "was" or "were": "were considered to be locked" (Tom Sawyer).
  if (
    word === "to" &&
    before !== undefined &&
    ING_AFTER.has(baseFormOf(before)) &&
    !BE_FORMS.has(wordAt(-2) ?? "") &&
    next !== undefined &&
    baseFormOf(next) === next &&
    canBeVerb(next)
  ) {
    return fix(
      ingFormOf(next),
      `After “${baseFormOf(before)}” comes a verb with -ing (e.g. ${baseFormOf(before)} ${ingFormOf(next)})`,
      indexAt(1),
    );
  }
  // "want going" → want to go
  if (
    before !== undefined &&
    TO_AFTER.has(baseFormOf(before)) &&
    word.endsWith("ing") &&
    baseOfWord !== word &&
    canBeVerb(baseOfWord)
  ) {
    return fix(
      `to ${baseOfWord}`,
      `After “${baseFormOf(before)}” comes “to” and a verb (e.g. ${baseFormOf(before)} to ${baseOfWord})`,
    );
  }

  // "I am knowing" → I know
  if (BE_FORMS.has(word) && next !== undefined && next.endsWith("ing")) {
    const stative = baseFormOf(next);
    const subject = before;
    if (STATIVE.has(stative) && subject !== undefined && SUBJECT_PRONOUNS.has(subject)) {
      const past = word === "was" || word === "were";
      const singular = ["he", "she", "it"].includes(subject);
      const right = past ? pastOf(stative) : singular ? sFormOf(stative) : stative;
      return fix(
        right,
        `“${stative}” is a state, so it always goes without -ing (e.g. ${subject === "i" ? "I" : subject} ${right})`,
        indexAt(1),
      );
    }
  }

  // "If it will rain" → If it rains (at the start of a sentence)
  if (word === "will" && next !== undefined && isBaseVerb(next)) {
    const conjunction = wordAt(-2);
    const subject = before;
    if (
      conjunction !== undefined &&
      CONJUNCTIONS_AT_START.has(conjunction) &&
      context.at - 2 === context.partStart &&
      subject !== undefined &&
      SUBJECT_PRONOUNS.has(subject)
    ) {
      const right = ["he", "she", "it"].includes(subject) ? sFormOf(next) : next;
      return fix(
        right,
        `After “${conjunction}”, the future goes without “will” (e.g. ${conjunction} ${subject === "i" ? "I" : subject} ${right})`,
        indexAt(1),
      );
    }
  }

  // "Where you are going?" → Where are you going?
  if (
    context.isQuestion &&
    SUBJECT_PRONOUNS.has(word) &&
    QUESTION_WORDS.has(before ?? "") &&
    context.at - 1 === context.partStart &&
    // Only a question of its own: "when they had been running" and "tell me why you are
    // painting" are part of another sentence (found in Alice).
    context.partStart === 0 &&
    next !== undefined &&
    QUESTION_HELPERS.has(next)
  ) {
    const swapped = `${next} ${word === "i" ? "I" : word}`;
    const question = [before!.charAt(0).toUpperCase() + before!.slice(1), swapped, wordAt(2)];
    return fix(
      swapped,
      `In a question, the verb comes before the person (e.g. ${question.filter(Boolean).join(" ")}?)`,
      indexAt(1),
    );
  }

  // "What you want?" → What do you want? (a question with no helper word)
  if (
    context.isQuestion &&
    SUBJECT_PRONOUNS.has(word) &&
    QUESTION_WORDS.has(before ?? "") &&
    context.at - 1 === context.partStart &&
    next !== undefined &&
    isBaseVerb(next) &&
    !QUESTION_HELPERS.has(next) &&
    !MODALS.has(next) &&
    !BE_FORMS.has(next)
  ) {
    const helper = ["he", "she", "it"].includes(word) ? "does" : "do";
    const person = word === "i" ? "I" : word;
    const questionWord = before!.charAt(0).toUpperCase() + before!.slice(1);
    return fix(
      `${helper} ${person}`,
      `In a question, “${helper}” comes before the person (e.g. ${questionWord} ${helper} ${person} ${next}?)`,
    );
  }

  // "He speaks English good." → well
  // Not after "a" or "the", where "good" describes a thing: "a good, generous prayer" (Tom Sawyer).
  // Nor after "of", "for", "no" or "any", where it's a thing (добро): "a harvest of good", "for
  // good" (Tom Sawyer).
  const describesAThing = ["a", "an", "the", "such", "very", "of", "for", "no", "any"].includes(
    before ?? "",
  );
  if (word === "good" && next === undefined && !describesAThing) {
    const earlier = context.words.slice(context.partStart, context.at).map((other) => other.text);
    const verbs = earlier.filter(
      (other) => canBeVerb(baseFormOf(other)) && SECTIONS.get(baseFormOf(other)) === "verbs",
    );
    const hasLinking = earlier.some(
      (other) => LINKING.has(baseFormOf(other)) || BE_FORMS.has(other),
    );
    if (verbs.length > 0 && !hasLinking) {
      return fix(
        "well",
        "“well” tells how you do something, “good” describes a thing (e.g. speaks well, a good book)",
      );
    }
  }

  const tense = tenseFix(context);
  if (tense !== undefined) {
    return tense;
  }

  // "I live here since 2010" → I have lived here
  const sinceLater = context.words.slice(context.at + 1).some((other) => other.text === "since");
  if (sinceLater && SUBJECT_PRONOUNS.has(before ?? "") && context.at - 1 === context.partStart) {
    const have = ["he", "she", "it"].includes(before!) ? "has" : "have";
    const shownBefore = before === "i" ? "I" : before;
    if (["am", "is", "are"].includes(word)) {
      return fix(
        `${have} been`,
        `Present Perfect: with “since”, use “${have}” (e.g. ${shownBefore} ${have} been)`,
      );
    }
    const base = baseFormOf(word);
    const isPresent = word === base || word === sFormOf(base);
    if (isPresent && SECTIONS.get(base) === "verbs") {
      const third = thirdFormOf(base);
      return fix(
        `${have} ${third}`,
        `Present Perfect: with “since”, use “${have}” (e.g. ${shownBefore} ${have} ${third})`,
      );
    }
  }

  // "I have 20 years" → I am 20 years old (only about age: nothing but "old" may follow)
  if (
    (word === "have" || word === "has") &&
    SUBJECT_PRONOUNS.has(before ?? "") &&
    next !== undefined &&
    (/^\d+$/.test(next) || NUMBERS.has(next)) &&
    (wordAt(2) === "years" || wordAt(2) === "year") &&
    (wordAt(3) === undefined || wordAt(3) === "old")
  ) {
    const be = before === "i" ? "am" : ["he", "she", "it"].includes(before!) ? "is" : "are";
    const hasOld = wordAt(3) === "old";
    const why = `In English, age goes with “am”, “is” or “are” (e.g. ${before === "i" ? "I" : before} ${be} ${next} years old)`;
    return hasOld ? fix(be, why) : fix(`${be} ${next} years old`, why, indexAt(2));
  }
  return undefined;
}

// Words that start a noun phrase: "listen the music", "make a mistake".
const DETERMINERS_FOR_NOUNS = new Set([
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
  "any",
  "no",
  "many",
  "much",
  "a",
]);

// "My mom cooks dinner and": a joining word after a part that already did something, so a new
// person can start after it. The part before has an action when a word after its first one is
// a helper ("is", "can"), a past form ("went", "cooked") or an action with -s ("cooks").
const JOINS_TWO_PARTS = new Set(["and", "but", "so", "because", "while"]);
const DETERMINERS_BEFORE_A_PERSON = new Set([
  "the",
  "my",
  "your",
  "his",
  "her",
  "our",
  "their",
  "this",
  "that",
]);
const LETS_SEE = new Set(
  "see saw seen watch watched hear heard let lets make made help helped feel felt notice noticed".split(
    " ",
  ),
);

function startsAfterJoiningWord(before: string[]): boolean {
  const joiner = before.at(-1);
  if (joiner === undefined || !JOINS_TWO_PARTS.has(joiner)) {
    return false;
  }
  const part = before.slice(1, -1);
  const isAction = (word: string) =>
    BE_FORMS.has(word) ||
    HAVE_FORMS.has(word) ||
    DO_FORMS.has(word) ||
    MODALS.has(word) ||
    [...IRREGULAR.values()].some(([past]) => past === word) ||
    (/(s|ed)$/.test(word) && canBeVerb(baseFormOf(word)));
  // The word right after the person counts too, even when it's the slip itself, so both show at
  // once: "My mom cook dinner and my dad wash".
  const afterPerson = before[DETERMINERS_BEFORE_A_PERSON.has(before[0]) ? 2 : 1];
  const actsRightAway = afterPerson !== joiner && canBeVerb(afterPerson ?? "");
  return (part.some(isAction) || actsRightAway) && !part.some((word) => LETS_SEE.has(word));
}

// The grammar fix for the word at `position`, or undefined when it's fine.
export function grammarAt(tokens: Token[], position: number): GrammarFix | undefined {
  // A capital in the middle of a sentence is a name: "Had Miss Bingley known" isn't "missed",
  // and "Hope" or "Will" aren't actions there (Pride and Prejudice, 2026-11-26). Not "I".
  const text = tokens[position]?.text ?? "";
  const isFirstWord = !tokens.slice(0, position).some((token) => token.isWord);
  if (!isFirstWord && /^\p{Lu}/u.test(text) && !/^I(['’]|$)/.test(text)) {
    return undefined;
  }
  // Words of the same part of the sentence: punctuation like a comma starts a new one.
  const words: Word[] = [];
  let partStart = 0;
  tokens.forEach((token, index) => {
    if (token.isWord) {
      words.push({ text: token.text.toLowerCase().replace(/’/g, "'"), index });
    } else if (token.text.trim() !== "" && index < position) {
      partStart = words.length;
    } else if (token.text.trim() !== "" && index > position && words.length > 0) {
      words.push({ text: "", index: -1 }); // a stop: nothing after it belongs to this part
    }
  });
  const at = words.findIndex((other) => other.index === position);
  if (at === -1) {
    return undefined;
  }
  const word = words[at].text;
  const wordAt = (offset: number) => {
    if (at + offset < partStart) {
      return undefined;
    }
    // Looking ahead stops at the end of this part of the sentence.
    for (let step = 1; step <= offset; step++) {
      if (words[at + step]?.index === -1) {
        return undefined;
      }
    }
    return words[at + offset]?.text;
  };
  const next = wordAt(1);
  const fix = (right: string, rule: string, to = position): GrammarFix => ({
    right,
    rule,
    from: position,
    to,
  });
  // The nearest word before, past words like "not" or "always": "can't really go" → "can't".
  const helperBefore = () => {
    let offset = -1;
    while (IN_BETWEEN.has(wordAt(offset) ?? "")) offset--;
    return { text: wordAt(offset), offset };
  };

  // Made-up forms: "runned" → ran, "rans" → ran (with "yesterday") or runs, "childs" → children.
  const sentenceWords = words.map((other) => other.text);
  const aboutThePast =
    sentenceWords.some((other) => PAST_TIME.has(other)) ||
    sentenceWords.some(
      (other, index) => other === "last" && LAST_TIME.has(sentenceWords[index + 1] ?? ""),
    );
  const madeUp = madeUpForm(word, aboutThePast);
  if (madeUp !== undefined) {
    // After "had", the 3rd form: "he had taked" → taken, not took (2026-11-25).
    const helperBefore = IN_BETWEEN.has(wordAt(-1) ?? "") ? wordAt(-2) : wordAt(-1);
    const verb = [...IRREGULAR].find(([, [past]]) => past === madeUp.right);
    if (HAVE_FORMS.has(helperBefore ?? "") && verb !== undefined && verb[1][1] !== madeUp.right) {
      const [base, [, third]] = verb;
      return fix(third, `After “${helperBefore}”, the 3rd form: ${base} → **${third}**`);
    }
    return fix(madeUp.right, madeUp.rule);
  }

  // Mistakes up to B1–B2: prepositions, make/do, since/for, word order, and more.
  const intermediate = intermediateFix({
    word,
    at,
    position,
    words,
    partStart,
    isQuestion: tokens.some((token) => token.text.includes("?")),
    originalAt: (offset) => {
      const index = words[at + offset]?.index;
      return index === undefined || index === -1 ? undefined : tokens[index].text;
    },
    wordAt,
    indexAt: (offset) => words[at + offset]?.index ?? position,
    fix: (right, rule, to = position, from = position) => ({ right, rule, from, to }),
  });
  if (intermediate !== undefined) {
    return intermediate;
  }

  // "I went to home" → went home: "home" after going takes no "to".
  if (
    word === "to" &&
    next === "home" &&
    ["go", "come", "get", "return", "arrive", "run", "walk", "drive", "hurry", "head"].includes(
      baseFormOf(wordAt(-1) ?? ""),
    )
  ) {
    return fix("", "After going, “home” takes no “to” (e.g. went ~~to~~ home)");
  }
  // "He goes to the home" → goes home: both words go.
  if (
    word === "to" &&
    next === "the" &&
    wordAt(2) === "home" &&
    wordAt(3) !== "of" &&
    ["go", "come", "get", "return", "arrive", "run", "walk", "drive", "hurry", "head"].includes(
      baseFormOf(wordAt(-1) ?? ""),
    )
  ) {
    return fix(
      "",
      "After going, “home” takes no “to the” (e.g. goes ~~to the~~ home)",
      words[at + 1].index,
    );
  }
  const articleFix = articleFixAt(
    word,
    wordAt,
    fix,
    words
      .slice(0, at)
      .map((other) => other.text)
      .filter((other) => other !== ""),
  );
  if (articleFix !== undefined) {
    return articleFix;
  }

  // a / an
  if ((word === "a" || word === "an") && next !== undefined) {
    if (pluralBase(next) !== undefined) {
      return fix(
        "",
        `“${word}” means one, so it goes only with one thing (e.g. ~~${word}~~ ${next})`,
      );
    }
    const vowelSound = (/^[aeiou]/.test(next) && !A_ANYWAY.test(next)) || AN_ANYWAY.test(next);
    // Words whose first letter tricks you: "an hour" (silent h), "a university" (a "y" sound).
    if (word === "a" && vowelSound) {
      return fix(
        "an",
        /^h/.test(next)
          ? `The h in “${next}” is silent, so it starts with a vowel sound and goes with “an” (e.g. an ${next})`
          : `Use “an” before a vowel sound (e.g. an ${next})`,
      );
    }
    if (word === "an" && !vowelSound) {
      const sound = /^(one|once)/.test(next) ? "w" : "y";
      return fix(
        "a",
        /^[aeiou]/.test(next)
          ? `“${next}” starts with a “${sound}” sound, so it goes with “a” (e.g. a ${next})`
          : `Use “a” before other sounds (e.g. a ${next})`,
      );
    }
    return undefined;
  }

  // Comparatives: "more better" → better, "more big" → bigger, "tall than" → taller.
  if ((word === "more" || word === "most") && next !== undefined) {
    const nextAt = words[at + 1].index;
    // "the more beautiful girl" → the most: with "the" and no "than", it's the top one.
    const hasThan = words.some((other) => other.text === "than");
    // A thing must follow: "the more beautiful girl", not "the more beautiful the dress, …".
    const thingFollows = isNoun(wordAt(2) ?? "");
    if (
      word === "more" &&
      wordAt(-1) === "the" &&
      LONG_DESCRIBING.has(next) &&
      !hasThan &&
      thingFollows
    ) {
      return fix("most", `For the top one, use “the most” (e.g. the most ${next})`);
    }
    if (word === "more" && isComparativeForm(next)) {
      return fix(next, `“${next}” already means “more” (e.g. it is ~~more~~ ${next})`, nextAt);
    }
    if (word === "most" && isSuperlativeForm(next)) {
      return fix(next, `“${next}” already means “most” (e.g. the ~~most~~ ${next})`, nextAt);
    }
    // Without "the", "most" means "very": "He was most kind" (Pride and Prejudice); and with
    // "and" it covers two words: "the most dark and mysterious way" (Tom Sawyer, 2026-11-25).
    const mostMeansVery =
      word === "most" && (wordAt(-1) !== "the" || wordAt(2) === "and" || wordAt(2) === "or");
    if (
      (SHORT_DESCRIBING.has(next) || IRREGULAR_COMPARATIVE[next] !== undefined) &&
      !mostMeansVery
    ) {
      return word === "more"
        ? fix(
            comparativeOf(next),
            `Short words take -er instead of “more” (e.g. ${comparativeOf(next)})`,
            nextAt,
          )
        : fix(
            superlativeOf(next),
            `Short words take -est instead of “most” (e.g. the ${superlativeOf(next)})`,
            nextAt,
          );
    }
  }
  if (next === "than" && wordAt(-1) !== "more" && wordAt(-1) !== "less") {
    if (SHORT_DESCRIBING.has(word) || IRREGULAR_COMPARATIVE[word] !== undefined) {
      return fix(
        comparativeOf(word),
        `Before “than”, short words take -er (e.g. ${comparativeOf(word)} than)`,
      );
    }
    if (LONG_DESCRIBING.has(word)) {
      return fix(`more ${word}`, `Before “than”, long words take “more” (e.g. more ${word} than)`);
    }
  }

  // Double negatives: "I don't have nothing" → anything.
  const anyWord = DOUBLE_NEGATIVES[word];
  // "no" only before a thing: "don't have no money", but "I can't say no".
  // "no" before a thing: "don't need no help", but not "no longer", "no one" or "say no to".
  // ("don't no the answer" is a typo for "know", which the word check shows instead.)
  const noIsBeforeThing =
    next !== undefined &&
    !DETERMINERS_FOR_NOUNS.has(next) &&
    (isNoun(next) || !["to", "longer", "more", "one", "matter", "way", "doubt"].includes(next));
  // "in less than no time" is an idiom, not a second "no" (found in Alice).
  if (anyWord !== undefined && (word !== "no" || noIsBeforeThing) && wordAt(-1) !== "than") {
    const before = words.slice(partStart, at).map((other) => other.text);
    if (before.some((other) => NEGATIVES.has(other) || other.endsWith("n't"))) {
      // "(e.g. don't know anybody)", with the words from the sentence when they're close by.
      const negative = wordAt(-2);
      const shown =
        negative !== undefined && (NEGATIVES.has(negative) || negative.endsWith("n't"))
          ? `${negative} ${wordAt(-1)} ${anyWord}`
          : `not … ${anyWord}`;
      return fix(anyWord, `English uses only one “no” word in a sentence (e.g. ${shown})`);
    }
  }

  // much / many, this / these, and plurals after numbers.
  if (next !== undefined) {
    if (word === "much" && (pluralBase(next) !== undefined || next === "people")) {
      return fix("many", `Use “many” for things you can count (e.g. many ${next})`);
    }
    if (word === "many" && UNCOUNTABLE.has(next)) {
      return fix("much", `Use “much” for things you can't count (e.g. much ${next})`);
    }
    if (word === "this" && pluralBase(next) !== undefined) {
      return fix("these", `With more than one thing, use “these” (e.g. these ${next})`);
    }
    // Not "that" joining two parts, after a verb ("not to know, that ages of labour…") or before
    // an action ("that accounts for it") (A Christmas Carol, Alice).
    const thatJoins =
      canBeVerb(baseFormOf(wordAt(-1) ?? "")) || canBeVerb(baseFormOf(next)) || wordAt(2) === "of";
    if (word === "that" && pluralBase(next) !== undefined && at === partStart && !thatJoins) {
      return fix("those", `With more than one thing, use “those” (e.g. those ${next})`);
    }
    // "these sort of things" is how many good writers say it, and in "these choice fruits" the
    // first word describes the second (Pride and Prejudice, A Christmas Carol).
    const describesNext =
      ["sort", "kind", "type"].includes(next) ||
      pluralBase(wordAt(2) ?? "") !== undefined ||
      PLURAL_NOUNS.has(wordAt(2) ?? "");
    if (word === "these" && isSingularCountable(next) && !describesNext) {
      return fix("this", `With one thing, use “this” (e.g. this ${next})`);
    }
    if (word === "those" && isSingularCountable(next) && !describesNext) {
      return fix("that", `With one thing, use “that” (e.g. that ${next})`);
    }
  }
  if (isSingularCountable(word)) {
    // The number before, past describing words: "two big dog" → dogs.
    let offset = -1;
    while (SECTIONS.get(wordAt(offset) ?? "") === "describing words") offset--;
    const number = wordAt(offset);
    // Not when another noun follows: "a two car garage".
    // Nor when the next word can name a thing: "a two or three mile current", "six capital
    // works" (Tom Sawyer, Pride and Prejudice). "them both joy": "both" points back to "them".
    const nextNamesAThing =
      isNoun(next ?? "") ||
      pluralBase(next ?? "") !== undefined ||
      (DICTIONARY.get(baseFormOf(next ?? "")) ?? []).some(
        (meaning) => meaning.partOfSpeech === "noun",
      );
    const bothPointsBack = number === "both" && OBJECT_PRONOUNS.has(wordAt(offset - 1) ?? "");
    if (number !== undefined && NUMBERS.has(number) && !nextNamesAThing && !bothPointsBack) {
      const plural = pluralOf(word);
      const rule = plural.endsWith("s")
        ? `“${number}” is plural, and plural nouns end with s (e.g. ${number} ${withBoldS(plural)})`
        : `“${word}” has a special plural (e.g. one ${word}, ${number} ${plural})`;
      return fix(plural, rule);
    }
  }

  // there is / there are
  if (["is", "are", "was", "were"].includes(word) && wordAt(-1) === "there" && next !== undefined) {
    const many =
      NUMBERS.has(next) ||
      (next === "some" && pluralBase(wordAt(2) ?? "") !== undefined) ||
      pluralBase(next) !== undefined;
    // "a lot of" counts as many or one by the thing after it: "a lot of people", "a lot of water".
    const lotOf = next === "a" && wordAt(2) === "lot" && wordAt(3) === "of";
    const thingAfterLot = wordAt(4) ?? "";
    if (lotOf) {
      const isMany = pluralBase(thingAfterLot) !== undefined || PLURAL_NOUNS.has(thingAfterLot);
      const isOne = UNCOUNTABLE.has(thingAfterLot) || NO_PLURAL[thingAfterLot] !== undefined;
      const isPast = word === "was" || word === "were";
      const right = isMany ? (isPast ? "were" : "are") : isOne ? (isPast ? "was" : "is") : word;
      const thing = `a lot of ${thingAfterLot}`;
      return right === word
        ? undefined
        : fix(
            right,
            isMany
              ? `With more than one thing, use “there ${right}” (e.g. there ${right} ${thing})`
              : `With one thing, use “there ${right}” (e.g. there ${right} ${thing})`,
          );
    }
    const one = next === "a" || next === "an" || next === "one";
    // "there was two cats" → were, in the past too.
    const isPast = word === "was" || word === "were";
    const plural = isPast ? "were" : "are";
    const single = isPast ? "was" : "is";
    const thing = [next, wordAt(2)].filter(Boolean).join(" ");
    if (word === single && many) {
      return fix(
        plural,
        `With more than one thing, use “there ${plural}” (e.g. there ${plural} ${thing})`,
      );
    }
    // "there were a Duck and a Dodo": two things joined by "and" (found in Alice).
    const joinedThings = [2, 3, 4].some((offset) => wordAt(offset) === "and");
    if (word === plural && one && !joinedThings) {
      return fix(single, `With one thing, use “there ${single}” (e.g. there ${single} ${thing})`);
    }
  }

  // "let me to go", "must to go": no "to".
  if (word === "to" && next !== undefined && isBaseVerb(next)) {
    const before = wordAt(-1);
    // "did what he could to comfort her": the helper ends its own part (Tom Sawyer).
    const endsItsPart = ["what", "all", "as", "everything", "anything", "whatever"].includes(
      wordAt(-3) ?? "",
    );
    if (before !== undefined && MODALS.has(before) && !endsItsPart)
      return fix(
        "",
        `After “${before}”, the verb comes without “to” (e.g. ${before} ~~to~~ ${next})`,
      );
    // Only with a person after "make": not "made bold to inquire", "make out to put me off"
    // (Pride and Prejudice, Tom Sawyer).
    const between = wordAt(-1) ?? "";
    const isPerson =
      OBJECT_PRONOUNS.has(between) ||
      ["you", "it", "us"].includes(between) ||
      isNoun(between) ||
      pluralBase(between) !== undefined;
    if (["let", "lets", "let's", "make", "makes", "made"].includes(wordAt(-2) ?? "") && isPerson) {
      return fix(
        "",
        `After “${wordAt(-2)} ${wordAt(-1)}”, the verb comes without “to” (e.g. ${wordAt(-2)} ${wordAt(-1)} ~~to~~ ${next})`,
      );
    }
  }

  // "I am agree" → "I agree", "he is agree" → "he agrees", "she was agree" → "she agreed".
  if (BE_FORMS.has(word) && next !== undefined && STATE_VERBS.has(next) && word !== "it's") {
    // "he's agree": the person and "is" are one word, so the fix keeps the person: "he agrees".
    const [person, ending] = word.includes("'") ? word.split("'") : [wordAt(-1), undefined];
    const endings: Record<string, string> = { m: "am", s: "is", re: "are" };
    const be = ending === undefined ? word : (endings[ending] ?? word);
    const right = be === "is" ? sFormOf(next) : be === "was" || be === "were" ? pastOf(next) : next;
    // "is" goes and its s moves to the verb: "he ~~is~~ agree**s**"; "was" makes it "agreed".
    const change =
      be === "is"
        ? `, and the s moves to “${next}” (e.g. ${shownWord(person)} ~~is~~ ${withBoldS(right)})`
        : right !== next
          ? `, and “${next}” becomes ${right} (e.g. ${shownWord(person)} ~~${be}~~ **${right}**)`
          : ` (e.g. ${shownWord(person)} ~~${be}~~ ${next})`;
    const why = `“${next}” is already a verb, so it's used without “${be}”${change}`;
    if (ending !== undefined) return fix(`${shownWord(person)} ${right}`, why, words[at + 1].index);
    // "I am agree", "they are agree": taking out "am" or "are" is enough.
    if (right === next) return fix("", why);
    return fix(right, why, words[at + 1].index);
  }

  // The verb after a helper: can / will / do / did / to + base; have + third form; am / is + ing.
  const helper = helperBefore();
  if (helper.text !== undefined && canBeVerb(baseFormOf(word))) {
    const base = baseFormOf(word);
    // "Does she goes?": the helper comes before the subject.
    const isQuestion =
      (SINGULAR.has(helper.text) || OTHERS.has(helper.text)) &&
      DO_FORMS.has(wordAt(helper.offset - 1) ?? "");
    const helperWord = isQuestion ? wordAt(helper.offset - 1)! : helper.text;
    // "I'd" is "I would" or "I had": after "had" the 3rd form is right, "I'd nearly forgotten",
    // "if he'd cared" (found in Alice and Tom Sawyer).
    const isHadWithThirdForm = /['’]d$/.test(helperWord) && word === thirdFormOf(base);
    if (
      (MODALS.has(helperWord) || DO_FORMS.has(helperWord) || isQuestion) &&
      isOtherVerbForm(word) &&
      !isIngVerb(word) &&
      !isHadWithThirdForm
    ) {
      return fix(base, `After “${helperWord}”, the verb stays simple (e.g. ${helperWord} ${base})`);
    }
    // "applies to books as well": after the word "to", "books" are things (Pride and Prejudice).
    // "to books a table" is still an action: a thing follows it.
    const isThings =
      isSVerb(word) &&
      isAlsoNounOrDescribing(baseFormOf(word)) &&
      !THING_STARTS.has(wordAt(1) ?? "");
    if (
      helperWord === "to" &&
      (isSVerb(word) || isPastVerb(word)) &&
      !isAlsoNounOrDescribing(word) &&
      !isThings
    ) {
      return fix(base, `After “to”, the verb stays simple (e.g. to ${base})`);
    }
    if (HAVE_FORMS.has(helperWord) && !isQuestion) {
      const third = thirdFormOf(base);
      const wrongForm = isPastVerb(word) || (isBaseVerb(word) && !isAlsoNounOrDescribing(word));
      if (wrongForm && word !== third) {
        const tense = helperWord === "had" ? "Past Perfect" : "Present Perfect";
        // The 3rd form is highlighted: go → went → **gone**.
        const forms = `${base} → ${pastOf(base)} → **${third}**`;
        return fix(third, `${tense}: after “${helperWord}”, use the 3rd form of ${base}: ${forms}`);
      }
    }
    // Not verbs that look the same in every form: "The book is read" is fine. And not verbs
    // that also describe: "the shop was open", "the room is clean".
    // Nor a third form that looks like the base, with "with" or "by" after it, or a longer verb
    // like "overcome": "was overcome with grief", "her good-humour was overcome" (A Christmas
    // Carol, Pride and Prejudice); "She is run." is still "running".
    const sameInEveryForm =
      (pastOf(word) === word && thirdFormOf(word) === word) ||
      (IRREGULAR.has(word) &&
        thirdFormOf(word) === word &&
        (["with", "by"].includes(next ?? "") || /^(over|under|be)/.test(word))) ||
      ALSO_DESCRIBING.has(word);
    // After "she is" or "we were", "play" can't be a thing, though "This is play" could be.
    const personBefore =
      ["i", "you", "he", "she", "we", "they"].includes(wordAt(helper.offset - 1) ?? "") ||
      ["i'm", "you're", "he's", "she's", "we're", "they're"].includes(helperWord);
    if (
      BE_FORMS.has(helperWord) &&
      isBaseVerb(word) &&
      ((personBefore && isMainlyVerb(word)) || !isAlsoNounOrDescribing(word)) &&
      !STATE_VERBS.has(word) &&
      !sameInEveryForm
    ) {
      const tense = ["was", "were"].includes(helperWord) ? "Past Continuous" : "Present Continuous";
      return fix(
        ingFormOf(word),
        `${tense}: after “${helperWord}”, the verb ends with -ing (e.g. ${helperWord} ${ingFormOf(word)})`,
      );
    }
  }

  // "can", "will", "must" never take -s: "He can go", not "He cans".
  if (MODALS.has(word)) {
    return undefined;
  }

  // Agreement with the subject: a pronoun, or a noun starting the sentence ("My mother go").
  let subjectOffset = -1;
  while (IN_BETWEEN.has(wordAt(subjectOffset) ?? "")) subjectOffset--;
  const subjectWord = wordAt(subjectOffset);
  if (subjectWord === undefined) {
    return undefined;
  }
  const beforeSubject = wordAt(subjectOffset - 1);
  let subject: "singular" | "plural" | "i" | undefined;
  // "you" or "it" right after a verb is the object, not the person: "The man who called you is".
  // Also after an -ing word: "My motive for cautioning you is" (Pride and Prejudice).
  const isObjectOfVerb =
    ["you", "it"].includes(subjectWord) &&
    beforeSubject !== undefined &&
    (SECTIONS.get(baseFormOf(beforeSubject)) === "verbs" || /..ing$/.test(beforeSubject)) &&
    !BE_FORMS.has(beforeSubject) &&
    !HAVE_FORMS.has(beforeSubject) &&
    !DO_FORMS.has(beforeSubject) &&
    !MODALS.has(beforeSubject);
  // "The weather are nice" → is: a thing you can't count is one thing, but only "is", "has" and
  // "does" are fixed for it, since a word like "water" can also be a verb.
  let isUncountableSubject = false;
  // "her idea was something like this": "like" after "something" compares (found in Alice).
  if (word === "like" && /thing$/.test(subjectWord)) {
    return undefined;
  }
  // "the roses growing on it were white": "it" after "on" isn't the subject (found in Alice).
  const isAfterPreposition = [
    "on",
    "in",
    "at",
    "of",
    "with",
    "from",
    "into",
    "onto",
    "by",
  ].includes(beforeSubject ?? "");
  // "Our family are big", "The team are playing": a group takes either in British English.
  const isGroup = GROUPS.has(subjectWord);
  if (isObjectOfVerb || isAfterPreposition || SAME_IN_PLURAL.has(subjectWord) || isGroup)
    subject = undefined;
  else if (SINGULAR.has(subjectWord)) subject = "singular";
  else if (subjectWord === "i") subject = "i";
  else if (OTHERS.has(subjectWord)) subject = "plural";
  else if (
    isNoun(subjectWord) ||
    PLURAL_NOUNS.has(subjectWord) ||
    pluralBase(subjectWord) !== undefined
  ) {
    // Only a noun at the start, with at most "the" or "my" before it: "I saw the dog run" is fine.
    // A new part can also start after "and", "but" or "so" when the part before it had its own
    // action: "My mom cooks dinner and my dad wash the dishes" (Liza, 2026-11-17). Not "The cat
    // and the dog run" (one part, two things) or "I saw the cat and the dog run".
    const subjectIndex = at + subjectOffset;
    const hasDeterminer = DETERMINERS_BEFORE_A_PERSON.has(beforeSubject ?? "");
    const nounPartStart = hasDeterminer ? subjectIndex - 1 : subjectIndex;
    // "and the key thrown away" leaves out "was" on purpose, so a third form alone stays (Tom
    // Sawyer).
    const isOnlyThirdForm = [...IRREGULAR.values()].some(
      ([past, third]) => third === word && past !== word,
    );
    const startsHere =
      nounPartStart === partStart ||
      (!isOnlyThirdForm &&
        startsAfterJoiningWord(words.slice(partStart, nounPartStart).map((other) => other.text)));
    if (startsHere && UNCOUNTABLE.has(subjectWord) && !PLURAL_NOUNS.has(subjectWord)) {
      subject = "singular";
      isUncountableSubject = true;
    } else if (startsHere) {
      subject =
        PLURAL_NOUNS.has(subjectWord) || pluralBase(subjectWord) !== undefined
          ? "plural"
          : "singular";
    }
  }
  if (subject === undefined) {
    return undefined;
  }
  // A wish keeps the base: "God bless us", "Lord bless me", "Heaven help him" (A Christmas Carol).
  if (["god", "lord", "heaven"].includes(subjectWord) && baseFormOf(word) === word) {
    return undefined;
  }
  // Before "of", an -s word names things: "apples scores of times" (Tom Sawyer).
  if (next === "of" && word.endsWith("s")) {
    return undefined;
  }
  // A word that also describes, after "everything": "shirts, socks, everything complete" (Tom
  // Sawyer).
  if (/thing$/.test(subjectWord) && SECTIONS.get(word) === "describing words") {
    return undefined;
  }
  // Several things listed with commas are more than one: "their studies, their ways, their conduct
  // were" (Pride and Prejudice).
  const wordBeforePart = partStart > 0 ? words[partStart - 1].text : "";
  const listedBefore = isNoun(wordBeforePart) || pluralBase(wordBeforePart) !== undefined;
  if (word === "were" && listedBefore && subject === "singular") {
    return undefined;
  }
  // "Does he go?", "let it go", "If I were you": the verb is right as it is.
  if (KEEP_BASE.has(beforeSubject ?? "")) {
    return undefined;
  }
  // "the letter i is small": the letter, not the person (2026-11-25).
  if (
    subjectWord === "i" &&
    ["letter", "the", "a", "an", "small", "capital"].includes(beforeSubject ?? "")
  ) {
    return undefined;
  }
  // "as it were" (так сказать) is a fixed old expression, not "it was" (found 2026-11-23).
  if (word === "were" && subjectWord === "it" && beforeSubject === "as") {
    return undefined;
  }
  const isSingular = subject === "singular";
  const shownSubject = subjectWord === "i" ? "I" : subjectWord;
  // "my brother" for the example, with the word before the noun if there is one.
  const subjectPhrase =
    beforeSubject !== undefined && !SUBJECT_PRONOUNS.has(subjectWord)
      ? `${beforeSubject} ${subjectWord}`
      : shownSubject;
  // "with you, we or they, use “were” (e.g. they were)"
  // A noun like "the weather", "my friends" or "everybody" is described, not listed as he/she/it.
  const isNounSubject = !SUBJECT_PRONOUNS.has(subjectWord);
  const who = (right: string) =>
    isNounSubject ? (isSingular ? "one person or thing" : "more than one") : WHO_USES[right];
  const goesWith = (right: string) =>
    `with ${who(right)}, use “${right}” (e.g. ${subjectPhrase} ${right})`;

  if (word === "is" || word === "are" || word === "am") {
    const right = subject === "i" ? "am" : isSingular ? "is" : "are";
    return word === right ? undefined : fix(right, goesWith(right));
  }
  if (word === "was" || word === "were") {
    const right = subject === "plural" ? "were" : "was";
    return word === right ? undefined : fix(right, `Past Simple: ${goesWith(right)}`);
  }
  // "he aren't", "they isn't"; "I isn't" → I am not.
  if ((word === "isn't" || word === "aren't") && subject === "i") {
    return fix("am not", "With I, use “am not” (e.g. I am not)");
  }
  if (word === "isn't" || word === "aren't") {
    const right = isSingular ? "isn't" : "aren't";
    return word === right ? undefined : fix(right, goesWith(right));
  }
  if (word === "wasn't" || word === "weren't") {
    const right = subject === "plural" ? "weren't" : "wasn't";
    return word === right ? undefined : fix(right, `Past Simple: ${goesWith(right)}`);
  }
  const pairs: [string, string][] = [
    ["has", "have"],
    ["does", "do"],
    ["doesn't", "don't"],
    ["hasn't", "haven't"],
  ];
  for (const [singular, other] of pairs) {
    if (word === singular || word === other) {
      const right = isSingular ? singular : other;
      return word === right ? undefined : fix(right, `Present Simple: ${goesWith(right)}`);
    }
  }

  // "I seen it", "she done it": the third form needs "have" in front, so on its own right after
  // the subject it should be the past ("I saw it").
  const base = baseFormOf(word);
  // "shrunk", "sprung", "sunk" and "stunk" are accepted as the past too: "It shrunk, collapsed"
  // (A Christmas Carol).
  const isOnlyThirdForm =
    IRREGULAR.has(base) &&
    thirdFormOf(base) === word &&
    pastOf(base) !== word &&
    base !== word &&
    !["shrunk", "sprung", "sunk", "stunk"].includes(word);
  // Not in a question, where "have" comes first: "Have you seen it?"
  const isQuestionWithHave = HAVE_FORMS.has(beforeSubject ?? "");
  // "there's nothing written on it", "something done": the 3rd form describes the thing.
  const describesAThing = /(thing|body|one)$/.test(subjectWord);
  if (isOnlyThirdForm && subjectOffset === -1 && !isQuestionWithHave && !describesAThing) {
    const past = base === "be" ? (subject === "plural" ? "were" : "was") : pastOf(base);
    return fix(
      past,
      `Past Simple: “${word}” goes only after “have” (e.g. ${subjectPhrase} ${past}, ${subjectPhrase} ${isSingular ? "has" : "have"} ${word})`,
    );
  }

  // "I gotten a new car" → got: "gotten" needs "have", in America too (2026-11-26).
  if (word === "gotten" && subjectOffset === -1 && !HAVE_FORMS.has(beforeSubject ?? "")) {
    return fix(
      "got",
      `“gotten” goes only after “have” (e.g. ${subjectPhrase} got, ${subjectPhrase} have gotten)`,
    );
  }

  // A time in the past: "Yesterday I walk home" → walked.
  const sentence = words.map((other) => other.text);
  const pastWord =
    sentence.find((other) => PAST_TIME.has(other)) ??
    sentence.find((other, index) => other === "last" && LAST_TIME.has(sentence[index + 1] ?? ""));
  // The time can belong to a later action that's already in the past: "I reckon my Tom stayed
  // at your house last night" (Tom Sawyer). When the time comes after the action, only a past verb
  // between the two does: in "She run out of milk yesterday, so she went to the store",
  // "yesterday" is about "run" (Liza, 2026-12-01). A time before it can belong to an earlier part:
  // "It was years ago, and I think it was…" (Tom Sawyer).
  const pastAt = sentence.indexOf(pastWord ?? "");
  const laterPast = sentence
    .slice(at + 1, pastAt > at ? pastAt : undefined)
    .some(
      (other) =>
        isOnlyPastForm(other) ||
        isPastOf(other) ||
        (/ed$/.test(other) && canBeVerb(baseFormOf(other))),
    );
  // "left" is already the past of "leave", not "lefted" (2026-12-01).
  if (
    pastWord !== undefined &&
    (isBaseVerb(word) || isSVerb(word)) &&
    !isPastOf(word) &&
    !laterPast
  ) {
    const past = pastOf(baseFormOf(word));
    const timeWords =
      pastWord === "last" ? `last ${sentence[sentence.indexOf("last") + 1]}` : pastWord;
    return past === word
      ? undefined
      : fix(
          past,
          `Past Simple: “${timeWords}” indicates the past tense, so ${word} becomes **${past}**`,
        );
  }

  // A time in the future: "I buy a new car tomorrow" → will buy (Liza, 2026-11-25). Not a
  // timetable or a trip, where English uses the present ("The train leaves tomorrow"), and not
  // after "if" or "when" ("If it rains tomorrow, we stay home").
  const futureAt = sentence.findIndex(
    (other, index) =>
      FUTURE_TIME.has(other) ||
      (other === "next" && NEXT_TIME.has(sentence[index + 1] ?? "")) ||
      (other === "this" && THIS_TIME.has(sentence[index + 1] ?? "")) ||
      (other === "in" &&
        ((HOW_MANY.test(sentence[index + 1] ?? "") &&
          FUTURE_UNITS.test(sentence[index + 2] ?? "")) ||
          (sentence[index + 1] === "the" && sentence[index + 2] === "future"))),
  );
  // The time words as the reader typed them, for the tip: "this weekend", "in two days".
  const futureLength = ["in", "next", "this"].includes(sentence[futureAt] ?? "")
    ? sentence[futureAt] === "in"
      ? 3
      : 2
    : 1;
  const futureWord =
    futureAt === -1 || sentence.some((other) => HABIT_WORDS.has(other))
      ? undefined
      : sentence.slice(futureAt, futureAt + futureLength).join(" ");
  // "Next time you call" works like "when you call".
  const isInCondition = sentence
    .slice(0, at)
    .some(
      (other, index) =>
        CONDITION_WORDS.has(other) || (other === "next" && sentence[index + 1] === "time"),
    );
  if (
    futureWord !== undefined &&
    (isBaseVerb(word) || isSVerb(word)) &&
    !TIMETABLE_VERBS.has(baseFormOf(word)) &&
    !STAYS_IN_PRESENT.has(baseFormOf(word)) &&
    // A past that looks the same: "So she set to work", "they left the road", "lay" (of "lie").
    !isPastOfAnotherVerb(word) &&
    pastOf(baseFormOf(word)) !== word &&
    !isInCondition &&
    subjectOffset === -1
  ) {
    const base = baseFormOf(word);
    return fix(
      `will ${base}`,
      `Future: “${futureWord}” is still to come, so use “will” (e.g. ${subjectPhrase} **will ${base}**)`,
    );
  }

  // he/she/it + s, and no -s for the others.
  // After a noun, a word that's also a thing isn't a verb: "the dog walk" could be "a dog walk".
  // But a word like "in", "the" or "at" after it shows it's the verb: "My brother work in a bank".
  const verbFollows = [
    "in",
    "at",
    "on",
    "to",
    "for",
    "with",
    "the",
    "a",
    "an",
    "every",
    "very",
    "hard",
    "here",
    "there",
  ].includes(next ?? "");
  // "My sister like music": after "my sister", a verb with a thing after it.
  // "Why he cry?" is fixed with "does" (Why does he cry?), so "cry" keeps its form.
  const questionWithoutHelper =
    tokens.some((token) => token.text.includes("?")) && QUESTION_WORDS.has(beforeSubject ?? "");
  const afterPossessive =
    ["my", "your", "his", "her", "our", "their"].includes(beforeSubject ?? "") &&
    SECTIONS.get(word) === "verbs" &&
    (isNoun(next ?? "") || OBJECT_PRONOUNS.has(next ?? ""));
  if (
    isSingular &&
    !isUncountableSubject &&
    isBaseVerb(word) &&
    // "She let him go", "He put it there": these verbs look the same in the past.
    pastOf(word) !== word &&
    !isPastOfAnotherVerb(word) &&
    !questionWithoutHelper &&
    (SINGULAR.has(subjectWord) || !isAlsoNounOrDescribing(word) || verbFollows || afterPossessive)
  ) {
    return fix(
      sFormOf(word),
      SINGULAR_PRONOUNS.has(subjectWord)
        ? `Present Simple: after he, she or it, the verb ends with s (e.g. ${shownSubject} ${withBoldS(sFormOf(word))})`
        : `Present Simple: after one person, the verb ends with s (e.g. ${subjectPhrase} ${withBoldS(sFormOf(word))})`,
    );
  }
  // "are they shadows of things?": after "are they" comes what they are, not an action
  // (A Christmas Carol, 2026-11-23). "Are they goes?" is still a slip.
  const isWhatTheyAre =
    BE_FORMS.has(beforeSubject ?? "") && isAlsoNounOrDescribing(baseFormOf(word));
  if (!isSingular && isSVerb(word) && !isWhatTheyAre) {
    return fix(
      baseFormOf(word),
      `Present Simple: after I, you, we or they, the verb has no s (e.g. ${subjectPhrase} ${baseFormOf(word)})`,
    );
  }
  return undefined;
}
