// Missing periods (Liza): without them the app can't tell where a sentence ends, so "She works on
// a farm She said hello" would be read and translated as one sentence. A sentence with nothing at
// its end needs a period, and so does a spot before a word that starts a sentence, written with a
// capital in the middle ("farm She"). Names ("I saw Anna") don't count: only words that are never
// names do.

import { startsWithOpeningWord } from "./commas";
import { endMarkFor, isQuestion } from "./endMarks";
import { splitIntoTokens, type Token } from "./text";

// One missing period: the tokens `from`..`to` become `right` ("farm She" → "farm. She").
export interface PeriodFix {
  from: number;
  to: number;
  right: string;
}

// Words that start a sentence and are never names, so a capital in the middle shows a new one.
const SENTENCE_STARTERS = new Set([
  ...["She", "He", "The", "They", "We", "It", "My"],
  // Words that start a question (Liza): "He left Do you believe in ghosts". Not "Will" or "May",
  // which are also names.
  ...["Do", "Does", "Did", "Is", "Are", "Was", "Were", "Can", "Could", "Would", "Should"],
  // Words that start a request or a statement (Liza: "is the shop open Have a nice day"). Not
  // words that are also names: "Will", "May", "Mark", "Grace", "Hope", "Rose".
  ...["Have", "Has", "Let", "Let's", "Please", "Thank", "Thanks", "Don't", "Doesn't", "Didn't"],
  ...["Look", "Come", "Go", "Take", "Give", "Tell", "Stop", "Wait", "Listen", "Sit", "Put"],
  ...["There", "This", "That", "These", "Those", "Our", "Your", "His", "Their", "Yes"],
  ...["Then", "Now", "Today", "Yesterday", "Tomorrow", "Maybe", "Sometimes", "Everyone"],
]);
// Question words start a sentence only when a question follows: "He left Where do you live",
// but not "I know What you did" or "She asked me How old I was".
const QUESTION_STARTERS = new Set(["Where", "When", "Why", "What", "How", "Who", "Which"]);
// "I" is always written with a capital, so it only counts after a word a sentence can end on.
const I_WORDS = new Set(["I", "I'm", "I've", "I'll", "I'd", "I’m", "I’ve", "I’ll", "I’d"]);
// Typed with a small letter, "she" may start a sentence too (Liza: "he went home she was tired"
// → "home. She"). Like "I", only after a word a sentence can end on: not "I know she was" or
// "the man she loved".
const SMALL_STARTERS = new Set(["she", "he", "they", "we"]);
const CAPITAL_PERSONS = new Set(["He", "She", "They", "We", "You", "It"]);
// Sayings that start a sentence of their own (Liza: "is the shop open have a nice day"), unless
// someone does them: "I hope you have a nice day", "I want to thank you".
const SMALL_SAYINGS =
  /^(have a (nice|good|great|lovely) (day|time|trip|weekend|evening|night)|thank you|thanks)\b/;
const SAYING_GOES_ON = /^(i|you|we|they|he|she|it|.*['’]ll|say|said|let|please)$/;

// Words a sentence doesn't end on: "and I", "when I", "can I", "of The".
const NOT_AN_END = new Set([
  // joining words
  "and",
  "but",
  "or",
  "so",
  "because",
  "when",
  "if",
  "while",
  "as",
  "that",
  "than",
  "until",
  "before",
  "after",
  "since",
  "though",
  "although",
  "unless",
  "where",
  "what",
  "how",
  "why",
  "who",
  "whether",
  // small words before a thing
  "the",
  "a",
  "an",
  "in",
  "on",
  "at",
  "of",
  "to",
  "for",
  "with",
  "from",
  "by",
  "about",
  // question words: "Can I go?"
  "can",
  "could",
  "will",
  "would",
  "should",
  "shall",
  "may",
  "might",
  "must",
  "do",
  "did",
  "does",
  "am",
  "is",
  "was",
  "were",
  "have",
  "had",
  // Joining words that never end a sentence, found in books ("waited till he came", 2026-11-16).
  "till",
  "whenever",
  "wherever",
  "whom",
  "whose",
  "whither",
  "wherein",
  "whereas",
  "thus",
  "afore",
  "cuz",
  "becuz",
]);
// Words that come before "I" without ending a sentence: "I think I was right", "Yesterday I
// was happy", "Here I am". Before "She" or "The" they do end one ("go from here She works"), since
// a sentence going on wouldn't write "She" with a capital.
const BEFORE_I = new Set([
  // saying and thinking: "I think I was right", "He said I could go"
  "think",
  "thought",
  "know",
  "knew",
  "say",
  "said",
  "hope",
  "guess",
  "wish",
  "feel",
  "felt",
  "believe",
  "mean",
  "suppose",
  "told",
  // time words that start a sentence: "Yesterday I", "Last night I"
  "yesterday",
  "today",
  "tonight",
  "now",
  "then",
  "night",
  "morning",
  "evening",
  "afternoon",
  "week",
  "year",
  "day",
  "time",
  "later",
  "soon",
  "once",
  "finally",
  "suddenly",
  "sometimes",
  "usually",
  "often",
  "always",
  "never",
  "maybe",
  "perhaps",
  "also",
  "still",
  "just",
  "really",
  "first",
  "here",
  "there",
  // "Of course I", "Many times I", "In fact I"
  "course",
  "fact",
  "times",
  "days",
  "weeks",
  "years",
  "hours",
  "minutes",
  "moment",
  "instead",
  "anyway",
  "however",
  // A feeling, a "how much" or a thing before it: "I'm sure I can", "all I know", "the driest thing I know", "Not I!" (books, 2026-11-16).
  "reckon",
  "reckoned",
  "bet",
  "sure",
  "afraid",
  "glad",
  "sorry",
  "fear",
  "feared",
  "wished",
  "wisht",
  "swear",
  "swore",
  "swears",
  "says",
  "thinks",
  "knows",
  "hopes",
  "wishes",
  "means",
  "believes",
  "supposes",
  "guesses",
  "thinking",
  "hoping",
  "knowing",
  "wishing",
  "believing",
  "supposing",
  "fancied",
  "fancy",
  "pretend",
  "pretended",
  "wonder",
  "wondered",
  "hoped",
  "guessed",
  "believed",
  "supposed",
  "all",
  "least",
  "ever",
  "one",
  "thing",
  "things",
  "everything",
  "nothing",
  "something",
  "anything",
  "only",
  "not",
  "way",
  "word",
  "words",
  "well",
  "yes",
  "no",
  "indeed",
  "nevertheless",
  "yet",
  // Old words for where: "hither and thither they ran", "ere long he slept" (2026-11-23).
  "hither",
  "thither",
  "yonder",
  "long",
  // Slang that leads into a sentence: "tbh I don't know", "ngl I liked it" (2026-11-23).
  "tbh",
  "ngl",
  "lol",
  "omg",
  "btw",
  "idk",
  "bruh",
  "lowkey",
  "highkey",
]);
// "the house I live in", "the only friend I have": a thing, then what "I" did with it, with no
// period between. So "I" right after "the" + a word starts no new sentence.
const BEFORE_A_THING = new Set([
  "the",
  "a",
  "an",
  "this",
  "that",
  "these",
  "those",
  "every",
  "each",
  "some",
  "any",
  "no",
  "my",
  "your",
  "his",
  "her",
  "our",
  "their",
  "its",
  "only",
  "same",
  "other",
  "another",
]);

// A small "she" goes on a sentence more often than "I" does, so it has more checks (found on
// Tom Sawyer and Alice in Wonderland). Words before it that leave the sentence going on: "the
// marble which he had", "wait till he comes", "hoping she would", "I was sure he could".
const BEFORE_A_SMALL_STARTER = new Set([
  ...["which", "till", "whenever", "wherever", "whatever", "whoever", "all", "everything"],
  ...["anything", "something", "nothing", "only", "this", "last", "next", "twice", "not"],
  ...["therefore", "lest", "well", "instant"],
  ...["hoping", "wishing", "thinking", "remembering", "expecting", "fearing", "wished"],
  ...["hoped", "feared", "supposed", "found", "believed", "saw", "see", "heard", "noticed"],
  ...["realized", "decided", "promised", "remember", "forgot", "understood", "learned"],
  ...["sure", "afraid", "glad", "sorry", "certain", "surprised", "worried", "o'clock", "o’clock"],
]);
// A sentence that starts with one of these has its main part later: "If he hadn't run out of
// whitewash he would have…", "After breakfast they went…", "With gloating eyes they watched…".
const OPENS_A_PART = new Set(
  (
    "if when whenever after before as although though since until till while because unless " +
    "wherever with without during at in on for by from shortly once"
  ).split(" "),
);

// Whether a small "she" (or "he", "they", "we") at `index` goes on the sentence before it.
function smallStarterGoesOn(
  tokens: Token[],
  wordPositions: number[],
  index: number,
  sentenceStart: number,
): boolean {
  const wordsBefore = wordPositions
    .slice(0, index)
    .filter((position) => position >= sentenceStart)
    .map((position) => tokens[position].text.toLowerCase());
  const wordBefore = wordsBefore.at(-1) ?? "";
  // "Presently he", "Not they": one word can't be a whole sentence before it.
  return (
    wordsBefore.length < 2 ||
    OPENS_A_PART.has(wordsBefore[0]) ||
    // "and when she was done with him he was…": the main part comes after the "when" part.
    wordsBefore.some((word) => JOINS_A_PART.has(word)) ||
    BEFORE_A_SMALL_STARTER.has(wordBefore) ||
    // "won't we", "Ain't he": a question turned around.
    /n['’]t$/.test(wordBefore) ||
    // "every boy he knew", "the illustrious trouble they were making": a thing, then what
    // "they" did with it.
    wordBefore.endsWith("ing") ||
    wordsBefore.slice(-2, -1).some((word) => BEFORE_A_THING.has(word) || QUESTION_WORDS.has(word))
  );
}

const JOINS_A_PART = new Set(
  "if when whenever while because although though lest unless".split(" "),
);

const QUESTION_WORDS = new Set(["where", "when", "why", "what", "how", "who", "which"]);

const ENDS_A_SENTENCE = /[.!?…]["'”’)\]]*\s*$/;

export function missingPeriodsIn(tokens: Token[]): PeriodFix[] {
  const wordPositions = tokens.flatMap((token, position) => (token.isWord ? [position] : []));
  if (wordPositions.length === 0) {
    return [];
  }
  const fixes: PeriodFix[] = [];
  // A heading or a title ("The Cat In The Hat") has capitals everywhere, so they show nothing.
  const capitals = wordPositions.filter((position) => /^\p{Lu}/u.test(tokens[position].text));
  const isTitle = capitals.length > wordPositions.length / 2;
  // Where the sentence being read starts, so a question gets "?" (Liza): "Do you believe in
  // ghosts He left" → "ghosts? He".
  let sentenceStart = 0;
  for (let index = 1; index < wordPositions.length && !isTitle; index++) {
    const [before, position] = [wordPositions[index - 1], wordPositions[index]];
    const word = tokens[position].text;
    // "I" and a small "she" are found the same way: they often come in the middle of a sentence.
    const isPronoun = I_WORDS.has(word) || SMALL_STARTERS.has(word);
    const sayingAhead = tokens
      .slice(position)
      .map((token) => token.text)
      .join("");
    const isSaying = SMALL_SAYINGS.test(sayingAhead);
    const isStarter =
      SENTENCE_STARTERS.has(word) ||
      isPronoun ||
      isSaying ||
      startsWithOpeningWord(sayingAhead) ||
      (QUESTION_STARTERS.has(word) && isQuestion(tokens.slice(position)));
    // Only a plain space between: after a comma or a quote the sentence may go on.
    const between = tokens.slice(before + 1, position);
    const onlySpace = between.every((token) => token.text.trim() === "");
    if (between.some((token) => /[.!?…]/.test(token.text))) {
      sentenceStart = position;
    }
    const twoBefore = index >= 2 ? tokens[wordPositions[index - 2]].text.toLowerCase() : "";
    // "how old I was", "what time I left": the question word joins "I" to what came before.
    const isAfterQuestionWord = isPronoun && QUESTION_WORDS.has(twoBefore);
    const isAfterAThing = (isPronoun && BEFORE_A_THING.has(twoBefore)) || isAfterQuestionWord;
    const wordBefore = tokens[before].text.toLowerCase();
    const goesOn =
      NOT_AN_END.has(wordBefore) ||
      (isPronoun && BEFORE_I.has(wordBefore)) ||
      (isSaying && SAYING_GOES_ON.test(wordBefore));
    const smallGoesOn =
      SMALL_STARTERS.has(word) && smallStarterGoesOn(tokens, wordPositions, index, sentenceStart);
    // A person at the very end can't start a sentence, which needs words after it: "They aren't
    // here, are they?", "…, did I?" (2026-11-27).
    const isLastWord = index === wordPositions.length - 1;
    // `She said, "hello," He asked`: a comma closing a quote, then a capital person who goes on.
    // Correct dialogue has a small one ("“Stop,” he said"): in four books, 122 small and none
    // capital, so this is sure. Not "I" or a name, which always have a capital (2026-11-27).
    const gap = between.map((token) => token.text).join("");
    const quoteMark = /^,\s*(["”])\s+$/.exec(gap)?.[1];
    // Only when a new quote follows ("He asked, "where…""): in "“Come here,” She said." the slip
    // is the capital, and a period would leave "She said." alone.
    const newQuoteFollows = /^\p{L}+ \p{L}+(?: \p{L}+)?, ["“]/u.test(sayingAhead);
    if (quoteMark !== undefined && CAPITAL_PERSONS.has(word) && newQuoteFollows) {
      let opening = before - 1;
      while (opening >= 0 && !/["“]/.test(tokens[opening].text)) {
        opening--;
      }
      const quoteMarkEnd = endMarkFor(tokens.slice(opening + 1, before + 1));
      fixes.push({
        from: before,
        to: position,
        right: `${tokens[before].text}${quoteMarkEnd}${quoteMark} ${word}`,
      });
      sentenceStart = position;
      continue;
    }
    if (
      !isStarter ||
      !onlySpace ||
      isAfterAThing ||
      goesOn ||
      smallGoesOn ||
      (isPronoun && isLastWord)
    ) {
      continue;
    }
    const mark = endMarkFor(tokens.slice(sentenceStart, before + 1));
    const capitalized = word[0].toUpperCase() + word.slice(1);
    fixes.push({
      from: before,
      to: position,
      right: `${tokens[before].text}${mark} ${capitalized}`,
    });
    sentenceStart = position;
  }
  const text = tokens.map((token) => token.text).join("");
  const last = wordPositions[wordPositions.length - 1];
  const afterLast = tokens.slice(last + 1).every((token) => token.text.trim() === "");
  // A title gets no period: capitals on most words and no person doing something ("Alice’s
  // Adventures in Wonderland", "By Lewis Carroll"); "I Love This Book" still does (2026-11-27).
  const hasPerson = wordPositions.some((position) =>
    /^(i|he|she|we|they|you|it)$/i.test(tokens[position].text),
  );
  // "Hmm", "Hi Anna", "Hello Mom" are sentences, not titles: a title has three words or more and
  // doesn't start with a greeting.
  const firstWord = tokens[wordPositions[0]].text.toLowerCase();
  const isTitleLine =
    isTitle &&
    !hasPerson &&
    wordPositions.length >= 3 &&
    !["hi", "hello", "hey", "dear", "thank", "thanks", "good", "goodbye", "bye"].includes(
      firstWord,
    );
  if (!ENDS_A_SENTENCE.test(text) && afterLast && !isTitleLine) {
    const mark = endMarkFor(tokens.slice(sentenceStart));
    fixes.push({ from: last, to: last, right: `${tokens[last].text}${mark}` });
  }
  return fixes;
}

// A capital right after a joining word is a slip, not a new sentence (Liza): "I was tired so She
// left" → "so she left". Only words that are never names, so "and Tom left" stays, and "I"
// keeps its capital. "I think so She left" may be two sentences ("I think so."), so it stays.
const JOINING_WORDS = new Set(
  "and but or so because if when while although though than that until since".split(" "),
);
const NEVER_NAMES = new Set(
  "She He They We It The My Our Your His Her Their Its This These Those There".split(" "),
);
const ENDS_ON_SO = new Set(
  "think thought hope guess believe suppose you said even expect imagine".split(" "),
);

export function withSmallLetterAfterJoiningWord(sentence: string): string {
  const tokens = splitIntoTokens(sentence);
  const wordPositions = tokens.flatMap((token, position) => (token.isWord ? [position] : []));
  // A heading or a title ("The Cat And The Hat") keeps its capitals.
  const capitals = wordPositions.filter((position) => /^\p{Lu}/u.test(tokens[position].text));
  if (capitals.length > wordPositions.length / 2) {
    return sentence;
  }
  for (let index = 1; index < wordPositions.length; index++) {
    const [before, position] = [wordPositions[index - 1], wordPositions[index]];
    const joiner = tokens[before].text.toLowerCase();
    const twoBefore = index >= 2 ? tokens[wordPositions[index - 2]].text.toLowerCase() : "";
    const onlySpace = tokens.slice(before + 1, position).every((token) => token.text.trim() === "");
    const word = tokens[position].text;
    if (
      NEVER_NAMES.has(word) &&
      JOINING_WORDS.has(joiner) &&
      onlySpace &&
      !(joiner === "so" && ENDS_ON_SO.has(twoBefore))
    ) {
      tokens[position] = { ...tokens[position], text: word[0].toLowerCase() + word.slice(1) };
    }
  }
  return tokens.map((token) => token.text).join("");
}
