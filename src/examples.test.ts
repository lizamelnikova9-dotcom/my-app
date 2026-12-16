import { describe, expect, it } from "vitest";
import { createTatoebaExampleFinder, pickExample, russianKeyStems, type Example } from "./examples";

const runOutOf = [
  { russian: "закончиться", stems: ["закончи", "кончи"] },
  { russian: "выбежать из", stems: ["выбежа"] },
];

const examples: Example[] = [
  { english: "She ran out of the house.", russian: "Она выбежала из дома." },
  { english: "I ran out of soap.", russian: "У меня мыло кончилось." },
];

describe("pickExample", () => {
  it("prefers an example that uses the same meaning", () => {
    expect(pickExample(examples, runOutOf, 0, "He ran out of milk.")!.english).toBe(
      "I ran out of soap.",
    );
    expect(pickExample(examples, runOutOf, 1, "He ran out of milk.")!.english).toBe(
      "She ran out of the house.",
    );
  });

  it("prefers the usual word order, with the key word in the middle", () => {
    const sameMeaningExamples: Example[] = [
      { english: "I ran out of soap.", russian: "У меня мыло кончилось." },
      { english: "I ran out of shampoo.", russian: "У меня закончился шампунь." },
    ];
    expect(pickExample(sameMeaningExamples, runOutOf, 0, "He ran out of milk.")!.english).toBe(
      "I ran out of shampoo.",
    );
  });

  it("still shows an example when every translation ends with the key word", () => {
    const keyWordLast: Example[] = [
      { english: "I ran out of soap.", russian: "У меня мыло кончилось." },
    ];
    expect(pickExample(keyWordLast, runOutOf, 0, "He ran out of milk.")!.english).toBe(
      "I ran out of soap.",
    );
  });

  it("shows no example rather than one with a different meaning", () => {
    const onlyKonchilos = [examples[1]];
    expect(pickExample(onlyKonchilos, runOutOf, 1, "She ran out of the room.")).toBeNull();
  });

  it("uses the first example when the meaning is unknown", () => {
    expect(pickExample(examples, runOutOf, null, "He ran out of milk.")!.english).toBe(
      "She ran out of the house.",
    );
  });

  it("never repeats the reader's own sentence", () => {
    const sameMeaningExamples: Example[] = [
      { english: "I ran out of shampoo.", russian: "У меня закончился шампунь." },
      { english: "I ran out of soap.", russian: "У меня мыло кончилось." },
    ];
    expect(pickExample(sameMeaningExamples, runOutOf, 0, "I ran out of shampoo.")!.english).toBe(
      "I ran out of soap.",
    );
  });

  it("returns nothing when there are no examples", () => {
    expect(pickExample([], runOutOf, 0, "He ran out of milk.")).toBeNull();
  });
});

describe("createTatoebaExampleFinder", () => {
  it("asks for the exact expression and keeps only sentences with a Russian translation", async () => {
    const requestedUrls: string[] = [];
    const reply = {
      data: [
        {
          text: "I ran out of soap.",
          translations: [{ text: "У меня мыло кончилось.", lang: "rus" }],
        },
        { text: "No Russian here.", translations: [{ text: "Pas de russe.", lang: "fra" }] },
      ],
    };
    const fetchFunction = (async (url: URL) => {
      requestedUrls.push(url.toString());
      return new Response(JSON.stringify(reply));
    }) as typeof fetch;

    const found = await createTatoebaExampleFinder(fetchFunction)("Ran out of");
    expect(found).toEqual([{ english: "I ran out of soap.", russian: "У меня мыло кончилось." }]);
    const url = new URL(requestedUrls[0]);
    expect(url.searchParams.get("q")).toBe('"ran out of"');
    expect(url.searchParams.get("trans:lang")).toBe("rus");
  });
});

describe("russianKeyStems", () => {
  it("uses the stems of the meaning that fits", () => {
    expect(russianKeyStems(runOutOf, 1)).toEqual(["выбежа"]);
  });

  it("uses every meaning's stems when the fitting one is unknown", () => {
    expect(russianKeyStems(runOutOf, null)).toEqual(["закончи", "кончи", "выбежа"]);
  });

  it("makes stems from the meaning's words when the list has none", () => {
    expect(russianKeyStems([{ russian: "заботиться о", stems: [] }], 0)).toEqual(["заботи"]);
  });
});
