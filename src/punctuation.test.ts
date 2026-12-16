import { describe, expect, it } from "vitest";
import { withTidyPunctuation } from "./punctuation";

describe("withTidyPunctuation", () => {
  it("fixes punctuation slips quietly (Liza)", () => {
    const slips: [string, string][] = [
      // A space before the mark.
      ["She works on a farm , she said hello.", "She works on a farm, she said hello."],
      ["She said hello .", "She said hello."],
      ["It was big ( very big ) .", "It was big (very big)."],
      ["“Come here ,” she said.", "“Come here,” she said."],
      ["Really ?!", "Really?!"],
      // A doubled mark.
      ["She works on a farm,, she said hello.", "She works on a farm, she said hello."],
      ["She said hello..", "She said hello."],
      // No space after the mark.
      ["She works on a farm,she said hello.", "She works on a farm, she said hello."],
      ["She works on a farm ,she said hello.", "She works on a farm, she said hello."],
      ["She said hello.She went home.", "She said hello. She went home."],
      ["Is she here?She is.", "Is she here? She is."],
      ["She had three things:milk, eggs and bread.", "She had three things: milk, eggs and bread."],
      // Too many dots (Liza: "......." isn't right), and marks that collide.
      ["I don't know.... she said.", "I don't know... she said."],
      ["I don't know.......", "I don't know..."],
      ["He left . . . .", "He left..."],
      ["I know....She left.", "I know... She left."],
      ["Wait….", "Wait…"],
      ["Is that true?..", "Is that true?"],
      ["He left,.", "He left."],
      ["He left.,", "He left."],
      ["He left,,.", "He left."],
      ["He left,!", "He left!"],
      ["He left,?", "He left?"],
      ["He left;.", "He left."],
      ["He left:.", "He left."],
      ["Why?.", "Why?"],
      ["Stop!.", "Stop!"],
      ["Why?.She left.", "Why? She left."],
      ["Are you sure.?", "Are you sure?"],
      ["Stop.!", "Stop!"],
      ["“Stop!,” he said.", "“Stop!” he said."],
      ["“Why?,” he asked.", "“Why?” he asked."],
      ["etc..", "etc."],
      ["at 5 p.m..", "at 5 p.m."],
      // Dots between things in a list (Liza: "milk... eggs, etc., and bread").
      ["He bought milk... eggs, etc., and bread.", "He bought milk, eggs, etc., and bread."],
      ["We need apples... pears, and plums.", "We need apples, pears, and plums."],
      ["She speaks English… French, or German.", "She speaks English, French, or German."],
      ["He bought milk.. eggs, and bread.", "He bought milk, eggs, and bread."],
      ["He bought milk.... eggs, and bread.", "He bought milk, eggs, and bread."],
      ["Bring red... blue, green and yellow pens.", "Bring red, blue, green and yellow pens."],
      ["Milk... eggs, and bread are on the table.", "Milk, eggs, and bread are on the table."],
      ["He bought milk, eggs... bread, and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk... eggs... bread, and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk ... eggs, and bread.", "He bought milk, eggs, and bread."],
      ["He bought milk...eggs, and bread.", "He bought milk, eggs, and bread."],
      ["He bought milk . . . eggs, and bread.", "He bought milk, eggs, and bread."],
      ["He bought milk... eggs, etc.", "He bought milk, eggs, etc."],
      [
        "He bought fresh milk... brown eggs, and bread.",
        "He bought fresh milk, brown eggs, and bread.",
      ],
      ["We need milk... eggs, bread, butter.", "We need milk, eggs, bread, butter."],
      ["He bought milk, eggs... and bread.", "He bought milk, eggs, and bread."],
      ["She has a cat… a dog, and a fish.", "She has a cat, a dog, and a fish."],
      ["She has my book... his pen, and your bag.", "She has my book, his pen, and your bag."],
      ["We need bread... jelly, and butter.", "We need bread, jelly, and butter."],
      // A wrong mark after a later thing in the list (Liza: "after second or third word").
      ["He bought milk, eggs, bread... and butter.", "He bought milk, eggs, bread, and butter."],
      [
        "He bought milk, eggs, bread... jam, and butter.",
        "He bought milk, eggs, bread, jam, and butter.",
      ],
      [
        "He bought milk, eggs, bread, jam... and butter.",
        "He bought milk, eggs, bread, jam, and butter.",
      ],
      ["He bought milk, eggs.. bread, and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs, bread,, and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs. bread, and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs, bread. and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs; bread, and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs, bread; and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs,. bread, and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs!! bread, and butter.", "He bought milk, eggs, bread, and butter."],
      [
        "He bought milk, eggs. brown bread, and butter.",
        "He bought milk, eggs, brown bread, and butter.",
      ],
      [
        "He bought milk... eggs... bread... and butter.",
        "He bought milk, eggs, bread, and butter.",
      ],
      // Two wrong marks in one list (Liza found "milk, eggs. bread; and butter" split in two).
      ["He bought milk, eggs. bread; and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs; bread. and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk, eggs!! bread.. and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk; eggs; bread; and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk. eggs, bread, and butter.", "He bought milk, eggs, bread, and butter."],
      ["He bought milk... eggs; bread. and butter.", "He bought milk, eggs, bread, and butter."],
      [
        "He bought milk, eggs. bread; jam. and butter.",
        "He bought milk, eggs, bread, jam, and butter.",
      ],
      [
        "He bought milk, eggs. brown bread; and butter.",
        "He bought milk, eggs, brown bread, and butter.",
      ],
      ["He bought milk, eggs. bread and butter.", "He bought milk, eggs, bread and butter."],
      // A comma and a period together, mid-sentence: the sentence goes on.
      [
        "When she heard the news,. she broke down and cried.",
        "When she heard the news, she broke down and cried.",
      ],
      ["Go away,. I'm busy.", "Go away, I'm busy."],
      ["I was tired;. she left.", "I was tired; she left."],
      ["I was tired.; she left.", "I was tired; she left."],
      ["I was tired;. I left.", "I was tired; I left."],
      ["He left., then she came.", "He left, then she came."],
      // Mixed-up marks in lists, found by breaking lists on purpose.
      ["He bought books,. milk, and apples.", "He bought books, milk, and apples."],
      [
        "He bought plates!! apples, books,, and cats.",
        "He bought plates, apples, books, and cats.",
      ],
      ["He bought apples,. cats,milk, and plates.", "He bought apples, cats, milk, and plates."],
      // A long run of ! and ? (Liza chose: "!!" and "??" stay, longer runs become two).
      ["Really!!!", "Really!!"],
      ["Really!!!!!", "Really!!"],
      ["Why????", "Why??"],
      ["What?!?!?!", "What?!"],
      ["What!?!?", "What!?"],
    ];
    const wrong = slips.flatMap(([typed, right]) => {
      const fixed = withTidyPunctuation(typed);
      return fixed === right ? [] : [`${typed} → ${fixed}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves punctuation that's on purpose alone", () => {
    const correct = [
      "I don't know...",
      "Really?!",
      "It costs 3.5 dollars.",
      "He paid 3,000 dollars.",
      "The train leaves at 10:30.",
      "We need, e.g. milk and eggs.",
      "He joined the U.S. Army.",
      "Mr. Brown came home.",
      "“Why?” he asked.",
      "She said: “Hi.”",
      "Go to www.google.com now.",
      "She smiled - then left.",
      // Marks that make sense together (Liza: "if it makes sense, don't correct it").
      "I don't know... she said.",
      "Wait… what?",
      "What!?",
      "Really!!",
      "Why??",
      "No!! Not again!!",
      "Did you eat?! Tell me!",
      "And then...?",
      "Wait...!",
      "So... what now?",
      "(Really?!)",
      "“Really?!” he said.",
      "“Stop!” she cried.",
      "He said, “Wait...”",
      "She asked, “Are you coming?” and left.",
      // Dots that are a pause, not a list.
      "Well... yes, and no.",
      "Hm... okay.",
      "I wanted to say... never mind, and left.",
      "He thought... maybe, and then left.",
      "I waited... and waited, and waited.",
      "I don't know... Anna, is that you?",
      "It was dark... cold, too.",
      "He bought milk... and bread.",
      "I don't know... she said, and left.",
      "I was tired... he said, and I left.",
      "Wait... John, or Anna?",
      "I waited, and waited... and waited.",
      "I thought... you know, that he left.",
      "Yes, maybe... and then he left.",
      "He looked at me... slowly, and then smiled.",
      "So... the end, or not?",
      // Not a list, or a dot that belongs there.
      "I waited... waited... and waited.",
      "He bought milk, eggs, etc. and bread.",
      "He came home, ate. Then he slept.",
      "He bought milk, eggs. And then he left.",
      "She said yes, well... and left.",
      "I was tired, so tired... and cold.",
      "He came home, ate. Bread and butter.",
      "He ran; he fell; and he cried.",
      "I came; I saw; and I won.",
      // A short form's dot next to another mark.
      "milk, eggs, etc., and bread",
      "We met at 5 p.m.?",
      "He left at 10 a.m., then slept.",
      "She lives in the U.S.!",
      "Mr. Brown, Mrs. Green and Dr. Smith came.",
      "He wrote J. K. Rowling's name.",
      "It costs $3.50!",
      "Version 2.0?",
      "The score was 3:2!",
    ];
    expect(correct.filter((sentence) => withTidyPunctuation(sentence) !== sentence)).toEqual([]);
  });
});
