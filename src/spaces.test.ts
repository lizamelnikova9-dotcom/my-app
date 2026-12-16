import { describe, expect, it } from "vitest";
import { missingSpaceAt, withExtraSpacesRemoved } from "./spaces";
import { createSpellChecker } from "./spelling";
import { splitIntoTokens } from "./text";

const spelling = createSpellChecker();

// The two words the stuck word in `sentence` splits into, joined with a space, or "" if none.
function splitOf(sentence: string, stuck: string): string {
  const tokens = splitIntoTokens(sentence);
  return (
    missingSpaceAt(
      tokens,
      tokens.findIndex((token) => token.text === stuck),
      spelling.isCorrect,
    )?.join(" ") ?? ""
  );
}

describe("missingSpaceAt", () => {
  it("splits two words stuck together (Liza)", () => {
    const cases: [string, string, string][] = [
      ["She works on a farmshe said hello.", "farmshe", "farm she"],
      ["He came back tothe house.", "tothe", "to the"],
      ["They livedin a small house.", "livedin", "lived in"],
      ["She went to bedearly.", "bedearly", "bed early"],
      ["I have never seen sucha garden.", "sucha", "such a"],
      ["Ihave a dog.", "Ihave", "I have"],
      ["The dog barkedat the stranger.", "barkedat", "barked at"],
      ["She said hello in hismother's house.", "hismother's", "his mother's"],
      ["We could hear the rain on theroof.", "theroof", "the roof"],
    ];
    const wrong = cases.flatMap(([sentence, stuck, right]) => {
      const found = splitOf(sentence, stuck);
      return found === right ? [] : [`${stuck} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves typos to the spelling box", () => {
    const typos: [string, string][] = [
      ["I am goin home.", "goin"],
      ["noboy knew where it was.", "noboy"],
      ["He put the book on the sheelf.", "sheelf"],
      ["He told his mother aabout the letter.", "aabout"],
      ["It started to snow late in the aftermoon.", "aftermoon"],
      ["She said helli.", "helli"],
      ["The dog barled at me.", "barled"],
      ["They live by thesea.", "thesea"],
    ];
    const split = typos.flatMap(([sentence, typo]) => {
      const found = splitOf(sentence, typo);
      return found === "" ? [] : [`${typo} → ${found}`];
    });
    expect(split).toEqual([]);
  });

  it("joins a word broken by extra spaces, quietly (Liza)", () => {
    const cases: [string, string][] = [
      ["She works on a fa rm.", "She works on a farm."],
      ["She works on a f arm.", "She works on a farm."],
      ["She wo rks on a f a r m.", "She works on a farm."],
      ["The chil dren played.", "The children played."],
      ["He was ha ppy.", "He was happy."],
      ["Do you believe in gho sts?", "Do you believe in ghosts?"],
      ["She heard the n ews.", "She heard the news."],
      ["I will c all back later.", "I will call back later."],
    ];
    const wrong = cases.flatMap(([broken, right]) => {
      const found = withExtraSpacesRemoved(broken, spelling.isCorrect);
      return found === right ? [] : [`${broken} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("keeps two real words apart", () => {
    const sentences = [
      "The old chair fell a part.",
      "My fat her gave up smoking.",
      "She gets a long with everyone.",
      "I saw Mr Own.",
      "We have to make a decision to day.",
    ];
    const joined = sentences.filter(
      (sentence) => withExtraSpacesRemoved(sentence, spelling.isCorrect) !== sentence,
    );
    expect(joined).toEqual([]);
  });
});
