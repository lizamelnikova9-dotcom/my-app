import { describe, expect, it } from "vitest";
import { grammarAt } from "./grammar";
import { createSpellChecker } from "./spelling";
import { suggestForMisspelling, suggestForStrayLetter } from "./suggestions";
import { splitIntoTokens } from "./text";

// The suggestions for the stray letter in a sentence.
function suggestionsIn(sentence: string, letter: string): string[] {
  const tokens = splitIntoTokens(sentence);
  return suggestForStrayLetter(
    tokens,
    tokens.findIndex((token) => token.text === letter),
  );
}

describe("suggestForStrayLetter", () => {
  it("offers only the word that completes an expression", () => {
    expect(suggestionsIn("She will pick you u.", "u")).toEqual(["up"]);
    expect(suggestionsIn("Give it b!", "b")).toEqual(["back"]);
  });

  it("offers words that fit the sentence, most likely first", () => {
    const cases: [string, string, string][] = [
      ["I saw t dog.", "t", "the"],
      ["He wanted t go.", "t", "to"],
      ["She is very h.", "h", "happy"],
      ["He w to school.", "w", "went"],
      ["They s in the garden.", "s", "sat"],
      ["We s on the bench.", "s", "sat"],
      ["Put it o the table.", "o", "on"],
      ["It was c outside.", "c", "cold"],
      ["It is v cold.", "v", "very"],
      ["He gave m a book.", "m", "me"],
      ["The dog r away.", "r", "ran"],
      ["I am t.", "t", "tired"],
      // "did" or "does": one letter can't tell the time, and since "do the dishes" became an
      // expression (11/26) the present comes first.
      ["He d the dishes.", "d", "did|does"],
    ];
    const wrong = cases.flatMap(([sentence, letter, expected]) => {
      const suggestions = suggestionsIn(sentence, letter);
      return expected.split("|").includes(suggestions[0])
        ? []
        : [`${sentence} → ${suggestions.join(", ")}`];
    });
    expect(wrong).toEqual([]);
  });

  it("keeps verbs in agreement with the subject", () => {
    expect(suggestionsIn("She l at me.", "l")).toEqual(["laughs", "laughed"]);
    expect(suggestionsIn("The dog r away.", "r")).not.toContain("run");
    expect(suggestionsIn("We w home.", "w")).not.toContain("was");
  });

  it("doesn't put words like 'here' after 'very'", () => {
    expect(suggestionsIn("She is very h.", "h")).not.toContain("here");
  });
});

describe("suggestForMisspelling", () => {
  const spelling = createSpellChecker();

  // The first suggestion for the misspelled word in a sentence.
  function bestFixIn(sentence: string, typo: string): string {
    const tokens = splitIntoTokens(sentence);
    const position = tokens.findIndex((token) => token.text === typo);
    return suggestForMisspelling(tokens, position, spelling.suggest(typo), spelling.isCorrect)[0];
  }

  it("offers the form of be, have or do that fits the person, in one tap (Liza, 11/25)", () => {
    const cases: [string, string, string][] = [
      ["I wese happy.", "wese", "was"],
      ["They wese happy.", "wese", "were"],
      ["I hass a cat.", "hass", "have"],
      // The apostrophe left out, with the person's form.
      ["She dont know.", "dont", "doesn't"],
      ["I dont know.", "dont", "don't"],
      ["im tired.", "im", "I'm"],
      ["They didnt come.", "didnt", "didn't"],
      // Other words keep their own form: "decidd" is "decided", not "deciding".
      ["She had decidd to go.", "decidd", "decided"],
    ];
    expect(cases.map(([sentence, typo]) => bestFixIn(sentence, typo))).toEqual(
      cases.map(([, , fix]) => fix),
    );
  });

  it("offers fixes that bring no grammar box right after (Liza, 11/25)", () => {
    // "setled" used to offer "selled", and grammar then wanted "sold".
    for (const [sentence, typo] of [
      ["A lively imagination soon setled it all.", "setled"],
      ["You think you're soe, now.", "soe"],
    ]) {
      const tokens = splitIntoTokens(sentence);
      const position = tokens.findIndex((token) => token.text === typo);
      const fix = bestFixIn(sentence, typo);
      const fixed = tokens.map((token, index) =>
        index === position ? { ...token, text: fix } : token,
      );
      expect(grammarAt(fixed, position), `${sentence} → ${fix}`).toBeUndefined();
    }
  });

  it("puts the right word first", () => {
    const cases: [string, string, string][] = [
      ["She ran out of the rom crying.", "rom", "room"],
      ["He went to the scool.", "scool", "school"],
      ["He walkd home.", "walkd", "walked"],
      ["Teh cat slept.", "Teh", "the"],
      ["I recieved a letter.", "recieved", "received"],
      ["She is verry happy.", "verry", "very"],
      ["They whent to school.", "whent", "went"],
      ["She lookd at me.", "lookd", "looked"],
    ];
    const wrong = cases.flatMap(([sentence, typo, expected]) => {
      const best = bestFixIn(sentence, typo);
      return best === expected ? [] : [`${sentence} → ${best}`];
    });
    expect(wrong).toEqual([]);
  });

  it("gives the real form of words made with the usual rule", () => {
    expect(bestFixIn("She runned away.", "runned")).toBe("ran");
    expect(bestFixIn("He goed home.", "goed")).toBe("went");
    expect(bestFixIn("The childs played.", "childs")).toBe("children");
    expect(bestFixIn("He has two roomes.", "roomes")).toBe("rooms");
  });

  // Liza (11/02): "quiete" offered "quite", and picking it showed "did you mean quiet?".
  it("doesn't offer a fix that the word check would call wrong", () => {
    const allFixesIn = (sentence: string, typo: string) => {
      const tokens = splitIntoTokens(sentence);
      const position = tokens.findIndex((token) => token.text === typo);
      return suggestForMisspelling(tokens, position, spelling.suggest(typo), spelling.isCorrect);
    };
    const cases: [string, string, string, string][] = [
      // sentence, typo, a fix it must offer, a fix it must not offer
      ["She is quiete.", "quiete", "quiet", "quite"],
      ["She was very quiete.", "quiete", "quiet", "quite"],
      ["Don't lllose it.", "lllose", "lose", "loose"],
      ["We wwwwwere happy.", "wwwwwere", "were", "where"],
      ["He is quiete and shy.", "quiete", "quiet", "quite"],
      ["It was a quiete room.", "quiete", "quiet", "quite"],
      ["Be quiete!", "quiete", "quiet", "quite"],
      ["It was quitee good.", "quitee", "quite", "quiet"],
    ];
    const wrong = cases.flatMap(([sentence, typo, offered, notOffered]) => {
      const fixes = allFixesIn(sentence, typo);
      return fixes.includes(offered) && !fixes.includes(notOffered)
        ? []
        : [`${sentence} → ${fixes.join(", ")}`];
    });
    expect(wrong).toEqual([]);
  });

  // Liza (11/02): any typo of a word, a letter missing, extra, doubled or swapped, should offer
  // the right word first. Common short words used to lose to rare ones: "frm" → farm, arm.
  it("puts the right word first for typos of common words", () => {
    const cases: [string, string, string][] = [
      ["I want to go frm here.", "frm", "from"],
      ["I want to go fom here.", "fom", "from"],
      ["I want to go rfom here.", "rfom", "from"],
      ["I want to go froom here.", "froom", "from"],
      ["Wher are you?", "Wher", "where"],
      ["Whre are you?", "Whre", "where"],
      ["I'll show you wher he is.", "wher", "where"],
      ["Hte dog ran away.", "Hte", "the"],
      ["Teh dog ran away.", "Teh", "the"],
      ["The cat sat on hte met.", "hte", "the"],
      ["She cooked nd ate dinner.", "nd", "and"],
      ["She cooked nad ate dinner.", "nad", "and"],
      ["She cooked aand ate dinner.", "aand", "and"],
      ["Look over thre.", "thre", "there"],
      ["Look over ther.", "ther", "there"],
      ["Better tha ever.", "tha", "than"],
      ["She is bigger han me.", "han", "than"],
      ["Wer you there?", "Wer", "were"],
    ];
    const wrong = cases.flatMap(([sentence, typo, expected]) => {
      const best = bestFixIn(sentence, typo);
      return best === expected ? [] : [`${sentence} → ${best}`];
    });
    expect(wrong).toEqual([]);
  });

  // Liza (11/02): "farrrmm" said "no suggestions", since it's more than one slip from "farm".
  it("fixes letters typed too many times", () => {
    const cases: [string, string, string][] = [
      ["She works at a faaarrrrrm.", "faaarrrrrm", "farm"],
      ["She works at a ffaaarrrrrmmm.", "ffaaarrrrrmmm", "farm"],
      ["She works at a farrrrrrrrrm.", "farrrrrrrrrm", "farm"],
      ["Faaarrrrrms are big.", "Faaarrrrrms", "farms"],
      ["I am soooo tired.", "soooo", "so"],
      ["She is happpppy.", "happpppy", "happy"],
      ["Helllllooo!", "Helllllooo", "hello"],
      ["The rooooom was dark.", "rooooom", "room"],
      ["Thhhhe dog ran.", "Thhhhe", "the"],
      ["We are friiiiends.", "friiiiends", "friends"],
      ["I live on a farrrmm.", "farrrmm", "farm"],
      ["She saw the bbeeaauuttiiffuull sky.", "bbeeaauuttiiffuull", "beautiful"],
      ["She saw the bbbeeeaaauuutttiiifffuuulll sky.", "bbbeeeaaauuutttiiifffuuulll", "beautiful"],
      ["A sssaaad story.", "sssaaad", "sad"],
      ["She was ssaadd that he left.", "ssaadd", "sad"],
      ["Theee dog ran away.", "Theee", "the"],
      ["Yesterday heee went home.", "heee", "he"],
      ["It's toooo close.", "toooo", "too"],
      ["It's tttoo close.", "tttoo", "too"],
      ["I live on a faaarm.", "faaarm", "farm"],
      ["I live on a farmmm.", "farmmm", "farm"],
      ["She is sooo happy.", "sooo", "so"],
      ["She is soooo happy.", "soooo", "so"],
      ["Looooose clothes are comfortable.", "Looooose", "loose"],
      ["Pleeeease come home.", "Pleeeease", "please"],
      ["The dooog barked.", "dooog", "dog"],
      ["I am verrry tired.", "verrry", "very"],
      ["We went to the scchoool.", "scchoool", "school"],
    ];
    const wrong = cases.flatMap(([sentence, typo, expected]) => {
      const best = bestFixIn(sentence, typo);
      return best === expected ? [] : [`${sentence} → ${best}`];
    });
    expect(wrong).toEqual([]);
  });

  // Liza (11/03): a squeezed word is picked by the sentence around it, not by its length.
  it("picks the squeezed word that fits the sentence", () => {
    const cases: [string, string, string][] = [
      ["A set offf keys.", "offf", "of"],
      ["Turn offf the light.", "offf", "off"],
      ["I'd love tooo.", "tooo", "to"],
      ["It's tooo close.", "tooo", "too"],
      ["Looooose clothes are comfortable.", "Looooose", "loose"],
      ["Don't looooose it.", "looooose", "lose"],
      ["We wwheere happy.", "wwheere", "were"],
      ["Wwheere are you?", "Wwheere", "where"],
      // When the sentence can't decide, the more common word: "dinner", not "diner".
      ["She saw the dinnnner today.", "dinnnner", "dinner"],
      ["We had diiinner at home.", "diiinner", "dinner"],
    ];
    const wrong = cases.flatMap(([sentence, typo, expected]) => {
      const best = bestFixIn(sentence, typo);
      return best === expected ? [] : [`${sentence} → ${best}`];
    });
    expect(wrong).toEqual([]);
  });
});
