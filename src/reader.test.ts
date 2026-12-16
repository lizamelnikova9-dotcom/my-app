// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import type { Example, ExampleFinder } from "./examples";
import { quietlyFixed, renderReader } from "./reader";
import { createSpellChecker, type SpellChecker } from "./spelling";
import type { Translator } from "./translator";

const fakeTranslator: Translator = async (text) => `RU(${text})`;

const failingTranslator: Translator = async () => {
  throw new Error("network down");
};

function waitForTranslation(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

const ranOutOfExamples: Example[] = [
  { english: "She ran out of the house.", russian: "Она выбежала из дома." },
  { english: "They ran out of gas.", russian: "У них закончился бензин." },
];

function fakeExampleFinder(examples: Example[]): ExampleFinder {
  return async () => examples;
}

// Treats "rom" as the only misspelled word, so tests don't need the real word list.
const fakeSpelling: SpellChecker = {
  isCorrect: (word) => word.toLowerCase() !== "rom",
  suggest: () => ["room", "rim"],
};

function setUp(
  paragraph: string,
  translate: Translator = fakeTranslator,
  findExamples: ExampleFinder = fakeExampleFinder(ranOutOfExamples),
): HTMLElement {
  const container = document.createElement("div");
  renderReader(container, paragraph, { translate, findExamples, spelling: fakeSpelling });
  return container;
}

// Opens "ran out of" in "He ran out of milk.", where the meaning is закончиться.
async function openRanOutOfMilk(findExamples?: ExampleFinder): Promise<HTMLElement> {
  const container = setUp(
    "He ran out of milk.",
    async (text) => (text === "He ran out of milk." ? "У него закончилось молоко." : `RU(${text})`),
    findExamples,
  );
  container.querySelector<HTMLButtonElement>(".expression-button")!.click();
  await waitForTranslation();
  return container;
}

function buttonWithText(container: HTMLElement, text: string): HTMLButtonElement {
  return [...container.querySelectorAll<HTMLButtonElement>("button")].find((button) =>
    button.textContent!.startsWith(text),
  )!;
}

describe("renderReader", () => {
  it("shows one card per sentence", () => {
    const container = setUp("She ran. He walked.");
    expect(container.querySelectorAll(".sentence")).toHaveLength(2);
  });

  it("hides every meaning until something is clicked", () => {
    const container = setUp("She ran out of milk.");
    const meanings = container.querySelectorAll<HTMLElement>(
      ".word-meaning, .expression-meaning, .sentence-meaning",
    );
    expect(meanings.length).toBeGreaterThan(0);
    meanings.forEach((meaning) => expect(meaning.hidden).toBe(true));
  });

  it("shows a word's meaning when the word is clicked, and hides it on a second click", async () => {
    const container = setUp("She ran out of milk.");
    const milk = [...container.querySelectorAll<HTMLButtonElement>(".word-button")].find(
      (button) => button.textContent === "milk",
    )!;
    const meaning = milk.nextElementSibling as HTMLElement;

    milk.click();
    await waitForTranslation();
    expect(meaning.hidden).toBe(false);
    expect(meaning.textContent).toBe("молоко");

    milk.click();
    expect(meaning.hidden).toBe(true);
  });

  // Only the sentence's first word starts with a capital, even when the translator gives one
  // (Liza, 2026-11-28: some meanings started with a capital, some didn't).
  it("starts only the first word's meaning with a capital letter", async () => {
    const container = setUp("Milk is good, and zebra milk is rare.", async () => "Зебра");
    const buttons = [...container.querySelectorAll<HTMLButtonElement>(".word-button")];
    const tap = (word: string) => buttons.filter((button) => button.textContent === word);
    for (const button of [...tap("Milk"), ...tap("milk"), ...tap("zebra")]) {
      button.click();
    }
    await waitForTranslation();
    const meaningOf = (button: HTMLButtonElement) => button.nextElementSibling!.textContent;
    expect(meaningOf(tap("Milk")[0])).toBe("Молоко");
    expect(meaningOf(tap("milk")[0])).toBe("молоко");
    expect(meaningOf(tap("zebra")[0])).toBe("зебра");
  });

  it("shows a note like 'артикль' in a bubble, apart from translations", async () => {
    const container = setUp("The milk.");
    const [the, milk] = container.querySelectorAll<HTMLButtonElement>(".word-button");
    the.click();
    milk.click();
    await waitForTranslation();
    const [theMeaning, milkMeaning] = container.querySelectorAll(".word-meaning");
    expect(theMeaning.querySelector(".meaning-note")!.textContent).toBe("артикль");
    expect(milkMeaning.querySelector(".meaning-note")).toBeNull();
  });

  it("shows the whole sentence's meaning when its button is clicked", async () => {
    const container = setUp("She ran out of milk.");
    container.querySelector<HTMLButtonElement>(".sentence-button")!.click();
    await waitForTranslation();
    expect(container.querySelector(".sentence-meaning")!.textContent).toBe(
      "RU(She ran out of milk.)",
    );
  });

  it("explains when a translation fails", async () => {
    // "Zebra" isn't in the dictionary, so it needs the translator.
    const container = setUp("Zebra.", failingTranslator);
    container.querySelector<HTMLButtonElement>(".word-button")!.click();
    await waitForTranslation();
    expect(container.querySelector(".word-meaning")!.textContent).toContain("Couldn't translate");
  });

  it("shows an expression as one button instead of separate words", () => {
    const container = setUp("He ran out of milk.");
    const expression = container.querySelector(".expression-button")!;
    expect(expression.textContent).toBe("ran out of");
    const words = [...container.querySelectorAll(".word-button")].map(
      (button) => button.textContent,
    );
    expect(words).toEqual(["He", "milk"]);
  });

  it("shows a split expression as one button, with the word in the middle inside it", async () => {
    const container = setUp("He picked me up at the station.");
    const expression = container.querySelector<HTMLButtonElement>(".expression-button")!;
    expect(expression.textContent).toBe("picked me up");
    const words = [...container.querySelectorAll(".word-button")].map(
      (button) => button.textContent,
    );
    expect(words).toEqual(["He", "at", "the", "station"]);

    expression.click();
    await waitForTranslation();
    expect(expression.nextElementSibling!.textContent).toBe("забрать");
  });

  it("explains an expression and bolds the meaning that fits the sentence", async () => {
    const container = setUp("He ran out of milk.", async (text) =>
      text === "He ran out of milk." ? "У него закончилось молоко." : `RU(${text})`,
    );
    container.querySelector<HTMLButtonElement>(".expression-button")!.click();
    await waitForTranslation();

    const box = container.querySelector<HTMLElement>(".expression-meaning")!;
    expect(box.hidden).toBe(false);
    const tip = box.querySelector(".expression-tip")!;
    expect(tip.textContent).toContain("📝 “ran out of” is an expression");
    expect(tip.textContent).toContain("Это выражение");
    expect(tip.querySelector("strong")!.textContent).toBe("“ran out of”");
    // Meanings come first, then the tip.
    expect(box.firstElementChild!.className).toBe("expression-meanings");
    expect(box.querySelector(".expression-fitting strong")!.textContent).toBe(
      "закончиться (о запасах)",
    );
    const underExpression = container.querySelector(".expression-button")!.nextElementSibling!;
    expect(underExpression.textContent).toBe("закончиться");
  });

  it("asks the translator when there are no words to go by", async () => {
    const container = setUp("It took off.", async () => "Он взлетел.");
    container.querySelector<HTMLButtonElement>(".expression-button")!.click();
    await waitForTranslation();
    expect(container.querySelector(".expression-fitting strong")!.textContent).toBe(
      "взлететь (о самолёте)",
    );
  });

  it("shows only the meaning that fits, so the other one can't confuse", async () => {
    const container = setUp("He picked me up.");
    container.querySelector<HTMLButtonElement>(".expression-button")!.click();
    await waitForTranslation();
    const line = container.querySelector(".expression-meanings")!;
    expect(line.textContent).toBe("забрать");
    expect(line.querySelector("strong")!.textContent).toBe("забрать");
  });

  it("shows a single meaning without a number", async () => {
    const container = setUp("She looked for the key.");
    container.querySelector<HTMLButtonElement>(".expression-button")!.click();
    await waitForTranslation();
    expect(container.querySelector(".expression-meanings")!.textContent).toBe("искать");
  });

  it("uses words next to the expression without asking the translator", async () => {
    const requests: string[] = [];
    const container = setUp("She ran out of the room crying.", async (text) => {
      requests.push(text);
      return "nonsense";
    });
    container.querySelector<HTMLButtonElement>(".expression-button")!.click();
    await waitForTranslation();
    expect(container.querySelector(".expression-fitting strong")!.textContent).toBe("выбежать из");
    expect(requests).toEqual([]);
  });

  it("lists all meanings without bold when it can't tell which fits", async () => {
    const container = setUp("It took off.", failingTranslator);
    container.querySelector<HTMLButtonElement>(".expression-button")!.click();
    await waitForTranslation();
    const box = container.querySelector(".expression-meaning")!;
    expect(box.querySelector(".expression-fitting")).toBeNull();
    expect(box.querySelectorAll(".expression-option")).toHaveLength(3);
    expect(box.textContent).toContain("Not sure which meaning fits");
    const underExpression = container.querySelector(".expression-button")!.nextElementSibling!;
    expect(underExpression.textContent).toBe("3 meanings ↓");
  });

  it("shows a one-meaning expression without translating the sentence", async () => {
    const requests: string[] = [];
    const container = setUp("She looked for the key.", async (text) => {
      requests.push(text);
      return `RU(${text})`;
    });
    container.querySelector<HTMLButtonElement>(".expression-button")!.click();
    await waitForTranslation();
    expect(container.querySelector(".expression-fitting strong")!.textContent).toBe("искать");
    expect(requests).toEqual([]);
  });

  it("offers an example sentence as a question, without showing it yet", async () => {
    const container = await openRanOutOfMilk();
    expect(buttonWithText(container, "See “ran out of” used in another sentence?")).toBeDefined();
    expect(container.querySelector<HTMLElement>(".example")!.hidden).toBe(true);
  });

  it("shows an example with the same meaning together with its translation", async () => {
    const container = await openRanOutOfMilk();
    buttonWithText(container, "See “ran out of” used in another sentence?").click();
    await waitForTranslation();

    // "She ran out of the house" is first, but it uses the other meaning (выбежать).
    expect(container.querySelector(".example-english")!.textContent).toBe("They ran out of gas.");
    expect(container.querySelector(".example-credit")!.textContent).toContain("Tatoeba");
    // Labelled, so an example can't be mistaken for a grammar or spelling problem.
    expect(container.querySelector(".example-label")!.textContent).toBe("👀 Example");
    expect(container.querySelector(".example-russian")!.textContent).toBe(
      "У них закончился бензин.",
    );
    const highlighted = [...container.querySelectorAll(".example-highlight")].map(
      (element) => element.textContent,
    );
    expect(highlighted.join("")).toBe("ran out ofзакончился");
  });

  it("uses our own example instead of one with a different meaning", async () => {
    const container = setUp(
      "She ran out of the room crying.",
      async () => "Она выбежала из комнаты плача.",
      fakeExampleFinder([{ english: "They ran out of gas.", russian: "У них закончился бензин." }]),
    );
    container.querySelector<HTMLButtonElement>(".expression-button")!.click();
    await waitForTranslation();
    buttonWithText(container, "See “ran out of” used in another sentence?").click();
    await waitForTranslation();

    expect(container.querySelector(".example-english")!.textContent).toBe(
      "He ran out of the supermarket.",
    );
    expect(container.querySelector(".example-russian")!.textContent).toBe(
      "Он выбежал из супермаркета.",
    );
    expect(container.querySelector(".example-credit")!.textContent).toBe(
      "Example written for this app",
    );
    expect(container.querySelector(".example")!.textContent).not.toContain("gas");
  });

  it("uses our own example when Tatoeba has none", async () => {
    const container = await openRanOutOfMilk(fakeExampleFinder([]));
    buttonWithText(container, "See “ran out of” used in another sentence?").click();
    await waitForTranslation();
    expect(container.querySelector(".example-english")!.textContent).toBe("We ran out of bread.");
  });

  it("uses our own example when Tatoeba can't be reached", async () => {
    const container = await openRanOutOfMilk(async () => {
      throw new Error("network down");
    });
    buttonWithText(container, "See “ran out of” used in another sentence?").click();
    await waitForTranslation();
    expect(container.querySelector(".example-english")!.textContent).toBe("We ran out of bread.");
  });

  describe("spelling", () => {
    it("shows a sentence with a misspelled word in English, highlighted, instead of translating it", () => {
      const container = setUp("She ran out of the rom crying.");
      const card = container.querySelector(".sentence")!;
      expect(card.querySelector(".misspelled")!.textContent).toBe("rom");
      expect(card.querySelector(".spelling-tip")!.textContent).toContain("Spelling");
      expect(card.querySelector(".spelling-wrong")!.textContent).toBe("rom");
      expect(card.querySelector(".word-button")).toBeNull();
      expect(buttonWithText(container, "Translate sentence")).toBeUndefined();
    });

    it("fixes the word when a suggestion is tapped, and the sentence can be translated", () => {
      const container = setUp("She ran out of the rom crying.");
      const fixes: string[] = [];
      container.addEventListener("word-fixed", (event) => {
        const { word, fixed } = (event as CustomEvent<{ word: string; fixed: string }>).detail;
        fixes.push(`${word} → ${fixed}`);
      });
      buttonWithText(container, "room").click();

      const words = [...container.querySelectorAll(".word-button")].map(
        (button) => button.textContent,
      );
      expect(words).toContain("room");
      expect(container.querySelector(".misspelled")).toBeNull();
      expect(fixes).toEqual(["rom → room"]);
    });

    it("offers no way to translate until the word is fixed", () => {
      const container = setUp("She ran out of the rom crying.");
      expect(buttonWithText(container, "Translate")).toBeUndefined();
    });

    it("keeps checking only the sentences with a misspelled word", () => {
      const container = setUp("He drank milk. She ran out of the rom.");
      const cards = container.querySelectorAll(".sentence");
      expect(cards[0].classList.contains("spelling-check")).toBe(false);
      expect(cards[1].classList.contains("spelling-check")).toBe(true);
    });

    it("treats a stray single letter as a typo, and suggests the word that completes an expression", () => {
      // The real spell-check list accepts every letter, so the fake one does too.
      const container = setUp("He picked u the kids.");
      expect(container.querySelector(".misspelled")!.textContent).toBe("u");
      const suggestions = [...container.querySelectorAll(".suggestion-button")].map(
        (button) => button.textContent,
      );
      expect(suggestions).toEqual(["up"]);

      buttonWithText(container, "up").click();
      expect(container.querySelector(".expression-button")!.textContent).toBe("picked up");
    });

    it("catches made-up word forms that the dictionary's rules would accept, as grammar", () => {
      const spelling: SpellChecker = { isCorrect: (word) => word !== "runned", suggest: () => [] };
      const container = document.createElement("div");
      renderReader(container, "She runned away.", {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling,
      });
      // A wrong past form is a grammar mistake, so it gets the grammar tip, not the spelling card.
      expect(container.querySelector(".misspelled")).toBeNull();
      expect(container.querySelector(".grammar-hint .grammar-wrong")!.textContent).toBe("runned");
      expect(container.querySelector(".grammar-fix-button")!.textContent).toBe("ran");
    });

    it("treats an unknown capitalized word as a name and translates it", () => {
      const spelling: SpellChecker = {
        isCorrect: (word) => word !== "Hermione",
        suggest: () => [],
      };
      const container = document.createElement("div");
      renderReader(container, "Hermione smiled.", {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling,
      });
      expect(container.querySelector(".misspelled")).toBeNull();
      expect(container.querySelector(".word-button")!.textContent).toBe("Hermione");
    });

    it("still catches a typo at the start of a sentence", () => {
      const spelling: SpellChecker = {
        isCorrect: (word) => word.toLowerCase() !== "teh",
        suggest: () => [],
      };
      const container = document.createElement("div");
      renderReader(container, "Teh cat slept.", {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling,
      });
      expect(container.querySelector(".misspelled")!.textContent).toBe("Teh");
      expect(buttonWithText(container, "The")).toBeDefined();
    });

    it("hints at a real word in the wrong place, and translates once it's fixed", () => {
      const container = setUp("I want to go form here.");
      // Like the other boxes, nothing is translated until it's fixed: not the sentence, and not
      // a word (Liza: "nothing translates until it's corrected").
      expect(container.querySelector(".misspelled")).toBeNull();
      expect(buttonWithText(container, "Translate sentence")).toBeUndefined();
      expect(container.querySelector(".word-button")).toBeNull();
      expect(container.querySelector(".mixup-word")!.textContent).toBe("form");
      // Laid out like the spelling and grammar rows (Liza: uniform): "form → [from]".
      expect(container.querySelector(".mixup-hint")!.textContent).toBe(
        "🔀 Word check · check it in the bookform →from",
      );

      buttonWithText(container, "from").click();
      const words = [...container.querySelectorAll(".word-button")].map(
        (button) => button.textContent,
      );
      expect(words).toContain("from");
      expect(container.querySelector(".mixup-hint")).toBeNull();
      expect(buttonWithText(container, "Translate sentence")).toBeDefined();
    });

    it("highlights only the words that make the example right", () => {
      const rule = (sentence: string) =>
        [...setUp(sentence).querySelectorAll(".grammar-rule strong")].map(
          (bold) => bold.textContent,
        );
      expect(rule("They was happy.")).toEqual(["were"]);
      expect(rule("I listen music.")).toEqual(["to"]);
      expect(rule("I have two childs.")).toEqual(["children"]);
    });

    it("crosses out a word that shouldn't be there in the example", () => {
      const crossed = setUp("You must to go.").querySelector(".grammar-rule s");
      expect(crossed?.textContent).toBe("to");
    });

    it("shows a grammar fix with its rule, and translates only once it's fixed", () => {
      const container = setUp("He go to school.");
      expect(buttonWithText(container, "Translate sentence")).toBeUndefined();
      expect(container.querySelector(".word-button")).toBeNull();
      expect(container.querySelector(".grammar-word")!.textContent).toBe("go");
      const hint = container.querySelector(".grammar-hint")!;
      expect(hint.textContent).toContain("💡 Grammar · Present Simple");
      expect(hint.querySelector(".grammar-wrong")!.textContent).toBe("go");
      expect(hint.querySelector(".grammar-rule")!.textContent).toBe(
        "Present Simple: after he, she or it, the verb ends with s (e.g. he goes)",
      );
      // The s of the example is highlighted.
      expect(hint.querySelector(".grammar-rule strong")!.textContent).toBe("s");
      buttonWithText(container, "goes").click();
      expect(buttonWithText(container, "Translate sentence")).toBeDefined();
      const words = [...container.querySelectorAll(".word-button")].map(
        (button) => button.textContent,
      );
      expect(words).toContain("goes");
    });

    it("removes a word or fixes two at once with the grammar button", () => {
      const removal = setUp("You must to go.");
      // The removal shows the words around it: "must to go" → "must go".
      expect(removal.querySelector(".grammar-wrong")!.textContent).toBe("must to go");
      expect(removal.querySelector(".grammar-fix-button")!.textContent).toBe("must go");
      buttonWithText(removal, "must go").click();
      const words = [...removal.querySelectorAll(".word-button")].map(
        (button) => button.textContent,
      );
      expect(words).toEqual(["You", "must", "go"]);

      const twoWords = setUp("It is more better.");
      expect(twoWords.querySelector(".grammar-hint .grammar-wrong")!.textContent).toBe(
        "more better",
      );
      twoWords.querySelector<HTMLButtonElement>(".grammar-fix-button")!.click();
      const fixed = [...twoWords.querySelectorAll(".word-button")].map(
        (button) => button.textContent,
      );
      expect(fixed).toEqual(["It", "is", "better"]);
    });

    it("puts each grammar tip on its own row, in one card", () => {
      const container = setUp("He go and she go.");
      expect(container.querySelectorAll(".grammar-hint")).toHaveLength(2);
      // Both rows share one purple card.
      expect(container.querySelectorAll(".grammar-tips")).toHaveLength(1);
    });

    it("shows the spelling card and the grammar card together", () => {
      const container = setUp("He go to the rom.");
      expect(container.querySelector(".misspelled")!.textContent).toBe("rom");
      expect(container.querySelector(".grammar-word")!.textContent).toBe("go");
      expect(container.querySelector(".grammar-hint .grammar-wrong")!.textContent).toBe("go");

      // Fixing the grammar first keeps the spelling problem.
      container.querySelector<HTMLButtonElement>(".grammar-fix-button")!.click();
      expect(container.querySelector(".misspelled")!.textContent).toBe("rom");
      expect(container.querySelector(".grammar-tips")).toBeNull();
    });

    it("checks the first word in lowercase, so a capital doesn't hide a typo", () => {
      const spelling: SpellChecker = { isCorrect: (word) => word !== "se", suggest: () => [] };
      const container = document.createElement("div");
      renderReader(container, "Se went home.", {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling,
      });
      expect(container.querySelector(".misspelled")!.textContent).toBe("Se");
      const fixes = [...container.querySelectorAll(".suggestion-button")].map(
        (button) => button.textContent,
      );
      expect(fixes[0]).toBe("She");
    });

    it("finds grammar mistakes inside expressions too, and opens them only once fixed", () => {
      const container = setUp("He give up.");
      // No green meaning before the fix (Liza: "nothing translates until it's corrected").
      expect(container.querySelector(".expression-button")).toBeNull();
      expect(container.querySelector(".grammar-word")!.textContent).toBe("give");
      expect(container.querySelector(".grammar-hint .grammar-wrong")!.textContent).toBe("give");
      expect(buttonWithText(container, "Translate sentence")).toBeUndefined();

      container.querySelector<HTMLButtonElement>(".grammar-fix-button")!.click();
      expect(container.querySelector(".expression-button")!.textContent).toBe("gives up");
      expect(container.querySelector(".grammar-tips")).toBeNull();
      expect(buttonWithText(container, "Translate sentence")).toBeDefined();
    });

    it("shows no green meaning or Translate until the grammar is fixed (Liza)", () => {
      const container = setUp("she run out of milk yesterday");
      expect(
        container.querySelector(".expression-button, .word-button, .sentence-button"),
      ).toBeNull();
      expect(container.querySelector(".grammar-word")!.textContent).toBe("run");

      buttonWithText(container, "ran").click();
      expect(container.querySelector(".expression-button")!.textContent).toBe("ran out of");
      expect(buttonWithText(container, "Translate sentence")).toBeDefined();
    });

    it("shows a made-up verb form as grammar, and finds the expression once it's fixed", () => {
      const spelling: SpellChecker = { isCorrect: (word) => word !== "rans", suggest: () => [] };
      const container = document.createElement("div");
      renderReader(container, "she rans out of milk yesterday.", {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling,
      });
      expect(container.querySelector(".misspelled")).toBeNull();
      expect(container.querySelector(".grammar-hint .grammar-wrong")!.textContent).toBe("rans");

      container.querySelector<HTMLButtonElement>(".grammar-fix-button")!.click();
      expect(container.querySelector(".expression-button")!.textContent).toBe("ran out of");
      expect(container.querySelector(".grammar-tips")).toBeNull();
    });

    it("accepts the real one-letter words, a and I", () => {
      const container = setUp("I saw a cat.");
      expect(container.querySelector(".misspelled")).toBeNull();
      // Typed in lowercase too.
      const lowercase = setUp("i want to go form here.");
      expect(lowercase.querySelector(".misspelled")).toBeNull();
      expect(lowercase.querySelector(".mixup-hint")!.textContent).toContain("from");
    });

    it("skips names: capitalized words after the first", () => {
      const container = setUp("She met Rom yesterday.");
      expect(container.querySelector(".misspelled")).toBeNull();
    });
  });
});

// With the real spell-check list: a word that isn't English gets the pink box, and a real word
// that's wrong in the sentence gets the coral Word check (Liza, 11/02).
describe("pink box or coral box", () => {
  const realSpelling = createSpellChecker();
  const boxFor = (sentence: string) => {
    const container = document.createElement("div");
    renderReader(container, sentence, {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    if (container.querySelector(".spelling-check") !== null) {
      return "pink";
    }
    const hint = container.querySelector(".mixup-hint");
    return hint === null ? "none" : `coral: ${hint.querySelector("button")!.textContent}`;
  };

  it("shows pink for a word that isn't English", () => {
    for (const sentence of ["He sd hello.", "He was vry happy.", "She ate a pece of cake."]) {
      expect(boxFor(sentence), sentence).toBe("pink");
    }
  });

  it("shows pink for a typo at the start of a sentence, but not for a name", () => {
    for (const sentence of [
      "Looose clothes are comfortable.",
      "Loosse clothes are comfortable.",
      "Farrrmm animals are big.",
      "Faaarrrrrms are big.",
    ]) {
      expect(boxFor(sentence), sentence).toBe("pink");
    }
    expect(boxFor("Hermione smiled.")).toBe("none");
  });

  // "mil" is a real unit, but in a sentence it's a slip (Liza, 2026-12-01).
  it("shows pink for a rare word that's only ever a slip, with what was meant first", () => {
    const container = document.createElement("div");
    renderReader(container, "She ran out of mil yesterday, so she went to the store.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    const fixes = [...container.querySelectorAll(".suggestion-button")].map(
      (button) => button.textContent,
    );
    expect(fixes).toEqual(["milk", "mile"]);
    expect(boxFor("A crow sat on the wall.")).toBe("none");
  });

  it("puts the listed fix that fits the sentence first", () => {
    const firstFix = (sentence: string) => {
      const container = document.createElement("div");
      renderReader(container, sentence, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      return container.querySelector(".suggestion-button")?.textContent;
    };
    expect(firstFix("He drove one mil to the town.")).toBe("mile");
    expect(firstFix("I drank a glass of mil.")).toBe("milk");
    expect(firstFix("I want to bu a car.")).toBe("buy");
    expect(firstFix("She lives in a big cit.")).toBe("city");
  });

  it("offers the word for letters typed many times (Liza: faaarrrrrm)", () => {
    const container = document.createElement("div");
    renderReader(container, "She works at a faaarrrrrm.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".spelling-tips")!.textContent).not.toContain("no suggestions");
    expect(buttonWithText(container, "farm")).toBeDefined();
  });

  it("shows coral for “from” where it doesn't fit (Liza: She works on a from.)", () => {
    expect(boxFor("She works on a from.")).toBe("coral: farm");
    expect(boxFor("Please fill out the from.")).toBe("coral: form");
    expect(boxFor("I got a letter farm my mom.")).toBe("coral: from");
    expect(boxFor("I came from home.")).toBe("none");
  });

  const firstFix = (sentence: string) => {
    const container = document.createElement("div");
    renderReader(container, sentence, {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    return container.querySelector(".spelling-tip button")?.textContent;
  };

  it("offers the word that fits for “frm” and “fom”", () => {
    expect(firstFix("She works on a frm.")).toBe("farm");
    expect(firstFix("I got a letter frm my mom.")).toBe("from");
    expect(firstFix("He came fom the city.")).toBe("from");
    // "from" doesn't fit after "a", so the word the coral box would offer comes instead (Liza).
    expect(firstFix("She works on a ftom.")).toBe("farm");
    expect(firstFix("Please fill out the ftom.")).toBe("form");
    expect(firstFix("Please fill out the frm.")).toBe("form");
    expect(firstFix("My uncle has a frm with cows.")).toBe("farm");
  });

  it("puts first a fix that can stand there, after “the”, “can” or “we” (Liza: fill out the fom)", () => {
    const cases: [string, string][] = [
      ["Please fill out the fom.", "form"],
      ["I filled in a fom at the bank.", "form"],
      ["Sign your fom, please.", "form"],
      ["My uncle has a fom with cows.", "farm"],
      ["Grandpa sold his frm and the cows.", "farm"],
      ["I can heer you.", "hear"],
      ["We hwere happy.", "were"],
      // The word before is a mix-up ("form" for "from"), read as the word it should be (Liza).
      ["I want to go form hre.", "here"],
      ["Get out form thre.", "there"],
      ["She walked back form hoem.", "home"],
    ];
    const wrong = cases.flatMap(([sentence, expected]) => {
      const found = firstFix(sentence);
      return found === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("shows the spelling and the word check at once, on one card (Liza)", () => {
    const container = document.createElement("div");
    renderReader(container, "She works on a frm and she sad hello.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelectorAll(".sentence")).toHaveLength(1);
    expect(container.querySelector(".spelling-tip")!.textContent).toContain("frm →");
    expect(container.querySelector(".mixup-hint")!.textContent).toBe(
      "🔀 Word check · check it in the booksad →said",
    );
    expect(container.querySelector(".mixup-word")!.textContent).toBe("sad");

    // Fixing the spelling keeps the word check.
    buttonWithText(container, "farm").click();
    expect(container.querySelector(".spelling-tip")).toBeNull();
    expect(container.querySelector(".mixup-hint")!.textContent).toContain("said");
  });

  it("shows the boxes in the order their words come in the sentence (Liza)", () => {
    const boxesFor = (sentence: string) => {
      const container = document.createElement("div");
      renderReader(container, sentence, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      return [...container.querySelectorAll(".sentence > div[class$='-tips']")].map(
        (box) => `${box.className}: ${box.childElementCount}`,
      );
    };
    expect(boxesFor("He go to the farm and she sad hello.")).toEqual([
      "grammar-tips: 1",
      "mixup-tips: 1",
    ]);
    expect(boxesFor("She sad hello and he go home.")).toEqual(["mixup-tips: 1", "grammar-tips: 1"]);
    expect(boxesFor("He go to the frm and she sad hello")).toEqual([
      "grammar-tips: 1",
      "spelling-tips: 1",
      "mixup-tips: 1",
    ]);
  });

  it("shows the word check next to a misspelling, reading it as its best fix (Liza)", () => {
    const container = document.createElement("div");
    renderReader(container, "I want to go form hre.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    // "hre" is read as "here", so "go form here" shows "from" right away.
    expect(container.querySelector(".spelling-tip")!.textContent).toContain("hre →");
    expect(container.querySelector(".mixup-hint")!.textContent).toContain("form →from");
    // Only the place word: after "go from", "her" makes no sense (Liza).
    const fixes = [...container.querySelectorAll(".spelling-tip button")].map(
      (button) => button.textContent,
    );
    expect(fixes).toEqual(["here"]);
    buttonWithText(container, "here").click();
    expect(container.querySelector(".mixup-hint")!.textContent).toContain("from");
  });

  it("marks a missing period with a small dot, not a box (Liza)", () => {
    const container = document.createElement("div");
    renderReader(container, "She works on a farm She said hello", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    // No box and no note: a blue dot between "farm" and "She", and the end period added quietly.
    expect(container.querySelector("[class$='-tips']")).toBeNull();
    expect(container.querySelectorAll(".period-dot")).toHaveLength(1);
    expect(container.querySelector(".sentence-words")!.textContent).toBe(
      "She works on a farm She said hello.",
    );

    // Tapping the dot makes two sentences, both ready to translate.
    container.querySelector<HTMLButtonElement>(".period-dot")!.click();
    container.querySelector<HTMLButtonElement>(".period-choice")!.click();
    expect(container.querySelectorAll(".sentence")).toHaveLength(2);
    expect(container.querySelector(".period-dot")).toBeNull();
    expect(container.querySelectorAll(".sentence-button")).toHaveLength(2);
  });

  it("opens the choices next to a tapped dot: a period, a semicolon or nothing missing (Liza)", async () => {
    const container = document.createElement("div");
    const render = () =>
      renderReader(container, "I was tired she left", {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
    const sentences = () =>
      [...container.querySelectorAll(".sentence-words")].map((words) => words.textContent);
    const choices = () =>
      [...container.querySelectorAll(".period-choice")].map((choice) =>
        choice.getAttribute("aria-label"),
      );
    const tap = (label: string) =>
      container.querySelector<HTMLButtonElement>(`.period-choice[aria-label="${label}"]`)!.click();

    // The dot opens (.)(;)(nothing missing) next to itself and fixes nothing yet; tapping it again closes them.
    render();
    const dot = container.querySelector<HTMLButtonElement>(".period-dot")!;
    dot.click();
    expect(choices()).toEqual([
      "Add a period: tired. She",
      "Add a semicolon: tired; she",
      "Nothing missing",
    ]);
    expect(
      [...container.querySelectorAll(".period-choice")].map((choice) => choice.textContent),
    ).toEqual([".", ";", "nothing missing"]);
    expect(dot.nextElementSibling!.className).toBe("period-choices");
    dot.click();
    expect(container.querySelector(".period-choices")).toBeNull();
    expect(sentences()).toEqual(["I was tired she left."]);

    // A semicolon keeps it one sentence, ready to translate.
    dot.click();
    tap("Add a semicolon: tired; she");
    expect(sentences()).toEqual(["I was tired; she left."]);
    expect(container.querySelector(".period-dot")).toBeNull();
    buttonWithText(container, "Translate sentence").click();
    await waitForTranslation();
    expect(container.querySelector(".sentence-meaning")!.textContent).toBe(
      "RU(I was tired; she left.)",
    );

    // "nothing missing" leaves it as typed, and the dot stays gone when shown again.
    render();
    container.querySelector<HTMLButtonElement>(".period-dot")!.click();
    tap("Nothing missing");
    expect(sentences()).toEqual(["I was tired she left."]);
    expect(container.querySelector(".period-dot")).toBeNull();
    render();
    expect(container.querySelector(".period-dot")).toBeNull();
    expect(buttonWithText(container, "Translate sentence")).toBeDefined();
  });

  it("shows an expression in green once the mistake inside it is fixed (Liza, 11/23)", () => {
    const cases: [string, string, string][] = [
      ["She give up smoking.", "She gives up smoking.", "gives up"],
      ["He picked she up at the station.", "He picked her up at the station.", "picked her up"],
      ["He takes cair of his mom.", "He takes care of his mom.", "takes care of"],
      ["She put of the meeting.", "She put off the meeting.", "put off"],
    ];
    for (const [typed, fixed, expression] of cases) {
      const container = document.createElement("div");
      renderReader(container, typed, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      expect(container.querySelector(".expression-button"), typed).toBeNull();
      container
        .querySelector<HTMLButtonElement>(".grammar-fix-button, .suggestion-button, .hint-button")!
        .click();
      expect(container.querySelector(".sentence-words")!.textContent).toBe(fixed);
      expect(container.querySelector(".expression-button")!.textContent).toBe(expression);
    }
  });

  it("shows the translator's version that says what the app is sure of (Liza, 11/23)", async () => {
    const translatorWith = (first: string, others: string[]): Translator =>
      Object.assign(async () => first, { otherTranslationsOf: () => others });
    const shownFor = async (translate: Translator) => {
      const container = document.createElement("div");
      renderReader(container, "He was fired.", {
        translate,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      buttonWithText(container, "Translate sentence").click();
      await waitForTranslation();
      return container.querySelector(".sentence-meaning")!.textContent;
    };
    // The second version says "уволили", so it's shown instead of the first.
    expect(await shownFor(translatorWith("По нему стреляли.", ["Его уволили."]))).toBe(
      "Его уволили.",
    );
    // No version says it: the first, with a warning.
    expect(await shownFor(translatorWith("По нему стреляли.", []))).toBe(
      "По нему стреляли.⚠ The translator may be wrong here: “fired” means уволить.",
    );
    // A sentence the app isn't sure about stays as the translator said it.
    const container = document.createElement("div");
    renderReader(container, "She handed me the book.", {
      translate: translatorWith("Она протянула мне книгу.", ["Другое."]),
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    buttonWithText(container, "Translate sentence").click();
    await waitForTranslation();
    expect(container.querySelector(".sentence-meaning")!.textContent).toBe(
      "Она протянула мне книгу.",
    );
  });

  it("offers no semicolon after a question, and keeps the capital of I after one", () => {
    const choicesFor = (text: string) => {
      const container = document.createElement("div");
      renderReader(container, text, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      container.querySelector<HTMLButtonElement>(".period-dot")!.click();
      return [...container.querySelectorAll(".period-choice")].map((choice) =>
        choice.getAttribute("aria-label"),
      );
    };
    expect(choicesFor("Do you believe in ghosts He left.")).toEqual([
      "Add a question mark: ghosts? He",
      "Nothing missing",
    ]);
    expect(choicesFor("I was tired I left")).toEqual([
      "Add a period: tired. I",
      "Add a semicolon: tired; I",
      "Nothing missing",
    ]);
  });

  it("finds a missing period before a small letter, and adds the capital too (Liza)", () => {
    const container = document.createElement("div");
    renderReader(container, "he went home she was tired", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelectorAll(".period-dot")).toHaveLength(1);
    container.querySelector<HTMLButtonElement>(".period-dot")!.click();
    container.querySelector<HTMLButtonElement>(".period-choice")!.click();
    expect([...container.querySelectorAll(".sentence-words")].map((s) => s.textContent)).toEqual([
      "He went home.",
      "She was tired.",
    ]);
  });

  it("finds a missing period before However, and adds its comma (Liza)", () => {
    const typed = "I was tired so she left However I left.";
    const container = document.createElement("div");
    renderReader(container, typed, {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelectorAll(".period-dot")).toHaveLength(1);
    container.querySelector<HTMLButtonElement>(".period-dot")!.click();
    container.querySelector<HTMLButtonElement>(".period-choice")!.click();
    expect(
      [...container.querySelectorAll(".sentence-words")].map((words) => words.textContent),
    ).toEqual(["I was tired, so she left.", "However, I left."]);
  });

  it("shows no period dot before a word that has a fix (He picked she up)", () => {
    const container = document.createElement("div");
    renderReader(container, "He picked she up.", {
      translate: vi.fn<Translator>(),
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".period-dot")).toBeNull();
    container.querySelector<HTMLButtonElement>(".grammar-fix-button")!.click();
    expect(
      [...container.querySelectorAll(".sentence-words")].map((words) => words.textContent),
    ).toEqual(["He picked her up."]);
  });

  it("leaves a small she in the middle of a sentence alone", () => {
    const correct = [
      "I know she was tired.",
      "The man she loved left.",
      "Presently she arrived.",
      "If he hadn't run out of paint he would have won.",
      "I hope you have a nice day.",
      "He was hoping she would stay.",
      "We'll stay, won't we?",
    ];
    expect(correct.filter((text) => quietlyFixed(text, realSpelling) !== text)).toEqual([]);
    for (const text of correct) {
      const container = document.createElement("div");
      renderReader(container, text, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      expect(container.querySelector(".period-dot"), text).toBeNull();
    }
  });

  it("finds a missing question mark before a small saying (Liza)", () => {
    const container = document.createElement("div");
    renderReader(container, "is the shop open have a nice day", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    container.querySelector<HTMLButtonElement>(".period-dot")!.click();
    container.querySelector<HTMLButtonElement>(".period-choice")!.click();
    expect([...container.querySelectorAll(".sentence-words")].map((s) => s.textContent)).toEqual([
      "Is the shop open?",
      "Have a nice day.",
    ]);
  });

  it("asks for the period when Translate is tapped first, without translating (Liza)", () => {
    vi.useFakeTimers();
    const container = document.createElement("div");
    const translate = vi.fn(fakeTranslator);
    renderReader(container, "She works on a farm She said hello", {
      translate,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    // It's a few sentences, so the button says just "Translate", with a bubble for pointing at it.
    expect(buttonWithText(container, "Translate sentence")).toBeUndefined();
    const translateButton = buttonWithText(container, "Translate")!;
    expect(translateButton.dataset.waiting).toBe("Tap the blue dot first: a period is missing");

    // A tap translates and adds nothing: the bubble shows for a few seconds, and the dot pulses.
    translateButton.click();
    expect(translate).not.toHaveBeenCalled();
    expect(container.querySelectorAll(".sentence")).toHaveLength(1);
    expect(translateButton.classList).toContain("show-waiting");
    expect(container.querySelector(".period-dot")!.classList).toContain("pulse");
    vi.advanceTimersByTime(4000);
    expect(translateButton.classList).not.toContain("show-waiting");
    vi.useRealTimers();

    // After the dot, each sentence has its own Translate, with no bubble.
    container.querySelector<HTMLButtonElement>(".period-dot")!.click();
    container.querySelector<HTMLButtonElement>(".period-choice")!.click();
    expect(container.querySelectorAll(".sentence")).toHaveLength(2);
    expect(container.querySelector("[data-waiting]")).toBeNull();
  });

  it("names the missing mark in the bubble, and counts the dots", () => {
    const bubbleFor = (typed: string) => {
      const container = document.createElement("div");
      renderReader(container, typed, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      return buttonWithText(container, "Translate")!.dataset.waiting;
    };
    expect(bubbleFor("Do you know him He left")).toBe(
      "Tap the blue dot first: a question mark is missing",
    );
    expect(bubbleFor("He left She stayed They went home")).toBe(
      "Tap the blue dots first: periods are missing",
    );
  });

  it("still adds a missing space itself when Translate is tapped (Liza)", async () => {
    const container = document.createElement("div");
    renderReader(container, "She works on a farmshe said hello", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".space-mark")).not.toBeNull();
    expect(container.querySelector("[data-waiting]")).toBeNull();
    container.querySelector<HTMLButtonElement>(".sentence-button")!.click();
    await vi.waitFor(() =>
      expect(container.querySelector(".sentence-meaning")!.textContent).toBe(
        "RU(She works on a farm she said hello.)",
      ),
    );
  });

  it("keeps open words open after a fix (Liza: they all hid again)", async () => {
    const container = document.createElement("div");
    renderReader(container, "I want to go home and she works on a farmshe said.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    const word = (text: string) =>
      [...container.querySelectorAll<HTMLButtonElement>(".word-button")].find(
        (button) => button.textContent === text,
      );
    const openWords = () =>
      [...container.querySelectorAll<HTMLButtonElement>(".word-button")]
        .filter((button) => button.getAttribute("aria-expanded") === "true")
        .map((button) => button.textContent);
    word("want")!.click();
    word("works")!.click();
    expect(openWords()).toEqual(["want", "works"]);

    // The missing space: nothing changed but the space, so every open word stays open.
    container.querySelector<HTMLButtonElement>(".space-mark")!.click();
    expect(container.querySelector(".sentence-words")!.textContent).toContain("farm she");
    expect(openWords()).toEqual(["want", "works"]);
    await vi.waitFor(() =>
      expect(container.querySelector(".word-meaning:not([hidden])")!.textContent).not.toBe(""),
    );
  });

  it("translates no single word while a blue dot waits, like every other box (Liza, 11/23)", () => {
    const container = document.createElement("div");
    // Not "I was tired she left": a test above left that dot as typed, and the app remembers.
    renderReader(container, "He was hungry they ate", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".word-button, .expression-button")).toBeNull();
    container.querySelector<HTMLButtonElement>(".period-dot")!.click();
    container
      .querySelector<HTMLButtonElement>('.period-choice[aria-label="Nothing missing"]')!
      .click();
    expect(container.querySelectorAll(".word-button").length).toBeGreaterThan(0);
  });

  it("shows a missing space as a blue space, not a pink box (Liza)", async () => {
    const container = document.createElement("div");
    renderReader(container, "She works on a farmshe said hello.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".misspelled")).toBeNull();
    expect(container.querySelector("[class$='-tips']")).toBeNull();
    const space = container.querySelector<HTMLButtonElement>(".space-mark")!;
    expect(space.dataset.label).toBe("Add space");
    expect(space.parentElement!.textContent).toBe("farmshe");

    // Tapping it puts the space in, and the two words can be tapped on their own.
    space.click();
    expect(container.querySelector(".space-mark")).toBeNull();
    const words = [...container.querySelectorAll(".word-button")].map(
      (button) => button.textContent,
    );
    expect(words).toContain("farm");
    expect(words).toContain("she");
  });

  it("adds a missing space itself when Translate is tapped first (Liza)", async () => {
    const container = document.createElement("div");
    renderReader(container, "We went tothe shop.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    buttonWithText(container, "Translate sentence").click();
    await vi.waitFor(() =>
      expect(container.querySelector(".sentence-meaning")!.textContent).toBe(
        "RU(We went to the shop.)",
      ),
    );
  });

  it("undoes extra spaces quietly, inside a word or between words (Liza)", () => {
    const container = document.createElement("div");
    renderReader(container, "She works on a fa rm   she said hello.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".sentence-words")!.textContent).toBe(
      "She works on a farm she said hello.",
    );
    expect(container.querySelector(".misspelled, .space-mark, .period-dot")).toBeNull();
  });

  it("fixes the text box the same quiet way (Liza)", () => {
    expect(quietlyFixed("She works on a fa rm   she said hello", realSpelling)).toBe(
      "She works on a farm she said hello.",
    );
    // Any number of spaces, between words or letters.
    expect(quietlyFixed("She works    on a f   a  r    m.", realSpelling)).toBe(
      "She works on a farm.",
    );
    // Only extra spaces between words: they go, and the line break stays.
    expect(quietlyFixed("She   said hello.\nHe went home.", realSpelling)).toBe(
      "She said hello.\nHe went home.",
    );
    // Punctuation slips too, and "hello.She" becomes two sentences.
    expect(quietlyFixed("She works on a farm ,she said hello.He left..", realSpelling)).toBe(
      "She works on a farm, she said hello. He left.",
    );
    // Nothing to fix: the text stays exactly as typed, line breaks too.
    const typed = "She said hello.\nHe went home.";
    expect(quietlyFixed(typed, realSpelling)).toBe(typed);
  });

  it("makes each line that starts with a dash or a number its own sentence, and keeps the lines (Liza)", () => {
    const container = document.createElement("div");
    const pasted = "- He go home\n- I ate and apple\n1. she run out of milk yesterday";
    renderReader(container, pasted, {
      translate: vi.fn<Translator>(),
      findExamples: vi.fn(),
      spelling: realSpelling,
    });
    expect([...container.querySelectorAll(".sentence")].length).toBe(3);
    // The text box keeps the lines, so the next Translate splits them the same way.
    const fixed = quietlyFixed(pasted, realSpelling);
    expect(fixed).toBe("- He go home.\n- I ate and apple.\n1. She run out of milk yesterday.");
    expect(quietlyFixed(fixed, realSpelling)).toBe(fixed);
  });

  it("puts the end mark in place of a colon or comma left at the very end (Liza, 11/23)", () => {
    const cases: [string, string][] = [
      ["She gave up smoking:", "She gave up smoking."],
      ["She gave up smoking,", "She gave up smoking."],
      ["She gave up smoking;", "She gave up smoking."],
      ["She gave up smoking -", "She gave up smoking."],
      ["Do you smoke:", "Do you smoke?"],
      // Where the mark is right, it stays.
      ["He said: Hello.", "He said: Hello."],
      ["You need three things:\n- Milk.\n- Eggs.", "You need three things:\n- Milk.\n- Eggs."],
      ["“I was going to—”", "“I was going to—”"],
      ["She gave up smoking --", "She gave up smoking."],
      ["We meet at 10:", "We meet at 10."],
      ["You need:\n- milk\n- eggs,", "You need:\n- Milk.\n- Eggs."],
      ["I am happy :)", "I am happy :)"],
      ["We meet at 10:30", "We meet at 10:30."],
    ];
    expect(cases.map(([typed]) => quietlyFixed(typed, realSpelling))).toEqual(
      cases.map(([, fixed]) => fixed),
    );
    const container = document.createElement("div");
    renderReader(container, "She gave up smoking:", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".sentence-words")!.textContent).toBe("She gave up smoking.");
  });

  it("leaves what the book prints, and still fixes typing slips (Liza: no harm, 11/27)", () => {
    const cases: [string, string][] = [
      // Book text stays as printed.
      ["Alice's Adventures in Wonderland", "Alice's Adventures in Wonderland"],
      ["By Lewis Carroll", "By Lewis Carroll"],
      ["He said:", "He said:"],
      ["Wow! wow! wow!", "Wow! wow! wow!"],
      ["Alas! it was too late.", "Alas! it was too late."],
      ["Mr. Smith, Esq., came.", "Mr. Smith, Esq., came."],
      [
        '"Don\'t you be afraid of that," returned the woman.',
        '"Don\'t you be afraid of that," returned the woman.',
      ],
      ['"Do you like it?" she asked.', '"Do you like it?" she asked.'],
      // Typing slips are still fixed.
      ["She gave up smoking:", "She gave up smoking."],
      ["I love it! it is great", "I love it! It is great."],
      ["I Love This Book", "I Love This Book."],
      ["Hi Anna", "Hi, Anna."],
      ["Hmm", "Hmm..."],
      ["Do you believe in ghosts.", "Do you believe in ghosts?"],
    ];
    expect(cases.map(([typed]) => quietlyFixed(typed, realSpelling))).toEqual(
      cases.map(([, fixed]) => fixed),
    );
  });

  it("writes words in quotes at the end like a small sentence (Liza, 11/27)", () => {
    const cases: [string, string][] = [
      ['she said "hello"', 'She said, "Hello."'],
      ['He asked "where are you going"', 'He asked, "Where are you going?"'],
      ['She said "hello".', 'She said, "Hello."'],
      ["He said, “I am tired”", "He said, “I am tired.”"],
      // Already right, or not someone's words: as typed.
      ['She said "Hello!"', 'She said, "Hello!"'],
      ['I read "Harry Potter".', 'I read "Harry Potter".'],
      ['She said "my iPhone is broken"', 'She said, "My iPhone is broken."'],
      // A quote split around "he said" goes on in the same sentence (Alice).
      [
        "“I shall sit here,” he said, “on and off, for days and days.”",
        "“I shall sit here,” he said, “on and off, for days and days.”",
      ],
    ];
    expect(cases.map(([typed]) => quietlyFixed(typed, realSpelling))).toEqual(
      cases.map(([, fixed]) => fixed),
    );
  });

  it("finds sentences joined at a quote, and splits them with the dot (Liza, 11/27)", async () => {
    const container = document.createElement("div");
    const typed =
      'She said, "hello," He asked, "where are you going," She said, "hello". Mom said, "Dinner is ready."';
    renderReader(container, quietlyFixed(typed, realSpelling), {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    // The marks stay beside the dot: "hello,"⏺ He asked.
    expect(container.querySelector(".sentence-words")!.textContent).toContain('"hello," He asked');
    for (let tap = 0; tap < 2; tap++) {
      container.querySelector<HTMLButtonElement>(".period-dot")!.click();
      container.querySelector<HTMLButtonElement>(".period-choice")!.click();
    }
    expect(
      [...container.querySelectorAll(".sentence-words")].map((words) => words.textContent),
    ).toEqual([
      'She said, "Hello."',
      'He asked, "Where are you going?"',
      'She said, "Hello."',
      'Mom said, "Dinner is ready."',
    ]);
    // Correct dialogue gets no dot, and neither does a capital with nothing after it.
    for (const text of [
      "“Stop,” he said, “or I will go.”",
      "“Stop,” Alice said.",
      "“Stop,” I said.",
      "“Come here,” She said.",
    ]) {
      const other = document.createElement("div");
      renderReader(other, text, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      expect(other.querySelector(".period-dot"), text).toBeNull();
    }
  });

  it("writes I with a capital in the middle too, but not the letter i (11/25)", () => {
    const cases: [string, string][] = [
      ["However, i was tired.", "However, I was tired."],
      ["Yesterday i went home and i'll go again.", "Yesterday I went home and I'll go again."],
      ["He knows i've seen it.", "He knows I've seen it."],
      // The letter, a short form and a list mark stay.
      ["Use a pen, i.e. not a pencil.", "Use a pen, i.e. not a pencil."],
      ["Read part (i) first.", "Read part (i) first."],
      ["The letter i is small.", "The letter i is small."],
      ["Dot another i, Bob!", "Dot another i, Bob!"],
    ];
    expect(cases.map(([typed]) => quietlyFixed(typed, realSpelling))).toEqual(
      cases.map(([, fixed]) => fixed),
    );
  });

  // "It's" missing its t (Liza, 2026-11-28: "I's a pretty much downhill from there").
  it("offers It's (and I'm, for old dialect) for I's", () => {
    for (const text of ["I's a pretty much downhill from there.", "Well, I's a long way."]) {
      const container = document.createElement("div");
      renderReader(container, text, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      const fixes = [...container.querySelectorAll(".spelling-tip button")].map(
        (button) => button.textContent,
      );
      expect(fixes, text).toEqual(["It's", "I'm"]);
    }
  });

  it("offers the apostrophe for words typed without it, but leaves old words alone", () => {
    const fixesIn = (text: string) => {
      const container = document.createElement("div");
      renderReader(container, text, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      return [...container.querySelectorAll(".spelling-tip button")].map(
        (button) => button.textContent,
      );
    };
    const cases: [string, string[]][] = [
      ["Whats that?", ["What's"]],
      ["Youre late.", ["You're"]],
      ["Hes gone.", ["He's"]],
      ["Shes gone.", ["She's"]],
      ["Wheres the cat?", ["Where's"]],
      ["I cant go.", ["can't"]],
      ["I wont go.", ["won't"]],
      ["I’s a nice day.", ["It’s", "I’m"]],
      // Old words in books (Pride and Prejudice, A Christmas Carol).
      ["As was her wont, she smiled.", []],
      ["Forbear that wicked cant.", []],
      ["Mind your I's.", []],
    ];
    expect(cases.map(([text]) => fixesIn(text))).toEqual(cases.map(([, fixes]) => fixes));
  });

  it("calls U.S., i.e. and the i's no typos, and goes on after the U.K. (11/25)", () => {
    for (const text of [
      "He lives in the U.S.",
      "Use a pen, i.e. not a pencil.",
      "Dot the i's.",
      "Dot the I's.",
      "The letter i is small.",
    ]) {
      const container = document.createElement("div");
      renderReader(container, text, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      expect(container.querySelector(".misspelled, .grammar-word"), text).toBeNull();
    }
    expect(quietlyFixed("It's in the U.K. now.", realSpelling)).toBe("It's in the U.K. now.");
    // An initial is no typo either (11/26).
    for (const text of ["It was sent by Mrs. F. on Monday.", "I read J. K. Rowling."]) {
      const container = document.createElement("div");
      renderReader(container, text, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      expect(container.querySelector(".misspelled"), text).toBeNull();
    }
    // A stray letter is still a typo.
    const container = document.createElement("div");
    renderReader(container, "I saw a x there.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".misspelled")!.textContent).toBe("x");
  });

  it("starts every sentence with a capital letter, quietly (Liza)", () => {
    expect(quietlyFixed("is the shop open? have a nice day.", realSpelling)).toBe(
      "Is the shop open? Have a nice day.",
    );
    expect(quietlyFixed("i think so", realSpelling)).toBe("I think so.");
    expect(quietlyFixed("“hello,” she said.", realSpelling)).toBe("“Hello,” she said.");
    // Not a new sentence, so the small letter stays.
    const typed = ["I don't know... maybe later.", "“Oh no!” he said.", "3 cats ran.", "iPhone"];
    expect(typed.filter((text) => quietlyFixed(text, realSpelling).startsWith(text))).toEqual(
      typed,
    );
  });

  it("makes a capital after a joining word small, quietly (Liza)", () => {
    expect(quietlyFixed("I was tired so She left", realSpelling)).toBe("I was tired, so she left.");
    expect(quietlyFixed("She cried because The dog ran away.", realSpelling)).toBe(
      "She cried because the dog ran away.",
    );
    // A name, "I", "I think so." and a title keep their capitals.
    const typed = [
      "I was tired and Tom left.",
      "I was tired, so I left.",
      "I think so She left.",
      "The Cat And The Hat",
    ];
    expect(typed.filter((text) => !quietlyFixed(text, realSpelling).startsWith(text))).toEqual([]);
  });

  it("ends a question with a question mark, and a statement with a period", () => {
    const questions = [
      "Where do you live",
      "What's going on",
      "Do you know him",
      "Is it true",
      "How old are you",
      "How many apples do you have",
      "Which book do you want",
      "What time is it",
      "Who knows",
      "Don't you like it",
      "By the way, where is my book",
      "If you see him, can you call me",
      "Does it matter",
      "Why not",
      "Is anybody home",
      "Is the shop open",
      "Is everything okay",
      "You like it, don't you",
    ];
    const statements = [
      "When she heard the news, she cried",
      "When the rain stops, we can go",
      "What he said was true",
      "Where there is smoke, there is fire",
      "How he did it is a mystery",
      "I know where he lives",
      "Do it now",
      "Can you believe it, she said yes",
      "Will is my friend",
      "Where the river ends, the sea begins",
      "Did he leave or not, nobody knows",
      "Do the dishes",
      "Have a nice day",
    ];
    // A question typed with a period gets its question mark too; a short form keeps its dot.
    expect(quietlyFixed("Do you believe in ghosts.", realSpelling)).toBe(
      "Do you believe in ghosts?",
    );
    expect(quietlyFixed("Do you live in the U.S.", realSpelling)).toBe("Do you live in the U.S.?");
    expect(quietlyFixed("He said hello. Do you know him.", realSpelling)).toBe(
      "He said hello. Do you know him?",
    );
    // Only the last sentence decides the end mark.
    expect(quietlyFixed("Do you believe in ghosts He left.", realSpelling)).toBe(
      "Do you believe in ghosts He left.",
    );
    expect(questions.filter((typed) => quietlyFixed(typed, realSpelling) !== `${typed}?`)).toEqual(
      [],
    );
    expect(statements.filter((typed) => quietlyFixed(typed, realSpelling) !== `${typed}.`)).toEqual(
      [],
    );
  });

  it("ends with ! or ... when the words show it belongs there (Liza)", () => {
    const exclamations = [
      "What a beautiful day",
      "What lovely flowers you have",
      "How kind you are",
      "Wow, that's big",
      "Oh no",
      "Look out",
      "Well done",
    ];
    const unfinished = ["I wanted to tell you, but", "She opened the", "Hmm"];
    expect(
      exclamations.filter((typed) => quietlyFixed(typed, realSpelling) !== `${typed}!`),
    ).toEqual([]);
    expect(
      unfinished.filter((typed) => quietlyFixed(typed, realSpelling) !== `${typed}...`),
    ).toEqual([]);
    // The words don't show it: a period.
    for (const typed of ["Shut the door", "I don't want to", "I think so", "How old are you"]) {
      expect(quietlyFixed(typed, realSpelling)).toMatch(/[^.!]\.$|\?$/);
    }
  });

  it("adds a missing period at the end quietly (Liza)", () => {
    const container = document.createElement("div");
    renderReader(container, "She said hello", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".sentence-words")!.textContent).toBe("She said hello.");
    expect(container.querySelector(".period-dot")).toBeNull();
    expect(buttonWithText(container, "Translate sentence")).toBeDefined();
  });

  it("offers only fixes that make sense next to the first (Liza: not “for” or “mom”)", () => {
    const allFixes = (sentence: string) => {
      const container = document.createElement("div");
      renderReader(container, sentence, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      return [...container.querySelectorAll(".spelling-tip button")].map(
        (button) => button.textContent,
      );
    };
    expect(allFixes("My uncle has a fom with cows.")).toEqual(["farm"]);
    expect(allFixes("Please fill out the fom.")).toEqual(["form"]);
    expect(allFixes("I can heer you.")).toEqual(["hear"]);
  });

  it("shows only the word that goes with the action (Liza: works on a frme → only farm)", () => {
    const allFixes = (sentence: string) => {
      const container = document.createElement("div");
      renderReader(container, sentence, {
        translate: fakeTranslator,
        findExamples: fakeExampleFinder([]),
        spelling: realSpelling,
      });
      return [...container.querySelectorAll(".spelling-tip button")].map(
        (button) => button.textContent,
      );
    };
    const cases: [string, string][] = [
      ["She works on a frme.", "farm"],
      ["They live in a small hsoue.", "house"],
      ["She ate the brd.", "bread"],
      ["He drank some watr.", "water"],
      ["She read the lettr.", "letter"],
      ["He wore a hta.", "hat"],
      ["He drove his cra to work.", "car"],
      ["She opened the doro.", "door"],
      ["They played fotball.", "football"],
      ["He sat on the chiar.", "chair"],
      // Everyday words the app's own list didn't have (Liza, 11/27: "computr" offered "compute").
      ["She works on a computr.", "computer"],
      ["I need a new compter.", "computer"],
      ["A lively imagination soon setled it all.", "settled"],
      ["She gave her opinon.", "opinion"],
      ["The hapiness of the family.", "happiness"],
    ];
    const wrong = cases.flatMap(([sentence, expected]) => {
      const found = allFixes(sentence);
      return found.length === 1 && found[0] === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("fixes “to I” to “to me” in the sentence, without a capital", () => {
    const container = document.createElement("div");
    renderReader(container, "She gave it to I.", {
      translate: fakeTranslator,
      findExamples: fakeExampleFinder([]),
      spelling: realSpelling,
    });
    expect(container.querySelector(".grammar-tips")).not.toBeNull();
    expect(container.querySelector(".sentence-button")).toBeNull();
    buttonWithText(container, "me").click();
    const words = [...container.querySelectorAll(".word-button")].map((b) => b.textContent);
    expect(words).toEqual(["She", "gave", "it", "to", "me"]);
    expect(container.querySelector(".grammar-tips")).toBeNull();
    expect(container.querySelector(".sentence-button")).not.toBeNull();
  });

  it("shows coral for a real word that's wrong in the sentence", () => {
    expect(boxFor("He sad hello.")).toBe("coral: said");
    expect(boxFor("He was vary happy.")).toBe("coral: very");
    expect(boxFor("She ate a peace of cake.")).toBe("coral: piece");
  });

  it("shows nothing when the same words are right", () => {
    for (const sentence of ["He looked sad.", "Prices vary a lot.", "The cat sat on the met."]) {
      expect(boxFor(sentence), sentence).toBe("none");
    }
  });
});
