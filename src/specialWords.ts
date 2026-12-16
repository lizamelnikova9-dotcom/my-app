// Single words a translator gets wrong because they're old-fashioned or slang: "thou art" isn't
// "ты искусство", and "he ghosted me" isn't "призрачный" (Liza, 2026-11-23: older readers read
// classics, younger readers read romcoms). Each gets its own meaning and a label, since figuring
// out slang is "a separate problem… not related to grammar" (Liza). A word that also has a normal
// meaning ("fire", "shook", "art") only counts as old or slang when the words around it say so;
// otherwise the normal meaning shows, since a wrong slang meaning is worse than a missed one.

export type SpecialLabel = "сленг" | "устар.";

export interface SpecialMeaning {
  russian: string;
  label: SpecialLabel;
}

// The words around the tapped one, lowercase, with ’ as '.
interface Around {
  before: string[];
  after: string[];
}

interface SpecialWord extends SpecialMeaning {
  when?: (around: Around) => boolean;
}

const slang = (russian: string, when?: SpecialWord["when"]): SpecialWord => ({
  russian,
  label: "сленг",
  when,
});
const old = (russian: string, when?: SpecialWord["when"]): SpecialWord => ({
  russian,
  label: "устар.",
  when,
});

// "I'm", "she's": a person and "be" in one word.
const PERSON_IS = new Set(["i'm", "you're", "he's", "she's", "it's", "we're", "they're"]);
const PERSONS = new Set(["i", "you", "he", "she", "we", "they", ...PERSON_IS]);
const OBJECTS = new Set(["me", "him", "her", "them", "us", "you"]);
const last = (words: string[]) => words.at(-1) ?? "";
const endsHere = ({ after }: Around) => after.length === 0;
// "that's fire", "it's so lit": a word that sums something up at the end of the sentence.
const sumsUp = (beforeWords: string[]) => (around: Around) =>
  endsHere(around) && beforeWords.includes(last(around.before));
const SUM_UP = ["so", "that's", "it's", "totally", "lowkey", "highkey", "kinda", "literally"];
const nextToThou = ({ before, after }: Around) => last(before) === "thou" || after[0] === "thou";

const SPECIAL_WORDS: Record<string, SpecialWord> = {
  // Old-fashioned.
  thou: old("ты"),
  thee: old("тебя, тебе"),
  thy: old("твой"),
  thine: old("твой"),
  ye: old("вы"),
  art: old("есть (ты есть)", nextToThou),
  wilt: old("будешь", nextToThou),
  hast: old("имеешь"),
  hath: old("имеет"),
  doth: old("делает"),
  dost: old("делаешь"),
  didst: old("сделал"),
  canst: old("можешь"),
  wouldst: old("хотел бы"),
  couldst: old("мог бы"),
  shouldst: old("должен бы"),
  shalt: old("будешь, должен"),
  wast: old("был"),
  wert: old("был бы"),
  tis: old("это есть, это"),
  twas: old("это было"),
  twill: old("это будет"),
  nay: old("нет"),
  aye: old("да"),
  ere: old("прежде чем, до"),
  oft: old("часто"),
  perchance: old("возможно, случайно"),
  methinks: old("мне кажется"),
  prithee: old("прошу тебя"),
  wherefore: old("почему"),
  whither: old("куда"),
  hither: old("сюда"),
  thither: old("туда"),
  yonder: old("вон там"),
  whence: old("откуда"),
  alas: old("увы"),
  fie: old("фу, стыдно"),
  hark: old("слушай!"),
  forsooth: old("поистине"),
  mayhap: old("может быть"),
  betwixt: old("между"),
  naught: old("ничто"),
  nigh: old("близко, почти"),
  verily: old("воистину"),
  amongst: old("среди"),
  whilst: old("пока, тогда как"),
  // Slang that is only slang.
  rizz: slang("обаяние, умение флиртовать"),
  sus: slang("подозрительный"),
  bestie: slang("лучший друг, лучшая подруга"),
  stan: slang("фанатеть по"),
  stans: slang("фанатеет по"),
  stanned: slang("фанател по"),
  yeet: slang("швырнуть; «йиит!»"),
  simp: slang("подкаблучник"),
  fam: slang("братан, свои люди"),
  periodt: slang("и точка"),
  lol: slang("лол, смешно"),
  omg: slang("о боже"),
  tbh: slang("честно говоря"),
  ngl: slang("не буду врать"),
  idk: slang("не знаю"),
  btw: slang("кстати"),
  irl: slang("в реальной жизни"),
  lowkey: slang("немного, втайне"),
  highkey: slang("очень, явно"),
  gonna: slang("собираться (going to)"),
  wanna: slang("хотеть (want to)"),
  gotta: slang("должен (got to)"),
  kinda: slang("вроде, немного"),
  sorta: slang("вроде, отчасти"),
  dunno: slang("не знаю"),
  gimme: slang("дай мне"),
  lemme: slang("дай я"),
  "y'all": slang("вы все"),
  bussin: slang("очень вкусно"),
  deadass: slang("серьёзно, без шуток"),
  tho: slang("хотя, правда"),
  bruh: slang("бро, ну ты даёшь"),
  bro: slang("бро, братан"),
  cringy: slang("кринжовый, стыдный"),
  cringey: slang("кринжовый, стыдный"),
  ghosted: slang("перестал(а) отвечать, пропал(а)"),
  ghosting: slang("перестаёт отвечать, пропадает"),
  vibe: slang("атмосфера, настроение"),
  vibes: slang("атмосфера, настроение"),
  // Slang only in the right place; elsewhere the normal meaning shows.
  ghost: slang("перестать отвечать, пропасть", ({ after }) => OBJECTS.has(after[0] ?? "")),
  fire: slang("огонь, круто", sumsUp(["is", "was", ...SUM_UP])),
  lit: slang("круто, огонь (о вечеринке)", sumsUp(SUM_UP)),
  extra: slang(
    "перебор, слишком (о человеке)",
    sumsUp(["so", "too", "that's", "being", ...PERSON_IS]),
  ),
  dead: slang("умираю со смеху", (around) => endsHere(around) && last(around.before) === "i'm"),
  shook: slang(
    "в шоке",
    ({ before, after }) =>
      [
        "i'm",
        "you're",
        "he's",
        "she's",
        "we're",
        "they're",
        "so",
        "totally",
        "am",
        "was",
        "were",
      ].includes(last(before)) &&
      !["his", "her", "my", "the", "a", "their", "hands", "it"].includes(after[0] ?? ""),
  ),
  goals: slang(
    "пример для подражания, мечта",
    sumsUp(["she's", "he's", "that's", "they're", "literally", "relationship", "couple", "squad"]),
  ),
  cap: slang("враньё", sumsUp(["that's", "it's", "is", "all"])),
  bet: slang("договорились!", ({ before, after }) => before.length === 0 && after.length === 0),
  salty: slang(
    "обиженный, раздражённый",
    ({ before }) =>
      PERSON_IS.has(last(before)) ||
      (["so", "is", "was", "got", "being", "really"].includes(last(before)) &&
        before.some((word) => PERSONS.has(word))),
  ),
  cringe: slang(
    "кринж, стыдно",
    (around) =>
      [
        "so",
        "that's",
        "is",
        "was",
        "it's",
        "bro",
        "kinda",
        "lowkey",
        "too",
        "super",
        "pure",
      ].includes(last(around.before)) && around.after[0] !== "at",
  ),
  slay: slang(
    "жжёшь, выглядишь потрясающе",
    ({ after }) => after.length === 0 || ["queen", "girl", "bestie"].includes(after[0]),
  ),
  slays: slang("жжёт, выглядит потрясающе", ({ after }) => after.length === 0),
  slayed: slang(
    "зажёг(ла), выглядел(а) потрясающе",
    ({ after }) => after.length === 0 || after[0] === "it",
  ),
};

const normalize = (word: string) => word.toLowerCase().replace(/’/g, "'").replace(/^'+/, "");

// The old or slang meaning of `word` here, or undefined when the normal meaning fits.
export function specialMeaning(
  word: string,
  wordsBefore: string[],
  wordsAfter: string[],
): SpecialMeaning | undefined {
  const special = SPECIAL_WORDS[listedForm(word) ?? ""];
  if (special === undefined) {
    return undefined;
  }
  const around = { before: wordsBefore.map(normalize), after: wordsAfter.map(normalize) };
  if (special.when !== undefined && !special.when(around)) {
    return undefined;
  }
  return { russian: special.russian, label: special.label };
}

// A real old or slang word, so the spell checker shouldn't call it a typo ("rizz", "'Tis").
export function isSpecialWord(word: string): boolean {
  return listedForm(word) !== undefined;
}

// Other forms of listed words, written out: guessing by the ending would turn "stand" into "stan"
// and "fired" into "fire" (found 2026-11-23).
const OTHER_FORMS: Record<string, string> = {
  besties: "bestie",
  simps: "simp",
  simped: "simp",
  simping: "simp",
  yeets: "yeet",
  yeeted: "yeet",
  yeeting: "yeet",
  stanning: "stan",
  rizzed: "rizz",
  rizzing: "rizz",
  vibing: "vibe",
  vibed: "vibe",
  ghosts: "ghost",
  bros: "bro",
  lols: "lol",
  slaying: "slay",
};

// The word as it's listed: "besties" → "bestie".
function listedForm(word: string): string | undefined {
  const lower = normalize(word);
  const listed = OTHER_FORMS[lower] ?? lower;
  return listed in SPECIAL_WORDS ? listed : undefined;
}

// The normal verb in an old verb form: "goest" → "go", "maketh" → "make", "sittest" → "sit".
// `isVerb` gets each guess with its -ing form, which keeps the same spelling ("going", "making",
// "sitting"), so a typo doesn't pass as an old form: "honnest" isn't "hon" ("honning").
export function oldVerbBase(
  word: string,
  isVerb: (base: string, ing: string) => boolean,
): string | undefined {
  const match = /^(.{2,}?)(est|eth)$/.exec(normalize(word));
  if (match === null) {
    return undefined;
  }
  const stem = match[1];
  const ing = stem + "ing";
  const undoubled = /([^aeiou])\1$/.test(stem) ? stem.slice(0, -1) : stem;
  return [stem, stem + "e", undoubled].find((base) => base.length >= 2 && isVerb(base, ing));
}
