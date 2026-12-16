// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { TranslationError, createMyMemoryTranslator } from "./translator";

// Stands in for the real service: records each request and answers with the given reply.
function fakeService(reply: object, status = 200) {
  const requestedUrls: string[] = [];
  const fetchFunction = (async (url: URL) => {
    requestedUrls.push(url.toString());
    return new Response(JSON.stringify(reply), { status });
  }) as typeof fetch;
  return { fetchFunction, requestedUrls };
}

const milkReply = { responseStatus: 200, responseData: { translatedText: "молоко" } };

describe("createMyMemoryTranslator", () => {
  it("keeps the service's other versions of the same whole sentence (11/23)", async () => {
    const { fetchFunction } = fakeService({
      responseStatus: 200,
      responseData: { translatedText: "По нему стреляли." },
      matches: [
        { segment: "He was fired.", translation: "По нему стреляли." },
        { segment: "He was fired.", translation: "Его уволили." },
        { segment: "Tom says he was fired.", translation: "Том говорит, что его уволили" },
      ],
    });
    const translate = createMyMemoryTranslator(fetchFunction);
    expect(await translate("He was fired.")).toBe("По нему стреляли.");
    // Not the first again, and not the longer sentence's version.
    expect(translate.otherTranslationsOf!("He was fired.")).toEqual(["Его уволили."]);
  });

  it("asks for an English-to-Russian translation and returns it", async () => {
    const { fetchFunction, requestedUrls } = fakeService(milkReply);
    const translate = createMyMemoryTranslator(fetchFunction);

    expect(await translate("milk")).toBe("молоко");
    const url = new URL(requestedUrls[0]);
    expect(url.searchParams.get("q")).toBe("milk");
    expect(url.searchParams.get("langpair")).toBe("en|ru");
  });

  it("remembers answers instead of asking the service twice", async () => {
    const { fetchFunction, requestedUrls } = fakeService(milkReply);
    const translate = createMyMemoryTranslator(fetchFunction);

    await translate("milk");
    await translate("milk");
    expect(requestedUrls).toHaveLength(1);
  });

  it("turns HTML codes like &quot; back into normal characters", async () => {
    const { fetchFunction } = fakeService({
      responseStatus: 200,
      responseData: { translatedText: "&quot;Стой!&quot;" },
    });
    expect(await createMyMemoryTranslator(fetchFunction)("“Stop!”")).toBe('"Стой!"');
  });

  it("explains when the free daily limit is used up", async () => {
    const { fetchFunction } = fakeService({
      responseStatus: 429,
      quotaFinished: true,
      responseData: { translatedText: "MYMEMORY WARNING" },
    });
    const attempt = createMyMemoryTranslator(fetchFunction)("milk");
    await expect(attempt).rejects.toThrow(TranslationError);
    await expect(attempt).rejects.toThrow("used up");
  });

  it("explains when there is no internet connection", async () => {
    const offline = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;
    await expect(createMyMemoryTranslator(offline)("milk")).rejects.toThrow("No internet");
  });
});
