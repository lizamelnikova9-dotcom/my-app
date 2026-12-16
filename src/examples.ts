// Example sentences for expressions, from Tatoeba (https://tatoeba.org): real sentences
// translated by volunteers. Their license (CC BY 2.0 FR) asks us to credit Tatoeba.

import { chooseMeaning, type Meaning } from "./expressions";
import { TranslationError } from "./translator";

export interface Example {
  english: string;
  russian: string;
}

export type ExampleFinder = (expressionText: string) => Promise<Example[]>;

interface TatoebaResponse {
  data: { text: string; translations: { text: string; lang: string }[] }[];
}

export function createTatoebaExampleFinder(fetchFunction: typeof fetch = fetch): ExampleFinder {
  // Remembers earlier answers, so opening the same example again is instant.
  const remembered = new Map<string, Example[]>();

  return async (expressionText) => {
    const phrase = expressionText.toLowerCase();
    const known = remembered.get(phrase);
    if (known !== undefined) {
      return known;
    }

    const url = new URL("https://api.tatoeba.org/unstable/sentences");
    url.searchParams.set("lang", "eng");
    // Quotes ask for the exact words in that order.
    url.searchParams.set("q", `"${phrase}"`);
    url.searchParams.set("sort", "relevance");
    url.searchParams.set("trans:lang", "rus");
    url.searchParams.set("showtrans", "matching");
    url.searchParams.set("limit", "50");

    let response: Response;
    try {
      response = await fetchFunction(url);
    } catch {
      throw new TranslationError("No internet connection? Tap to try again.");
    }
    if (!response.ok) {
      throw new TranslationError("The example service didn't answer. Tap to try again.");
    }

    const result = (await response.json()) as TatoebaResponse;
    const examples = result.data.flatMap((sentence) => {
      const russian = sentence.translations.find((translation) => translation.lang === "rus");
      return russian === undefined ? [] : [{ english: sentence.text, russian: russian.text }];
    });
    remembered.set(phrase, examples);
    return examples;
  };
}

// True when the translation ends with the meaning's key word, as in "У меня мыло кончилось".
// Liza (a native speaker) finds the key word in the middle more natural: "У меня кончилось мыло".
function endsWithKeyWord(translation: string, meaning: Meaning): boolean {
  const words = translation.toLowerCase().match(/[а-яё]+/g) ?? [];
  const lastWord = words.at(-1) ?? "";
  return meaning.stems.some((stem) => lastWord.startsWith(stem));
}

// Picks an example that uses the expression in the same meaning as the reader's sentence,
// so "took off" about a coat doesn't get "The birds took off" as its example. Among those,
// it prefers a translation in the usual word order. Returns nothing when no example matches
// the meaning, because a wrong example would confuse the reader (Liza's choice). Uses the first
// example when the meaning is unknown, since there is nothing to match it against.
export function pickExample(
  examples: Example[],
  meanings: Meaning[],
  fittingMeaning: number | null,
  readerSentence: string,
): Example | null {
  const others = examples.filter(
    (example) => example.english.toLowerCase() !== readerSentence.toLowerCase(),
  );
  if (fittingMeaning === null || meanings.length === 1) {
    return others[0] ?? null;
  }
  const sameMeaning = others.filter(
    (example) => chooseMeaning(meanings, example.russian) === fittingMeaning,
  );
  const usualOrder = sameMeaning.find(
    (example) => !endsWithKeyWord(example.russian, meanings[fittingMeaning]),
  );
  return usualOrder ?? sameMeaning[0] ?? null;
}

// Starts of the Russian words that translate the expression, used to highlight them in an example.
// Uses the stems of the meaning that fits (or of all meanings when that's unknown). A meaning
// without stems gets them from its own words: "искать" gives "иск", which finds "искал".
export function russianKeyStems(meanings: Meaning[], fittingMeaning: number | null): string[] {
  const relevant = fittingMeaning === null ? meanings : [meanings[fittingMeaning]];
  return relevant.flatMap((meaning) => {
    if (meaning.stems.length > 0) {
      return meaning.stems;
    }
    const mainWords = meaning.russian.replace(/\(.*?\)/g, "").match(/[а-яё]{4,}/gi) ?? [];
    // Drop the infinitive ending (-ать, -ться) so other forms match: заботиться → заботи-.
    return mainWords.map((word) => word.toLowerCase().slice(0, Math.max(3, word.length - 4)));
  });
}
