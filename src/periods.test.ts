import { describe, expect, it } from "vitest";
import { missingPeriodsIn } from "./periods";
import { splitIntoTokens } from "./text";

// Each missing period as "words around it → the fix", like the period row shows it.
function periodsIn(sentence: string): string[] {
  const tokens = splitIntoTokens(sentence);
  return missingPeriodsIn(tokens).map(
    (fix) =>
      `${tokens
        .slice(fix.from, fix.to + 1)
        .map((token) => token.text)
        .join("")} → ${fix.right}`,
  );
}

describe("missingPeriodsIn", () => {
  it("puts a question mark after a question (Liza, from Grammarly)", () => {
    expect(periodsIn("Do you believe in ghosts")).toEqual(["ghosts → ghosts?"]);
    expect(periodsIn("Do you believe in ghosts He left.")).toEqual(["ghosts He → ghosts? He"]);
    expect(periodsIn("He left Do you believe in ghosts")).toEqual([
      "left Do → left. Do",
      "ghosts → ghosts?",
    ]);
    expect(periodsIn("He left Where do you live?")).toEqual(["left Where → left. Where"]);
  });

  it("finds a new sentence that starts with a request or a statement (Liza)", () => {
    expect(periodsIn("is the shop open Have a nice day")).toEqual([
      "open Have → open? Have",
      "day → day.",
    ]);
    expect(periodsIn("Where are you Let me help.")).toEqual(["you Let → you? Let"]);
    expect(periodsIn("I am busy Come back later.")).toEqual(["busy Come → busy. Come"]);
    expect(periodsIn("It was cold There was snow everywhere.")).toEqual([
      "cold There → cold. There",
    ]);
  });

  it("doesn't split at a name or a title", () => {
    expect(periodsIn("I met Will yesterday.")).toEqual([]);
    expect(periodsIn("Ask Mark about it.")).toEqual([]);
    expect(periodsIn("We watched Star Wars.")).toEqual([]);
  });

  it("doesn't split a sentence at a question word inside it", () => {
    expect(periodsIn("I know What you did.")).toEqual([]);
    expect(periodsIn("She asked me How old I was.")).toEqual([]);
    expect(periodsIn("She asked me how old I was.")).toEqual([]);
    expect(periodsIn("He asked what time I left.")).toEqual([]);
  });

  it("finds a missing period at the end of the text (Liza)", () => {
    expect(periodsIn("She said hello")).toEqual(["hello → hello."]);
    expect(periodsIn("We went home")).toEqual(["home → home."]);
  });

  it("finds a missing period before a word that starts a new sentence (Liza)", () => {
    const cases: [string, string][] = [
      ["She works on a farm She said hello.", "farm She → farm. She"],
      ["He came home He was tired.", "home He → home. He"],
      ["The dog barked The cat ran.", "barked The → barked. The"],
      ["We ate dinner They left.", "dinner They → dinner. They"],
      ["It was late We went home.", "late We → late. We"],
      ["I like the park It is big.", "park It → park. It"],
      ["He lost his keys My mom found them.", "keys My → keys. My"],
      ["He came home I was happy.", "home I → home. I"],
      ["She left I'm sad.", "left I'm → left. I'm"],
      ["I want to go from here She works on a farm.", "here She → here. She"],
      ["I saw him yesterday He was happy.", "yesterday He → yesterday. He"],
    ];
    const wrong = cases.flatMap(([sentence, expected]) => {
      const found = periodsIn(sentence);
      return found.length === 1 && found[0] === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves correct book sentences alone (Alice and Tom Sawyer, 11/16)", () => {
    const book = [
      "This is the driest thing I know.",
      "I’m sure I shan’t be able!",
      "“Not I!” he replied.",
      "All I know is, it would feel very queer to me.",
      "At least I know who I was when I got up this morning.",
      "I reckon he’s right.",
      "I bet I could do it.",
      "Wait till he comes.",
      "I’m afraid I can’t put it more clearly.",
      "Nevertheless she uncorked it and put it to her lips.",
    ];
    expect(book.flatMap(periodsIn)).toEqual([]);
  });

  it("leaves correct sentences alone", () => {
    const correct = [
      "She said hello.",
      "Is she here?",
      "Stop!",
      "“Come here,” she said.",
      "I don't know…",
      "I saw Anna yesterday.",
      "Mr Brown came home.",
      "Yesterday I was happy.",
      "When I was young, we lived in Moscow.",
      "I think I was right.",
      "He said that I could go.",
      "Can I go now?",
      "Last night I went to bed early.",
      "My brother and I went home.",
      "She is taller than I am.",
      "Many times I tried.",
      "Of course I will help you.",
      "Every day I run.",
      "Here I am.",
      "This is the house I live in.",
      "The man I saw was tall.",
      "She is the only friend I have.",
      "That was the first time I saw the sea.",
      "THE END.",
      "The Cat In The Hat.",
    ];
    const flagged = correct.flatMap((sentence) => {
      const found = periodsIn(sentence);
      return found.length === 0 ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });
});
