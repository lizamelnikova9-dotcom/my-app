// Where translations come from: the free MyMemory service (https://mymemory.translated.net).

export type Translator = ((englishText: string) => Promise<string>) & {
  // The service's other translations of the same whole text, once it was translated: for "He was
  // fired." it says "По нему стреляли." first and "Его уволили." second (2026-11-23).
  otherTranslationsOf?: (englishText: string) => string[];
};

// A failure with a message written for the reader, not for a programmer.
export class TranslationError extends Error {}

interface MyMemoryResponse {
  responseStatus: number | string;
  quotaFinished?: boolean;
  responseData: { translatedText: string };
  matches?: { segment?: string; translation?: string }[];
}

// MyMemory sometimes returns text with HTML codes like &quot; instead of ".
function decodeHtmlEntities(text: string): string {
  return new DOMParser().parseFromString(text, "text/html").documentElement.textContent ?? text;
}

export function createMyMemoryTranslator(fetchFunction: typeof fetch = fetch): Translator {
  // Remembers earlier answers, so tapping the same word again uses none of the daily free limit.
  const remembered = new Map<string, string>();
  const others = new Map<string, string[]>();
  const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

  const translate: Translator = async (englishText) => {
    const known = remembered.get(englishText);
    if (known !== undefined) {
      return known;
    }

    const url = new URL("https://api.mymemory.translated.net/get");
    url.searchParams.set("q", englishText);
    url.searchParams.set("langpair", "en|ru");

    let response: Response;
    try {
      response = await fetchFunction(url);
    } catch {
      throw new TranslationError("No internet connection? Tap to try again.");
    }
    if (!response.ok) {
      throw new TranslationError("The translation service didn't answer. Tap to try again.");
    }

    const result = (await response.json()) as MyMemoryResponse;
    if (result.quotaFinished || Number(result.responseStatus) === 429) {
      throw new TranslationError("Today's free translations are used up. Try again tomorrow.");
    }
    if (Number(result.responseStatus) !== 200) {
      throw new TranslationError("Couldn't translate this. Tap to try again.");
    }

    const translation = decodeHtmlEntities(result.responseData.translatedText);
    remembered.set(englishText, translation);
    // Only versions of this exact text: the service also offers ones for longer sentences.
    const otherVersions = (result.matches ?? [])
      .filter((match) => sameText(match.segment ?? "", englishText) && match.translation)
      .map((match) => decodeHtmlEntities(match.translation!).trim())
      .filter(
        (version, index, all) => version !== translation.trim() && all.indexOf(version) === index,
      );
    others.set(englishText, otherVersions);
    return translation;
  };
  translate.otherTranslationsOf = (englishText) => others.get(englishText) ?? [];
  return translate;
}
