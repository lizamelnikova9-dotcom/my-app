import { describe, expect, it } from "vitest";
import { withCommas, withOpeningComma } from "./commas";

describe("a comma after an opening word (B1, and yes/no from A1)", () => {
  it("adds the comma before the main part", () => {
    expect(withOpeningComma("However I left.")).toBe("However, I left.");
    expect(withOpeningComma("Yes I know.")).toBe("Yes, I know.");
    expect(withOpeningComma("in fact she was right")).toBe("in fact, she was right");
    expect(withOpeningComma("By the way the shop is closed.")).toBe(
      "By the way, the shop is closed.",
    );
    expect(withOpeningComma("“Yes I will,” she said.")).toBe("“Yes, I will,” she said.");
    expect(withOpeningComma("Besides I was tired.")).toBe("Besides, I was tired.");
  });

  it("leaves sentences that need no comma alone", () => {
    const correct = [
      "However, I left.",
      "No one came.",
      "Well done!",
      "However hard he tried, he failed.",
      "Besides the money, he had a car.",
      "Of course she came.",
      "Then she left.",
      "Nobody knows.",
    ];
    expect(correct.filter((sentence) => withOpeningComma(sentence) !== sentence)).toEqual([]);
  });
});

// Each rule: what it fixes, and sentences that must stay as they are.
const RULES: [string, [string, string][], string[]][] = [
  [
    "talking to someone (A1)",
    [
      ["Thank you Tom.", "Thank you, Tom."],
      ["hi Anna", "hi, Anna"],
      ["Good morning Mrs Brown.", "Good morning, Mrs Brown."],
    ],
    ["Dear Tom, how are you?", "Thank you very much.", "Hello I am Tom."],
  ],
  [
    "two sentences joined by but or so (A2)",
    [
      ["I was tired so she left.", "I was tired, so she left."],
      ["I called him but he didn't answer.", "I called him, but he didn't answer."],
      ["It was late so it's time to go.", "It was late, so it's time to go."],
    ],
    [
      "He worked hard so he could buy a car.",
      "I left early so I would be on time.",
      "And so she left.",
      "I was tired and so she left.",
      "I think so she said.",
      "Nobody came but he.",
      "I was so tired.",
      "He was tired, but he stayed.",
    ],
  ],
  [
    "a question tag (B1)",
    [
      ["It's cold isn't it?", "It's cold, isn't it?"],
      // A tag is a question, so it ends with "?" (11/27).
      ["You like tea don't you", "You like tea, don't you?"],
      ["You don't like it do you?", "You don't like it, do you?"],
      ["You don't like it do you", "You don't like it, do you?"],
      ["They aren't here are they", "They aren't here, are they?"],
      ["It doesn't matter does it", "It doesn't matter, does it?"],
    ],
    [
      "Why don't you?",
      "What time is it?",
      "Don't do it.",
      "You may have it.",
      "That isn't it.",
      "Well, why don't you?",
      "Is it cold?",
      // Look like tags but aren't (11/27).
      "I don't like it nor do I.",
      "They didn't go and neither did we.",
      "He doesn't run as fast as they do.",
      "We didn't see what was there.",
      "I didn't do it.",
      "Don't have it.",
    ],
  ],
  [
    "direct speech (B1)",
    [
      ['She said "Hello."', 'She said, "Hello."'],
      ["“Hello” she said.", "“Hello,” she said."],
      ["Tom asked “Where are you?”", "Tom asked, “Where are you?”"],
    ],
    ["“Hello,” she said.", "She said hello.", "“Stop!” he shouted."],
  ],
  [
    "dates (A2)",
    [
      ["It was May 5 2024.", "It was May 5, 2024."],
      ["On Monday May 5 we met.", "On Monday, May 5 we met."],
    ],
    ["It was May 5.", "May I come in?", "He was born in 1990."],
  ],
  [
    "whereas (B2)",
    [["I like tea whereas he likes coffee.", "I like tea, whereas he likes coffee."]],
    ["Whereas he likes coffee, I like tea.", "I like it although it's expensive."],
  ],
];

describe.each(RULES)("a comma for %s", (_name, fixes, correct) => {
  it("adds the comma", () => {
    expect(fixes.map(([typed]) => withCommas(typed))).toEqual(fixes.map(([, right]) => right));
  });

  it("leaves sentences that need no comma alone", () => {
    expect(correct.filter((sentence) => withCommas(sentence) !== sentence)).toEqual([]);
  });
});
