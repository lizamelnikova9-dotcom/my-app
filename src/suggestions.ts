// Suggestions for a stray letter like "u" in "She will pick you u.": real words starting with that
// letter that fit the sentence (Liza: a suggestion should make a complete sentence). The words
// before and after the gap decide what kind of word fits there, the way a reader guesses a
// smudged word: after "very" comes a describing word, before "dog" a word like "the".

import { findExpressions, verbForms } from "./expressions";
import { goesWithAction } from "./actions";
import { grammarAt, UNCOUNTABLE } from "./grammar";
import { canDescribe, mixupAt } from "./mixups";
import type { Token } from "./text";
import { DICTIONARY, IRREGULAR_FORMS, isAdjective, SECTIONS } from "./words";

type Kind =
  | "base-verb" // go, want: after "to", "will", "I"
  | "s-verb" // goes, wants: after "he", "she"
  | "past-verb" // went, wanted: after any subject
  | "participle" // gone, wanted: after "was", "has"
  | "ing" // going, wanting
  | "noun"
  | "adjective"
  | "adverb"
  | "determiner" // the, a, my, this
  | "subject" // I, he, we
  | "object" // me, him, us
  | "preposition"
  | "particle" // up, down, out: ends of expressions
  | "conjunction"
  | "modal" // can, will, would
  | "be" // am, is, were
  | "to";

const FUNCTION_WORDS: [Kind, string][] = [
  [
    "determiner",
    "the a an this that these those my your his her its our their some any every each no all both another two three four five six seven eight nine ten",
  ],
  ["subject", "i you he she it we they"],
  ["object", "me you him her it us them everyone everything something someone nothing"],
  [
    "preposition",
    "of in on at for with without from by about into onto over under after before during until through across along around behind between among against near toward towards upon within beyond below above beside inside outside except like",
  ],
  ["to", "to"],
  ["particle", "up down out off away back"],
  ["conjunction", "and but or so because if when while than as that where why how what who"],
  ["modal", "can could will would shall should must may might"],
  ["be", "am is are was were be been"],
  ["base-verb", "have do"],
  ["s-verb", "has does"],
  ["past-verb", "had did"],
  ["participle", "had done"],
  [
    "adverb",
    "not never always often sometimes usually again also too very just only even still already yet now then soon later today tomorrow yesterday tonight ever where when why how almost quite rather really perhaps maybe probably suddenly finally quickly slowly quietly softly loudly together alone away back far enough here there home instead once twice anyway however",
  ],
];

// The most common words in books, most common first, so they're suggested first.
const FREQUENT = `the and to of a i he was you it in that his her she had with for at on not be as
but they my him said is have we me what all so this from one there were no would if up out could
like them do can will by been when an then are into who about just your know back now did down over
our again even very well more only some time how see before eyes around through man looked here way
little other right too go think much where why never thought still went made want something after
away long nothing first came two head face hand door room house night old good got take tell let
make come look say told asked felt knew took heard saw turned began seemed left gave find put keep
help need feel try give leave call mean happy sorry sure dark small big great young new last own
few next better best same such each every any both those these their its us hard high hot home
sat stood ran walked smiled stayed played cold warm tired afraid alone ready`.split(/\s+/);
const frequencyRank = new Map<string, number>();
FREQUENT.forEach((word, rank) => {
  if (!frequencyRank.has(word)) {
    frequencyRank.set(word, rank);
  }
});

// Every word the app knows, in every form, with the kinds it can be.
function buildWordKinds(): Map<string, Set<Kind>> {
  const kinds = new Map<string, Set<Kind>>();
  const add = (word: string, kind: Kind) => {
    const set = kinds.get(word) ?? new Set<Kind>();
    set.add(kind);
    kinds.set(word, set);
  };
  for (const [kind, words] of FUNCTION_WORDS) {
    words.split(" ").forEach((word) => add(word, kind));
  }
  const irregularFormsOf = new Map<string, string[]>();
  IRREGULAR_FORMS.forEach((base, form) => {
    irregularFormsOf.set(base, [...(irregularFormsOf.get(base) ?? []), form]);
  });
  for (const [word, meanings] of DICTIONARY) {
    if (kinds.has(word) || !/^[a-z]+$/.test(word)) {
      continue;
    }
    const section = SECTIONS.get(word);
    const isVerb =
      section === "verbs" || meanings.some((meaning) => meaning.partOfSpeech === "verb");
    if (isVerb) {
      // Regular verbs: [want, wants, wanted, wanting]; irregular: [go, goes, went, gone, going].
      const forms = verbForms(word);
      const [base, sForm, past] = forms;
      add(base, "base-verb");
      add(sForm, "s-verb");
      add(past, "past-verb");
      if (forms.length === 4) {
        add(past, "participle");
      } else {
        add(forms[3], "participle");
      }
      add(forms[forms.length - 1], "ing");
      // Forms from the larger irregular table: "seen", "known" are participles, "said" is both.
      (irregularFormsOf.get(word) ?? []).forEach((form) => {
        if (forms.includes(form)) {
          return; // already sorted out above: "run" is both the base and the participle of "run"
        }
        if (form.endsWith("ing")) {
          add(form, "ing");
        } else if (form.endsWith("s")) {
          add(form, "s-verb");
        } else {
          add(form, "participle");
          if (!/(en|wn|ne)$/.test(form)) {
            add(form, "past-verb");
          }
        }
      });
    }
    // "cold: холодный | простуда" is in the nouns section but is also a describing word.
    if (section === "describing words" || isAdjective(meanings)) {
      add(word, "adjective");
    }
    if (section === "nouns" || meanings.some((meaning) => meaning.partOfSpeech === "noun")) {
      add(word, "noun");
      // The plural too, so "roomes" can be fixed to "rooms" and "childs" to "children".
      const irregularPlurals = irregularFormsOf.get(word) ?? [];
      const plurals =
        irregularPlurals.length > 0
          ? irregularPlurals
          : [
              word
                .replace(/([^aeiou])y$/, "$1ie")
                .replace(/(s|x|z|ch|sh)$/, "$1e")
                // "potatoes", "tomatoes", "heroes", "echoes"
                .replace(/^(potat|tomat|her|ech)o$/, "$1oe") + "s",
            ];
      plurals.forEach((plural) => add(plural, "noun"));
    }
  }
  return kinds;
}

const WORD_KINDS = buildWordKinds();
const kindsOf = (word: string | undefined): Set<Kind> =>
  word === undefined ? new Set() : (WORD_KINDS.get(word) ?? new Set());

// Whether a word can open the name of a thing: "a", "the", "my", "brown" (as in "a dog", "brown
// eggs").
export const isWordBeforeAThing = (word: string): boolean => {
  const kinds = kindsOf(word.toLowerCase());
  return kinds.has("determiner") || kinds.has("adjective");
};

// Whether a word names a thing: "milk", "eggs", "dog".
export const isThingWord = (word: string): boolean => kindsOf(word.toLowerCase()).has("noun");

// Whether a word says how something is done: a describing word with -ly ("slowly", "quietly",
// "happily"). "jelly" and "family" are things.
export const isWordForHow = (word: string): boolean => {
  const lowercase = word.toLowerCase();
  const describing = [lowercase.replace(/ly$/, ""), lowercase.replace(/ily$/, "y")];
  return (
    kindsOf(lowercase).has("adverb") ||
    (lowercase.endsWith("ly") && describing.some((base) => kindsOf(base).has("adjective")))
  );
};

// Whether a word describes: "kind", "beautiful", "fast", "slowly".
export const isDescribingWord = (word: string): boolean =>
  kindsOf(word.toLowerCase()).has("adjective") || isWordForHow(word);

// Whether a word is in the app's own list, in any of its forms: "farm", "farms", "she".
export const isKnownWord = (word: string): boolean => WORD_KINDS.has(word);

const FINITE_VERBS: Kind[] = ["base-verb", "s-verb", "past-verb"];

// Verbs that often come right before a word like "on" or "at", so "We s on the bench" suggests
// "sat" before "said". Any form of these verbs counts.
const VERBS_BEFORE: Record<string, string[]> = {
  on: ["sit", "stand", "lie", "lay", "put", "turn", "go", "live", "walk", "knock"],
  in: ["sit", "stand", "live", "stay", "lie", "be", "put", "come", "work"],
  at: ["look", "stare", "smile", "laugh", "arrive", "shout", "point", "wait", "sit"],
  to: ["go", "come", "walk", "run", "talk", "say", "listen", "drive", "return", "belong"],
  into: ["go", "walk", "run", "look", "come", "fall", "turn", "jump"],
  from: ["come", "run", "hear", "take", "fall", "return"],
  with: ["go", "come", "play", "stay", "live", "talk", "agree"],
  for: ["wait", "look", "ask", "pay", "search", "work"],
  through: ["walk", "look", "go", "run", "come"],
  out: ["go", "come", "run", "walk", "look", "get"],
  away: ["run", "go", "walk", "look", "turn", "throw", "put", "give"],
  down: ["sit", "lie", "look", "fall", "walk", "run", "go", "come"],
  up: ["get", "stand", "look", "pick", "wake", "give", "go"],
  back: ["come", "go", "look", "walk", "run", "bring", "give"],
};
const INTENSIFIERS = new Set(["very", "so", "too", "really", "quite", "extremely", "pretty"]);
// The only adverbs that go after "very": "very quickly", "very well". Others don't: "very here".
const AFTER_INTENSIFIER = new Set([
  "well",
  "much",
  "far",
  "often",
  "soon",
  "late",
  "early",
  "fast",
]);

// The kinds of word that can come right after this one.
function kindsAfter(word: string | undefined): Set<Kind> | undefined {
  if (word === undefined) {
    return new Set([
      // A question can start with "were", "can": "Were you there?"
      "be",
      "modal",
      // "Big dogs bark.", "Loose clothes are comfortable."
      "adjective",
      "subject",
      "determiner",
      "conjunction",
      "adverb",
      "noun",
      "preposition",
      "base-verb",
    ]);
  }
  if (INTENSIFIERS.has(word)) {
    return new Set(["adjective", "adverb"]);
  }
  const kinds = kindsOf(word);
  const allowed = new Set<Kind>();
  const allow = (...more: Kind[]) => more.forEach((kind) => allowed.add(kind));
  if (kinds.has("determiner")) allow("adjective", "noun");
  if (kinds.has("subject")) allow(...FINITE_VERBS, "modal", "be", "adverb");
  if (kinds.has("modal")) allow("base-verb", "adverb", "be");
  if (kinds.has("to")) allow("base-verb", "determiner", "noun", "object", "adjective");
  if (kinds.has("be"))
    allow("adjective", "ing", "participle", "determiner", "preposition", "adverb");
  if (kinds.has("adverb"))
    allow(...FINITE_VERBS, "adjective", "adverb", "determiner", "preposition", "be", "modal");
  if ([...FINITE_VERBS, "ing"].some((kind) => kinds.has(kind as Kind))) {
    allow(
      "object",
      "determiner",
      "preposition",
      "particle",
      "adverb",
      "noun",
      "adjective",
      "to",
      "conjunction",
    );
  }
  if (kinds.has("preposition") || kinds.has("particle"))
    allow("determiner", "object", "noun", "adjective", "ing");
  if (kinds.has("adjective")) allow("noun", "conjunction", "preposition", "to");
  if (kinds.has("noun"))
    allow(...FINITE_VERBS, "modal", "be", "preposition", "conjunction", "adverb", "particle");
  if (kinds.has("object"))
    allow("preposition", "particle", "adverb", "conjunction", "to", "determiner");
  if (kinds.has("conjunction"))
    allow("subject", "determiner", "adverb", "noun", ...FINITE_VERBS, "adjective");
  return allowed.size > 0 ? allowed : undefined;
}

// The kinds of word that can come right before this one (undefined: anything).
function kindsBefore(word: string | undefined): Set<Kind> | undefined {
  if (word === undefined) {
    // The sentence ends here: "pick you up.", "she was happy."
    return new Set(["particle", "object", "adverb", "noun", "adjective", ...FINITE_VERBS, "ing"]);
  }
  const kinds = kindsOf(word);
  const allowed = new Set<Kind>();
  const allow = (...more: Kind[]) => more.forEach((kind) => allowed.add(kind));
  if (kinds.has("noun")) allow("determiner", "adjective", "preposition", ...FINITE_VERBS, "ing");
  if (kinds.has("base-verb")) allow("subject", "modal", "to", "adverb");
  if (kinds.has("past-verb") || kinds.has("s-verb")) allow("subject", "noun", "adverb");
  if (kinds.has("ing")) allow("be", "adverb", "preposition", ...FINITE_VERBS);
  if (kinds.has("determiner"))
    allow(...FINITE_VERBS, "ing", "preposition", "conjunction", "be", "particle", "object");
  if (kinds.has("be")) allow("noun", "subject", "adverb");
  if (kinds.has("to")) allow(...FINITE_VERBS, "ing", "adjective", "noun", "object", "adverb");
  if (kinds.has("adverb"))
    allow(...FINITE_VERBS, "be", "adverb", "adjective", "ing", "particle", "object", "noun");
  if (kinds.has("adjective")) allow("be", "adverb", "determiner", ...FINITE_VERBS);
  if (kinds.has("preposition"))
    allow(...FINITE_VERBS, "noun", "adjective", "adverb", "be", "ing", "particle", "object");
  if (kinds.has("particle")) allow(...FINITE_VERBS, "ing", "object", "noun");
  if (kinds.has("object") || kinds.has("subject"))
    allow(...FINITE_VERBS, "preposition", "conjunction", "be", "modal");
  return allowed.size > 0 ? allowed : undefined;
}

// "we was" and "he want" don't work: verb forms that don't go with the subject before the gap.
function agreesWithSubject(subject: string | undefined, word: string, kinds: Set<Kind>): boolean {
  if (subject === "we" || subject === "they" || subject === "you" || subject === "i") {
    const singular = ["is", "was", "has", "does"].includes(word) && subject !== "i";
    const wrongForI = subject === "i" && ["is", "are", "were", "has", "does"].includes(word);
    const onlySForm = kinds.has("s-verb") && !kinds.has("base-verb") && !kinds.has("past-verb");
    return !singular && !wrongForI && !onlySForm;
  }
  if (subject === "he" || subject === "she" || subject === "it") {
    const plural = ["are", "were", "am", "have", "do"].includes(word);
    const onlyBase = kinds.has("base-verb") && !kinds.has("past-verb") && !kinds.has("s-verb");
    return !plural && !onlyBase;
  }
  return true;
}

// Who the verb in the gap belongs to, for "she laughs" vs "they laugh": a pronoun, or a noun
// right before ("the dog" counts like "he", "the dogs" like "they"). "it" and "you" are only a
// subject when no verb comes before them: "It fell", but "put it on".
function subjectOf(before: string | undefined, twoBefore: string | undefined): string | undefined {
  const kinds = kindsOf(before);
  if (before === undefined) {
    return undefined;
  }
  if (kinds.has("subject")) {
    const isObjectHere =
      kinds.has("object") &&
      [...FINITE_VERBS, "ing"].some((kind) => kindsOf(twoBefore).has(kind as Kind));
    return isObjectHere ? undefined : before;
  }
  if (kinds.has("noun") && !kinds.has("determiner")) {
    return before.endsWith("s") ? "they" : "he";
  }
  return undefined;
}

// What the words around a gap say about the word that belongs in it.
interface Gap {
  // Most common first, with verbs that often come before the next word ("sat on") at the front.
  rank: (word: string) => number;
  completesExpression: (word: string) => boolean;
  // Whether a word fits the grammar of the gap: "the" before "dog", a verb after "she".
  fits: (word: string) => boolean;
  // Words that can't be here whatever the grammar guess says: "the" at the end of a sentence.
  cantStandHere: (word: string) => boolean;
  // Between two verbs only "to" fits: "He wanted t go."
  onlyTo: boolean;
  afterBe: boolean;
  // The word before leaves no doubt about what kind of word comes next: after "the" a thing,
  // after "can" or "we" an action. Not "you" or "her", which can also come after an action.
  isSure: boolean; // After "a", "one", "this" or "every", only one thing can come.
  isOneThing: boolean;
}

// "farms", "boxes": more than one of a thing.
const isPluralNoun = (word: string) =>
  word.endsWith("s") &&
  [word.slice(0, -1), word.slice(0, -2)].some((base) => kindsOf(base).has("noun"));

// Small words that hold a sentence together rather than name something.
const GRAMMAR_KINDS: Kind[] = [
  "determiner",
  "subject",
  "object",
  "preposition",
  "conjunction",
  "modal",
  "be",
  "to",
];

// Kinds of word that decide what comes next: "the ___" is a thing, "can ___" an action.
const SURE_BEFORE: Kind[] = ["determiner", "modal", "subject"];
// Words like "all" can also come before "of": "all of them", "some of it".
const BEFORE_OF = new Set(["all", "both", "each", "some", "any", "many", "most", "half", "none"]);

function readGap(tokens: Token[], position: number): Gap {
  const neighbor = (step: number): string | undefined => {
    for (let index = position + step; index >= 0 && index < tokens.length; index += step) {
      if (tokens[index].isWord) {
        return tokens[index].text.toLowerCase().replace(/’/g, "'");
      }
      if (tokens[index].text.trim() !== "") {
        return undefined; // punctuation: the sentence or a part of it starts or ends here
      }
    }
    return undefined;
  };
  const before = neighbor(-1);
  const after = neighbor(1);
  const afterThat = (() => {
    const words = tokens.slice(position + 1).filter((token) => token.isWord);
    return after === undefined ? undefined : words[1]?.text.toLowerCase();
  })();
  // "___ clothes are": the thing after the gap is who the sentence is about, so the gap
  // describes it ("Loose clothes are…"), and isn't an action ("Lose clothes are…").
  const isBeforeSubject =
    kindsOf(after).has("noun") &&
    (kindsOf(afterThat).has("be") ||
      kindsOf(afterThat).has("modal") ||
      kindsOf(afterThat).has("past-verb"));
  const twoBefore = (() => {
    const words = tokens.slice(0, position).filter((token) => token.isWord);
    return words.length >= 2 ? words[words.length - 2].text.toLowerCase() : undefined;
  })();
  const subject = subjectOf(before, twoBefore);
  const isVerb = (word: string | undefined) =>
    [...FINITE_VERBS, "ing"].some((kind) => kindsOf(word).has(kind as Kind));

  const usualBefore = new Set(
    (VERBS_BEFORE[after ?? ""] ?? []).flatMap((verb) => [
      ...verbForms(verb),
      ...[...IRREGULAR_FORMS].filter(([, base]) => base === verb).map(([form]) => form),
    ]),
  );
  // After "bigger", "better", "more" comes "than": "bigger than me".
  const isComparative =
    ["more", "less", "better", "worse", "rather", "other"].includes(before ?? "") ||
    (before !== undefined &&
      /er$/.test(before) &&
      [
        before.slice(0, -2),
        before.slice(0, -1),
        before.slice(0, -3),
        before.replace(/ier$/, "y"),
      ].some((base) => kindsOf(base).has("adjective")));
  const isBeforeDescribing =
    (kindsOf(before).has("be") || /^(it|he|she|that|you|we|they)'(s|re)$/.test(before ?? "")) &&
    (kindsOf(after).has("adjective") || canDescribe(after));
  // "I'd love to.", "I don't want to.": verbs that "to" can end a sentence after.
  const toCanEnd =
    after === undefined &&
    [
      "love",
      "like",
      "want",
      "wants",
      "wanted",
      "need",
      "needs",
      "needed",
      "have",
      "has",
      "had",
      "try",
      "tried",
      "hope",
      "going",
      "used",
      "ought",
      "able",
      "forgot",
      "meant",
      "plan",
      "planned",
    ].includes(before ?? "");
  // "over there", "from here", "back home". A mix-up before counts as the word it should be:
  // "go form hre" is "go from here" (Liza).
  const placeBefore = [
    "over",
    "from",
    "out",
    "in",
    "up",
    "down",
    "back",
    "around",
    "get",
    "go",
    "come",
  ];
  const beforeIndex = tokens.map((token) => token.isWord).lastIndexOf(true, position - 1);
  const withPlace = tokens.map((token, index) =>
    index === position ? { ...token, text: "here" } : token,
  );
  const meantBefore =
    before !== undefined && beforeIndex !== -1 ? mixupAt(withPlace, beforeIndex) : undefined;
  const isPlaceAfter =
    placeBefore.includes(before ?? "") || placeBefore.includes(meantBefore ?? "");
  const isUsualHere = (word: string) =>
    usualBefore.has(word) ||
    (isComparative && word === "than") ||
    (toCanEnd && word === "to") ||
    // "It's too close", "She was too tired": after "is" or "it's", before a describing word.
    (word === "too" && isBeforeDescribing) ||
    (isPlaceAfter && ["here", "there", "home"].includes(word));
  const rank = (word: string) =>
    (isUsualHere(word) ? -1 : 0) * 100_000 +
    // Then words in the app's own dictionary, in any form, which holds everyday words
    // ("dinner", "children"), before words only the big spell-check list knows ("diner").
    (frequencyRank.get(word) ?? (WORD_KINDS.has(word) ? 10_000 : 10_001));

  // After a subject, only a verb form that can stand alone fits: "she laughs", not "she laughing".
  const formsHere = (word: string) =>
    new Set(
      [...kindsOf(word)].filter(
        (kind) => subject === undefined || FINITE_VERBS.includes(kind) || kind === "be",
      ),
    );
  const completesExpression = (word: string) => {
    const kinds = formsHere(word);
    // After "a" or "the" the first word is a thing, so it isn't the expression: "a set of keys"
    // isn't "set off".
    const followsDeterminer = (firstToken: number) =>
      kindsOf(
        tokens
          .slice(0, firstToken)
          .filter((token) => token.isWord)
          .at(-1)
          ?.text.toLowerCase(),
      ).has("determiner");
    const inExpression = findExpressions(
      tokens.map((token, other) => (other === position ? { ...token, text: word } : token)),
    ).some(
      (match) =>
        match.firstToken <= position &&
        position <= match.lastToken &&
        !followsDeterminer(match.firstToken),
    );
    return inExpression && kinds.size > 0 && agreesWithSubject(subject, word, kinds);
  };

  // The kinds of word that fit after the word before and before the word after.
  const afterBefore = [...(kindsAfter(before) ?? [])];
  const beforeAfter = kindsBefore(after);
  let fitting = afterBefore.filter((kind) => beforeAfter === undefined || beforeAfter.has(kind));
  if (fitting.length === 0) {
    fitting = afterBefore.length > 0 ? afterBefore : [...(beforeAfter ?? [])];
  }
  // After "the" with no noun to follow, the gap is the noun: "to the scool." → school, not "cool".
  const nounFollows = kindsOf(after).has("noun") || kindsOf(after).has("adjective");
  if (kindsOf(before).has("determiner") && !nounFollows && fitting.includes("noun")) {
    fitting = ["noun"];
  }
  // A subject with no verb after it needs one here: "The dog r away" → ran, not "right".
  if (subject !== undefined && !isVerb(after)) {
    const verbs = fitting.filter((kind) => FINITE_VERBS.includes(kind) || kind === "be");
    fitting = verbs.length > 0 ? verbs : fitting;
  }
  // "the", "my", "and" or "she" can't end a sentence: "Look over the."
  // But "to" can, after verbs like "love": "I'd love to."
  const cantEnd: Kind[] = ["determiner", "conjunction", "subject", "modal", "to"];
  const cantStandHere = (word: string) =>
    after === undefined &&
    !(word === "to" && toCanEnd) &&
    kindsOf(word).size > 0 &&
    [...kindsOf(word)].every((kind) => cantEnd.includes(kind));
  const fits = (word: string) => {
    // Only the kinds that fit the gap count: "laugh" can be a noun, but after "she" it's a verb.
    const fittingKinds = new Set([...kindsOf(word)].filter((kind) => fitting.includes(kind)));
    const notAfterVery =
      INTENSIFIERS.has(before ?? "") &&
      fittingKinds.has("adverb") &&
      !fittingKinds.has("adjective") &&
      !AFTER_INTENSIFIER.has(word) &&
      !word.endsWith("ly");
    // "of" needs a thing before it ("a cup of"), not a verb or a pronoun ("put it of").
    const ofAfterVerb = word === "of" && (isVerb(before) || kindsOf(before).has("object"));
    const isOnlyAction = [...fittingKinds].every((kind) => FINITE_VERBS.includes(kind));
    return (
      fittingKinds.size > 0 &&
      !(isBeforeSubject && isOnlyAction) &&
      !cantStandHere(word) &&
      !notAfterVery &&
      !ofAfterVerb &&
      agreesWithSubject(subject, word, fittingKinds)
    );
  };

  return {
    rank,
    completesExpression,
    fits,
    cantStandHere,
    onlyTo: isVerb(before) && kindsOf(after).has("base-verb"),
    afterBe: kindsOf(before).has("be"),
    isOneThing: ["a", "an", "one", "this", "that", "every", "each", "another"].includes(
      before ?? "",
    ),
    isSure:
      !kindsOf(before).has("object") &&
      !BEFORE_OF.has(before ?? "") &&
      SURE_BEFORE.some((kind) => kindsOf(before).has(kind)),
  };
}

// The best three of some candidate words for a gap: those completing an expression if any, else
// those fitting the grammar if any, else all of them; the most likely first.
// `preferred` comes first among equals: for a typo, words with the same first letter ("se" →
// "she" before "he"), since a typo rarely changes the first letter.
interface TypoRanking {
  // How unlikely the typo is: "ther" for "them" (keys far apart) is less likely than for "there".
  slipPenalty: (word: string) => number;
  // Words the app's own list doesn't know but that are surely meant ("faaarrrrrm" → "farm"):
  // their grammar can't be checked, so they count as fitting.
  isSurelyMeant: (word: string) => boolean;
}

// For a misspelling (`typo`), a very common word that doesn't seem to fit can still be offered:
// the grammar guess can be wrong ("go from here"), but "frm" is almost always "from", not "farm".
function bestForGap(
  gap: Gap,
  candidates: string[],
  preferred = (_word: string) => true,
  typo?: TypoRanking,
): string[] {
  const slipPenalty = typo?.slipPenalty ?? (() => 0);
  const score = (word: string) =>
    (preferred(word) ? 0 : 1_000_000) + slipPenalty(word) + gap.rank(word);
  const ranked = [...candidates].sort((a, b) => score(a) - score(b));
  const inExpression = ranked.filter(gap.completesExpression);
  if (inExpression.length > 0) {
    return inExpression.slice(0, 3);
  }
  if (gap.onlyTo && ranked.includes("to")) {
    return ["to"];
  }
  // After "was" or "is", a describing word is the most likely: "It was cold".
  const isDescribing = (word: string) => kindsOf(word).has("adjective");
  const fitPenalty = (word: string) => {
    if (gap.fits(word) || (typo?.isSurelyMeant(word) && kindsOf(word).size === 0)) {
      return 0;
    }
    // Common words, and words that usually go here ("bigger than"), have a rank below 10 000.
    // Where the grammar is sure, any word that fits comes first: "fill out the fom" → "form",
    // not "for" (Liza).
    return typo !== undefined && gap.rank(word) < 10_000 && !gap.cantStandHere(word)
      ? gap.isSure
        ? 20_000
        : 600
      : Infinity;
  };
  const scored = ranked
    .map((word) => ({
      word,
      score: score(word) + fitPenalty(word) + (gap.afterBe && !isDescribing(word) ? 5000 : 0),
    }))
    .filter(({ score }) => score !== Infinity)
    .sort((a, b) => a.score - b.score);
  if (scored.length === 0) {
    return ranked.slice(0, 3);
  }
  if (typo === undefined) {
    return scored.slice(0, 3).map(({ word }) => word);
  }
  // Other fixes only when they make sense next to the first: in "a fom with cows", after "farm"
  // neither "for" (can't follow "a") nor "mom" (a key far from "f") is offered (Liza).
  const [first] = scored;
  // When the first is a place word chosen by the words before ("go from here"), others must be
  // place words too: not "her" (Liza).
  const isPlace = (word: string) => ["here", "there", "home"].includes(word) && gap.rank(word) < 0;
  const makesSense = (word: string) =>
    (fitPenalty(word) === 0 || fitPenalty(first.word) > 0) &&
    slipPenalty(word) <= slipPenalty(first.word) &&
    (!isPlace(first.word) || isPlace(word));
  return [first, ...scored.slice(1).filter(({ word }) => makesSense(word))]
    .slice(0, 3)
    .map(({ word }) => word);
}

// Fixes listed for a slip, those that fit the sentence first, else in the listed order: "to bu a
// car" → buy, "drove one mil" → mile (one can't come before "milk"), "a glass of mil" → milk.
export function orderBySentence(tokens: Token[], position: number, fixes: string[]): string[] {
  const gap = readGap(tokens, position);
  const misfit = (word: string) =>
    (gap.fits(word) ? 0 : 2) + (gap.isOneThing && UNCOUNTABLE.has(word) ? 1 : 0);
  return [...fixes].sort((a, b) => misfit(a) - misfit(b));
}

// Real words starting with the stray letter at `position` that fit the sentence, most common first.
export function suggestForStrayLetter(tokens: Token[], position: number): string[] {
  const letter = tokens[position].text.toLowerCase();
  const candidates = [...WORD_KINDS.keys()].filter(
    (word) => word.startsWith(letter) && word.length >= 2,
  );
  return bestForGap(readGap(tokens, position), candidates);
}

// Whether a capitalized word starting a sentence looks like a slip on a real word ("Teh" →
// "the", "Looose" → "loose") rather than a name ("Hermione"): names aren't flagged, so they get
// translated. `isEnglish` is the spell-check list, which knows words the app's own list doesn't.
export function isSlipOnKnownWord(word: string, isEnglish = (_word: string) => false): boolean {
  if (withFewerRepeats(word.toLowerCase(), isEnglish).length > 0) {
    return true;
  }
  const slips = allSlips(word.toLowerCase());
  return slips.some(
    // The spell-check list accepts every single letter, so those don't count.
    (candidate) => WORD_KINDS.has(candidate) || (candidate.length > 1 && isEnglish(candidate)),
  );
}

// Real words one typing slip away: a letter missing, added, changed, or two swapped.
// "walkd" → "walked", "teh" → "the".
function oneSlipAway(word: string): string[] {
  return allSlips(word).filter((candidate) => WORD_KINDS.has(candidate));
}

// Every string one typing slip away, real word or not.
export function allSlips(word: string): string[] {
  const letters = "abcdefghijklmnopqrstuvwxyz";
  const found = new Set<string>();
  for (let index = 0; index <= word.length; index++) {
    const [start, end] = [word.slice(0, index), word.slice(index)];
    if (end.length > 0) found.add(start + end.slice(1)); // a letter too many
    if (end.length > 1) found.add(start + end[1] + end[0] + end.slice(2)); // two letters swapped
    for (const letter of letters) {
      found.add(start + letter + end); // a letter missing
      if (end.length > 0) found.add(start + letter + end.slice(1)); // a wrong letter
    }
  }
  found.delete(word);
  return [...found];
}

// The real form for a word made with the usual rule where English has an exception:
// "runned" → "ran", "goed" → "went", "childs" → "children".
function realFormOf(word: string): string[] {
  const forms: string[] = [];
  const pastOf = (base: string) => {
    const verbForm = verbForms(base);
    if (verbForm.length === 5) {
      forms.push(verbForm[2]);
    }
    IRREGULAR_FORMS.forEach((formBase, form) => {
      if (formBase === base && kindsOf(form).has("past-verb") && !forms.includes(form)) {
        forms.push(form);
      }
    });
  };
  if (word.endsWith("ed")) {
    const stem = word.slice(0, -2);
    [stem, stem + "e", /([^aeiou])\1$/.test(stem) ? stem.slice(0, -1) : ""]
      .filter((base) => base !== "" && WORD_KINDS.has(base))
      .forEach(pastOf);
  }
  if (word.endsWith("s")) {
    IRREGULAR_FORMS.forEach((base, form) => {
      if (base === word.slice(0, -1) && kindsOf(form).has("noun")) {
        forms.push(form);
      }
    });
  }
  return forms;
}

const BE_HAVE_DO = new Set(
  (
    "am is are was were be been has have had does do did don't doesn't didn't isn't aren't " +
    "wasn't weren't hasn't haven't"
  ).split(" "),
);

// Short forms typed without the apostrophe. Not "cant", "wont", "well", "were", "lets", "hell",
// "shell" or "its": those are words of their own.
const WITHOUT_APOSTROPHE: Record<string, string> = Object.fromEntries(
  (
    "don't didn't doesn't isn't aren't wasn't weren't haven't hasn't hadn't couldn't wouldn't " +
    "shouldn't mustn't needn't I'm I've I'll I'd you're you've you'll you'd they're they've " +
    "they'll we've that's what's where's there's here's who's he's she's"
  )
    .split(" ")
    .map((form) => [form.toLowerCase().replace("'", ""), form]),
);

// Fixes for a misspelled word that fit the sentence: the real form of an over-regular word,
// words one typing slip away, and the spell-check list's own suggestions, ranked by how well
// they fit the gap and how common they are.
// `isEnglish` is the spell-check list, which knows words the app's own list doesn't.
export function suggestForMisspelling(
  tokens: Token[],
  position: number,
  spellCheckSuggestions: string[],
  isEnglish = (_word: string) => false,
): string[] {
  // Each fix as grammar would leave it, so tapping it never brings another box on the same word:
  // "setled" offered "selled", then grammar wanted "sold"; now it's "sold" (Liza: the same for
  // every kind of box, 2026-11-25). Only real words are offered: not "huang" or "eying".
  const ranked = rankedFixes(tokens, position, spellCheckSuggestions, isEnglish);
  const settled = ranked.map((candidate) => {
    const fixed = tokens.map((token, index) =>
      index === position ? { ...token, text: candidate } : token,
    );
    const grammar = grammarAt(fixed, position);
    return grammar !== undefined &&
      grammar.from === position &&
      grammar.to === position &&
      /^[\p{L}']+$/u.test(grammar.right)
      ? grammar.right
      : candidate;
  });
  // The spell checker decides what's a real word, since a box would follow otherwise.
  const real = settled.filter((candidate) => isEnglish(candidate) || candidate.includes("'"));
  return [...new Set(real.length > 0 ? real : settled)];
}

function rankedFixes(
  tokens: Token[],
  position: number,
  spellCheckSuggestions: string[],
  isEnglish: (word: string) => boolean,
): string[] {
  const word = tokens[position].text.toLowerCase().replace(/’/g, "'");
  // The apostrophe left out is a sure fix, with grammar's say: "She dont" → "doesn't" (2026-11-25).
  const withApostrophe = WITHOUT_APOSTROPHE[word];
  if (withApostrophe !== undefined) {
    const fixed = tokens.map((token, index) =>
      index === position ? { ...token, text: withApostrophe } : token,
    );
    const grammar = grammarAt(fixed, position);
    return [grammar?.from === position && grammar.to === position ? grammar.right : withApostrophe];
  }
  const squeezedTyped = withFewerRepeats(word, isEnglish);
  const othersTyped = [
    ...new Set([
      ...realFormOf(word),
      ...oneSlipAway(word),
      // Letters typed many times and one more slip: "wwheere" → "wheere" → "were".
      ...squeezedSpellings(word)
        .slice(0, 64)
        .flatMap((spelling) => oneSlipAway(spelling)),
      ...spellCheckSuggestions.map((suggestion) => suggestion.toLowerCase()),
    ]),
  ];
  // A fix the word check would then call wrong becomes the word it would offer: in "She works on
  // a ftom.", "from" can't follow "a", so "farm" comes instead (Liza). It's ranked as the typed
  // fix was, so a word that's a sure squeeze or a near key stays as strong; a word that's a fix
  // on its own ("Theee" → "the", not "he" → "the") keeps its own rank.
  const withFix = (candidate: string) =>
    tokens.map((token, index) => (index === position ? { ...token, text: candidate } : token));
  const typedFixes = new Set([...squeezedTyped, ...othersTyped]);
  const typedFixOf = new Map<string, string>();
  const corrected = (candidates: string[]) => [
    ...new Set(
      candidates.map((candidate) => {
        // Grammar too, for be, have and do, whose form the person decides: after "I", "were" is
        // "was", so "I wese" offers "was" (Liza, 2026-11-25). Only those: grammar would also turn
        // a near miss like "decide" into "deciding" and push the meant "decided" down.
        const grammar = grammarAt(withFix(candidate), position);
        const grammarRight =
          grammar !== undefined &&
          grammar.from === position &&
          grammar.to === position &&
          BE_HAVE_DO.has(candidate) &&
          BE_HAVE_DO.has(grammar.right.toLowerCase())
            ? grammar.right.toLowerCase()
            : undefined;
        const right = mixupAt(withFix(candidate), position) ?? grammarRight;
        if (right === undefined || right === word) {
          return candidate;
        }
        if (!typedFixes.has(right) && !typedFixOf.has(right)) {
          typedFixOf.set(right, candidate);
        }
        return right;
      }),
    ),
  ];
  const squeezed = corrected(squeezedTyped);
  const others = corrected(othersTyped).filter((candidate) => !squeezed.includes(candidate));
  // As the typed fix: "farm" for "ftom" counts as the slip that gave "from".
  const asTyped = (candidate: string) => typedFixOf.get(candidate) ?? candidate;
  // A fix the word check would still call wrong isn't offered: in "She is quiete." picking
  // "quite" would only show "did you mean quiet?" (Liza).
  const isAllowed = (candidate: string) => mixupAt(withFix(candidate), position) === undefined;
  // The real form of an over-regular word ("goed" → "went") always counts as preferred, and so
  // does swapping two letters, even the first two: "hte" → "the".
  const realForms = realFormOf(word);
  const gap = readGap(tokens, position);
  // Only if every fix would be called wrong are they all kept, so the list is never empty.
  const anyAllowed = [...squeezed, ...others].some(isAllowed);
  const twoSlipsOnly = new Set<string>();
  const sameStartFits = [...squeezed, ...others].some(
    (candidate) => candidate[0] === word[0] && gap.fits(candidate),
  );
  const best = (candidates: string[]) =>
    bestForGap(
      gap,
      anyAllowed ? candidates.filter(isAllowed) : candidates,
      (fix) => {
        const candidate = asTyped(fix);
        return (
          realForms.includes(candidate) ||
          candidate[0] === word[0] ||
          slipBetween(word, candidate) === "swap" ||
          // The first letter was left out: "nd" → "and".
          candidate.slice(1) === word ||
          // A key pressed before the word, where the grammar shows it fits and no word with the
          // typed first letter does: "We hwere" → "were", but "can swin" → "swim", not "win".
          (word.slice(1) === candidate && gap.isSure && gap.fits(candidate) && !sameStartFits)
        );
      },
      {
        slipPenalty: (fix) => {
          const candidate = asTyped(fix);
          // Squeezed words are picked by the sentence, not by length: "a set offf keys" → "of",
          // "turn offf the light" → "off" (Liza).
          if (squeezed.includes(candidate)) {
            return 0;
          }
          // A word two slips away comes after every closer one: "stayed at a hotle" → "hotel",
          // not "house".
          if (twoSlipsOnly.has(candidate)) {
            return 30_000;
          }
          const slip = slipBetween(word, candidate);
          return slip === "far-key"
            ? 1000
            : slip === "more" && !realForms.includes(candidate)
              ? 2000
              : 0;
        },
        isSurelyMeant: (candidate) => squeezed.includes(candidate),
      },
    );
  // After an action, only things that go with it are offered, even two slips away: "She works on
  // a frme" → "farm", not "frame" (Liza: "why would the app show an incorrect solution").
  // Not when a close fix is a small grammar word: "sat on hte met" is "the", not "step", and
  // "cooked aand ate" is "and", not "candy".
  const isGrammarWord = (candidate: string) =>
    GRAMMAR_KINDS.some((kind) => kindsOf(candidate).has(kind));
  const otherKindFits = [...squeezed, ...others].some(isGrammarWord);
  if (goesWithAction(tokens, position, "") !== undefined && !otherKindFits) {
    const twoSlips = word.length <= 10 ? allSlips(word).flatMap(allSlips) : [];
    twoSlips
      .filter((candidate) => !squeezed.includes(candidate) && !others.includes(candidate))
      .forEach((candidate) => twoSlipsOnly.add(candidate));
    const goesWith = [...new Set([...squeezed, ...others, ...twoSlips])].filter(
      (candidate) =>
        WORD_KINDS.has(candidate) &&
        goesWithAction(tokens, position, candidate) === true &&
        gap.fits(candidate) &&
        isAllowed(candidate) &&
        // After "a", "this" or "every", one thing: "a frme" → farm, not farms.
        !(gap.isOneThing && isPluralNoun(candidate)),
    );
    if (goesWith.length > 0) {
      return best(goesWith);
    }
  }
  // Letters typed many times ("sssaaad") mean the word is a squeezed one ("sad"), so those come
  // first, before words that are only close ("said"). But not where the grammar is sure none of
  // them can stand: "I can heer you" → "hear", not "her".
  const squeezedCanStand = squeezed.some(
    (candidate) => gap.fits(candidate) || kindsOf(candidate).size === 0,
  );
  if (squeezed.length > 0 && gap.isSure && !squeezedCanStand) {
    return best([...squeezed, ...others]);
  }
  const squeezedFixes = squeezed.length > 0 ? best(squeezed) : [];
  const otherFixes = best(others);
  return [...new Set([...squeezedFixes, ...otherFixes])].slice(0, 3);
}

// Real words made by typing each repeated letter once or twice: "faaarrrrrm" → "farm",
// "soooo" → "so", "Looooose" → "loose", "lose". Too many slips for the usual search.
function withFewerRepeats(word: string, isEnglish: (word: string) => boolean): string[] {
  return squeezedSpellings(word).filter(
    (spelling) => spelling.length > 1 && (WORD_KINDS.has(spelling) || isEnglish(spelling)),
  );
}

// Every spelling with each repeated letter typed once or twice, real word or not, shortest first.
function squeezedSpellings(word: string): string[] {
  const runs = word.match(/(.)\1*/g) ?? [];
  if (runs.every((run) => run.length === 1)) {
    return [];
  }
  let spellings = [""];
  for (const run of runs) {
    const choices = run.length === 1 ? [run] : [run[0], run[0] + run[0]];
    spellings = spellings.flatMap((start) => choices.map((choice) => start + choice));
    if (spellings.length > 4096) {
      return []; // a word like this is noise, not a typo
    }
  }
  return spellings.filter((spelling) => spelling !== word).sort((a, b) => a.length - b.length);
}

// Neighbouring keys on a keyboard: "r" for "t" is an easy slip, "m" for "r" isn't.
const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
function areNeighbourKeys(a: string, b: string): boolean {
  const place = (letter: string) => {
    const row = KEYBOARD_ROWS.findIndex((keys) => keys.includes(letter));
    return [row, KEYBOARD_ROWS[row]?.indexOf(letter) ?? -1];
  };
  const [rowA, columnA] = place(a);
  const [rowB, columnB] = place(b);
  return rowA >= 0 && rowB >= 0 && Math.abs(rowA - rowB) <= 1 && Math.abs(columnA - columnB) <= 1;
}

// What kind of typing slip turns `candidate` into `typo`: two letters swapped, a letter missing
// or added (doubled letters too), a neighbouring key, a key far away, or more than one slip.
function slipBetween(typo: string, candidate: string): "swap" | "letter" | "far-key" | "more" {
  const dropOne = (longer: string, shorter: string) =>
    [...longer].some((_, index) => longer.slice(0, index) + longer.slice(index + 1) === shorter);
  if (candidate.length === typo.length + 1 && dropOne(candidate, typo)) {
    return "letter";
  }
  if (typo.length === candidate.length + 1 && dropOne(typo, candidate)) {
    return "letter";
  }
  if (typo.length !== candidate.length) {
    return "more";
  }
  const differences = [...typo].flatMap((letter, index) =>
    letter === candidate[index] ? [] : [index],
  );
  if (differences.length === 1) {
    const index = differences[0];
    return areNeighbourKeys(typo[index], candidate[index]) ? "letter" : "far-key";
  }
  const [first, second] = differences;
  const isSwap =
    differences.length === 2 &&
    second === first + 1 &&
    typo[first] === candidate[second] &&
    typo[second] === candidate[first];
  return isSwap ? "swap" : "more";
}
