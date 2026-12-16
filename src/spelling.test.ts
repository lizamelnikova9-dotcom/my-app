import { describe, expect, it } from "vitest";
import { createSpellChecker } from "./spelling";

const checker = createSpellChecker();

describe("createSpellChecker", () => {
  it("accepts real words in any form", () => {
    for (const word of [
      "room",
      "rooms",
      "running",
      "ran",
      "don't",
      "don’t",
      "She",
      "children",
      "happier",
    ]) {
      expect(checker.isCorrect(word), word).toBe(true);
    }
  });

  it("accepts British spellings, which many books use", () => {
    for (const word of [
      "colour",
      "neighbourhood",
      "realised",
      "centre",
      "travelled",
      "favourite",
      "catalogue",
      "defence",
    ]) {
      expect(checker.isCorrect(word), word).toBe(true);
    }
  });

  it("accepts both spellings and words used in only one country (Liza, 11/26)", () => {
    const british =
      "marvellous jewellery grey cheque programme tyre pyjamas moustache judgement fulfil curtsey".split(
        " ",
      );
    const onlyOneCountry =
      "lorry fortnight biscuit petrol maths sidewalk faucet gotten zipcode".split(" ");
    expect([...british, ...onlyOneCountry].filter((word) => !checker.isCorrect(word))).toEqual([]);
    // Typos stay typos.
    expect(
      "scool colur favorit marvelus recieve seperate".split(" ").filter(checker.isCorrect),
    ).toEqual([]);
  });

  it("spots misspelled words and suggests the real one", () => {
    expect(checker.isCorrect("rom")).toBe(false);
    expect(checker.suggest("rom")).toContain("room");
    expect(checker.isCorrect("becuase")).toBe(false);
    expect(checker.suggest("becuase")[0]).toBe("because");
  });
});
