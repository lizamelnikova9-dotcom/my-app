// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { renderReader } from "./reader";
import { createSpellChecker } from "./spelling";
import { specialMeaning } from "./specialWords";
import { splitIntoTokens } from "./text";

const spelling = createSpellChecker();

// The label of `word` in the sentence ("сленг", "устар."), or "normal".
function labelOf(sentence: string, word: string): string {
  const words = splitIntoTokens(sentence)
    .filter((token) => token.isWord)
    .map((token) => token.text);
  const at = words.indexOf(word);
  return specialMeaning(word, words.slice(0, at), words.slice(at + 1))?.label ?? "normal";
}

describe("old and slang words (Liza, 11/23)", () => {
  it("gives the old or slang meaning where the words around point to it", () => {
    const cases: [string, string, string][] = [
      ["Thou art my friend.", "art", "устар."],
      ["Wherefore art thou sad?", "art", "устар."],
      ["He ghosted me.", "ghosted", "сленг"],
      ["She will ghost him.", "ghost", "сленг"],
      ["That's fire.", "fire", "сленг"],
      ["I'm shook.", "shook", "сленг"],
      ["I'm dead.", "dead", "сленг"],
      ["He's salty.", "salty", "сленг"],
      ["Bet.", "Bet", "сленг"],
      ["Slay, queen!", "Slay", "сленг"],
      ["She's goals.", "goals", "сленг"],
      ["'Tis a fine day.", "Tis", "устар."],
      ["’Tis a fine day.", "Tis", "устар."],
      ["OMG, really?", "OMG", "сленг"],
      ["My besties came.", "besties", "сленг"],
      ["He yeeted the ball.", "yeeted", "сленг"],
      ["She ghosts me.", "ghosts", "сленг"],
      ["Y’all are late.", "Y’all", "сленг"],
    ];
    expect(cases.map(([sentence, word]) => labelOf(sentence, word))).toEqual(
      cases.map(([, , label]) => label),
    );
  });

  it("keeps the normal meaning everywhere else", () => {
    const cases: [string, string][] = [
      ["Art is life.", "Art"],
      ["I saw a ghost.", "ghost"],
      ["The house is on fire.", "fire"],
      ["He shook his head.", "shook"],
      ["The fish is dead.", "dead"],
      ["The soup is salty.", "salty"],
      ["I bet you're right.", "bet"],
      ["The room was lit.", "lit"],
      ["He will slay the dragon.", "slay"],
      ["He scored two goals.", "goals"],
      ["He wore a cap.", "cap"],
      ["I cringe at that.", "cringe"],
      // Not a form of a slang word: "stand" isn't "stan", "famed" isn't "fam", "fired" isn't "fire".
      ["I stand here.", "stand"],
      ["He is famed.", "famed"],
      ["He was fired.", "fired"],
    ];
    expect(cases.filter(([sentence, word]) => labelOf(sentence, word) !== "normal")).toEqual([]);
  });

  it("calls old and slang words real words, but still catches typos", () => {
    const real = [
      "rizz",
      "sus",
      "bestie",
      "besties",
      "simping",
      "yeeted",
      "vibing",
      "Tis",
      "goest",
    ];
    // British pasts aren't typos either (11/25).
    real.push("learnt", "spelt", "dreamt", "burnt");
    expect(real.filter((word) => !spelling.isCorrect(word))).toEqual([]);
    // "honnest" isn't an old form of "hon": the -ing form would be "honning".
    const typos = ["scool", "tabel", "foward", "honnest", "intresting", "walkt"];
    expect(typos.filter((word) => spelling.isCorrect(word))).toEqual([]);
  });

  it("shows the meaning with a grey label, so it's clear it's old or slang", async () => {
    const container = document.createElement("div");
    renderReader(container, "Thou art my friend.", {
      translate: async (text) => `RU(${text})`,
      findExamples: async () => [],
      spelling,
    });
    const art = [...container.querySelectorAll<HTMLButtonElement>(".word-button")].find(
      (button) => button.textContent === "art",
    )!;
    art.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    const meaning = art.parentElement!.querySelector(".word-meaning")!;
    expect(meaning.textContent).toBe("есть (ты есть) устар.");
    expect(meaning.querySelector(".meaning-label")!.textContent).toBe("устар.");
  });

  it("puts no wrong period dot after old words or slang openers", () => {
    for (const sentence of [
      "Hither and thither they ran.",
      "Ere long he slept.",
      "Tbh I don't know.",
    ]) {
      const container = document.createElement("div");
      renderReader(container, sentence, {
        translate: async (text) => text,
        findExamples: async () => [],
        spelling,
      });
      expect(container.querySelector(".period-dot, .misspelled"), sentence).toBeNull();
    }
  });
});
