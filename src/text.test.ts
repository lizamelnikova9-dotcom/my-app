import { describe, expect, it } from "vitest";
import { splitIntoSentences, splitIntoTokens } from "./text";

describe("splitIntoSentences", () => {
  // Liza, 2026-11-28: the quote was on its own line, so the next line is a new sentence.
  it("ends the sentence after a quote on its own line, unless who said it comes next", () => {
    expect(splitIntoSentences('"Happy birthday, Haymitch!"\nthe upside of it is clear.')).toEqual([
      '"Happy birthday, Haymitch!"',
      "the upside of it is clear.",
    ]);
    expect(splitIntoSentences('"Wait!"\nshe cried.')).toEqual(['"Wait!" she cried.']);
    expect(splitIntoSentences('"Are you ready?"\nmy mother asked.')).toEqual([
      '"Are you ready?" my mother asked.',
    ]);
    expect(splitIntoSentences('"Go away!"\nsaid the Duchess.')).toEqual([
      '"Go away!" said the Duchess.',
    ]);
    // Books wrap lines anywhere, so a quote that only ends a line goes on (A Christmas Carol).
    expect(
      splitIntoSentences('He tried to say "Humbug!"\nbut stopped at the first syllable.'),
    ).toEqual(['He tried to say "Humbug!" but stopped at the first syllable.']);
  });

  it("splits a paragraph at periods, question marks and exclamation marks", () => {
    expect(splitIntoSentences("It was late. Was he home? Yes!")).toEqual([
      "It was late.",
      "Was he home?",
      "Yes!",
    ]);
  });

  it("does not split after titles like Mr. or initials", () => {
    expect(splitIntoSentences("Mr. Smith met J. K. Rowling. They talked.")).toEqual([
      "Mr. Smith met J. K. Rowling.",
      "They talked.",
    ]);
  });

  it("splits sentences typed in lowercase", () => {
    expect(splitIntoSentences("he went home. she slept.")).toEqual(["he went home.", "she slept."]);
    expect(splitIntoSentences("It was late. he was tired!")).toEqual([
      "It was late.",
      "he was tired!",
    ]);
    // Trailing off with "..." keeps going.
    expect(splitIntoSentences("I don't know... maybe later.")).toEqual([
      "I don't know... maybe later.",
    ]);
  });

  it("keeps dialogue and 'she said' together as one sentence", () => {
    expect(splitIntoSentences("“Stop!” she said. He stopped.")).toEqual([
      "“Stop!” she said.",
      "He stopped.",
    ]);
  });

  it("splits after a quote when the next sentence starts with a capital", () => {
    expect(splitIntoSentences("He shouted, “Run!” Everyone ran.")).toEqual([
      "He shouted, “Run!”",
      "Everyone ran.",
    ]);
  });

  it("joins lines broken by the page layout", () => {
    expect(splitIntoSentences("The old man\nwalked slowly.")).toEqual([
      "The old man walked slowly.",
    ]);
  });

  it("starts a new sentence at a line that starts with a dash, a bullet or a number (Liza)", () => {
    expect(splitIntoSentences("- He go home\n- I ate and apple\n• a honest man")).toEqual([
      "- He go home",
      "- I ate and apple",
      "• a honest man",
    ]);
    expect(splitIntoSentences("— Hello, — he said.\n— Hi.")).toEqual([
      "— Hello, — he said.",
      "— Hi.",
    ]);
    expect(splitIntoSentences("1. Milk\n2) eggs and bread")).toEqual([
      "1. Milk",
      "2) eggs and bread",
    ]);
  });

  it("keeps a dash inside a line, a hyphen and a dash with no space in the sentence", () => {
    expect(splitIntoSentences("I was — well — tired\n-- and then\nwell-known.")).toEqual([
      "I was — well — tired -- and then well-known.",
    ]);
    // A mark with nothing after it is no sentence.
    expect(splitIntoSentences("Milk.\n- ")).toEqual(["Milk."]);
  });

  it("keeps a last sentence that has no period", () => {
    expect(splitIntoSentences("First one. And then")).toEqual(["First one.", "And then"]);
  });

  it("returns nothing for empty text", () => {
    expect(splitIntoSentences("   \n ")).toEqual([]);
  });
});

describe("splitIntoTokens", () => {
  it("separates clickable words from punctuation and spaces", () => {
    const words = splitIntoTokens("Don't stop, well-known friend!")
      .filter((token) => token.isWord)
      .map((token) => token.text);
    expect(words).toEqual(["Don't", "stop", "well-known", "friend"]);
  });

  it("keeps every character so the sentence reads the same", () => {
    const sentence = "“Hello,” he said — quietly.";
    const rebuilt = splitIntoTokens(sentence)
      .map((token) => token.text)
      .join("");
    expect(rebuilt).toBe(sentence);
  });
});
