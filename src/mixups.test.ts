import { describe, expect, it } from "vitest";
import { mixupAt } from "./mixups";
import { splitIntoTokens } from "./text";

// The right word for `word` in the sentence, or undefined when it's fine there.
function mixupIn(sentence: string, word: string): string | undefined {
  const tokens = splitIntoTokens(sentence);
  return mixupAt(
    tokens,
    tokens.findIndex((token) => token.text === word),
  );
}

describe("mixupAt", () => {
  it("catches real words in the wrong place", () => {
    const cases: [string, string, string][] = [
      ["I want to go form here.", "form", "from"],
      ["Their is a dog.", "Their", "there"],
      ["Their going home.", "Their", "they're"],
      ["I saw there dog.", "there", "their"],
      ["I can here you.", "here", "hear"],
      ["Come hear.", "hear", "here"],
      ["She is bigger then me.", "then", "than"],
      ["And than he left.", "than", "then"],
      ["Your welcome.", "Your", "you're"],
      ["I like you're car.", "you're", "your"],
      ["Its raining.", "Its", "it's"],
      ["The dog wagged it's tail.", "it's", "its"],
      ["I want too go.", "too", "to"],
      ["It's to hot.", "to", "too"],
      ["Turn of the light.", "of", "off"],
      ["I could of won.", "of", "have"],
      ["Were are you?", "Were", "where"],
      ["We where happy.", "where", "were"],
    ];
    const wrong = cases.flatMap(([sentence, word, expected]) => {
      const found = mixupIn(sentence, word);
      return found === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves the same words alone where they're right", () => {
    const cases: [string, string][] = [
      ["Fill out the form.", "form"],
      ["A form of art.", "form"],
      ["Their dog is big.", "Their"],
      ["Look over there.", "there"],
      ["I went there yesterday.", "there"],
      ["Is there milk?", "there"],
      ["Come here.", "here"],
      ["I can hear you.", "hear"],
      ["He was taller then.", "then"],
      ["Better than ever.", "than"],
      ["Your new car is red.", "Your"],
      ["You're home!", "You're"],
      ["Its tail was long.", "Its"],
      ["I think it's water.", "it's"],
      ["I'd love to.", "to"],
      ["It's too close.", "too"],
      ["A drop of water.", "of"],
      ["A set of keys.", "of"],
      ["Were you there?", "Were"],
      ["I'll show you where he is.", "where"],
      ["It went from bad to worse.", "to"],
    ];
    const flagged = cases.flatMap(([sentence, word]) => {
      const found = mixupIn(sentence, word);
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("catches typos that make another real word, like “he” for “the” (11/01)", () => {
    const cases: [string, string, string][] = [
      ["He police came.", "He", "the"],
      ["I went to he store.", "he", "the"],
      ["They bus arrived late.", "They", "the"],
      ["Yesterday the went home.", "the", "he"],
      ["It is one if the best.", "if", "of"],
      ["I don't know of he comes.", "of", "if"],
      ["All off them came.", "off", "of"],
      ["Me an my sister.", "an", "and"],
      ["It took and hour.", "and", "an"],
      ["They don't no the answer.", "no", "know"],
      ["There is know way.", "know", "no"],
      ["I now him.", "now", "know"],
      ["It's quiet good.", "quiet", "quite"],
      ["Please be quite.", "quite", "quiet"],
      ["Don't loose it.", "loose", "lose"],
      ["Come wit me.", "wit", "with"],
    ];
    const wrong = cases.flatMap(([sentence, word, expected]) => {
      const found = mixupIn(sentence, word);
      return found === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves the same words alone where they're right", () => {
    const cases: [string, string][] = [
      ["Did he book a table?", "he"],
      ["Then police came.", "police"],
      ["The will of the people.", "The"],
      ["The saw was sharp.", "The"],
      ["Even if the rain stops.", "if"],
      ["I think of you.", "of"],
      ["Take off the coat.", "off"],
      ["I ate an apple.", "an"],
      ["She cooked and ate dinner.", "and"],
      ["Red and orange are colours.", "and"],
      ["No one came.", "No"],
      ["I know one thing.", "know"],
      ["Now one of them is gone.", "Now"],
      ["It's a quiet room.", "quiet"],
      ["Not quite.", "quite"],
      ["Loose clothes are comfortable.", "Loose"],
    ];
    const flagged = cases.flatMap(([sentence, word]) => {
      const found = mixupIn(sentence, word);
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("catches a letter missing or swapped that makes another real word (11/02)", () => {
    const cases: [string, string, string][] = [
      ["He sad hello to me.", "sad", "said"],
      ["She sad that she was tired.", "sad", "said"],
      ["Then they sad goodbye.", "sad", "said"],
      ["I sad no.", "sad", "said"],
      ["He was vary happy.", "vary", "very"],
      ["It is vary cold today.", "vary", "very"],
      ["Thank you vary much.", "vary", "very"],
      ["Vary good!", "Vary", "very"],
      ["She ate a peace of cake.", "peace", "piece"],
      ["Give me one peace of bread.", "peace", "piece"],
      ["I found another peace of the puzzle.", "peace", "piece"],
    ];
    const wrong = cases.flatMap(([sentence, word, expected]) => {
      const found = mixupIn(sentence, word);
      return found === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves those words alone where they're right (11/02)", () => {
    const cases: [string, string][] = [
      ["He looked sad.", "sad"],
      ["I am sad to go.", "sad"],
      ["She was sad that he left.", "sad"],
      ["A sad story.", "sad"],
      ["Prices vary a lot.", "vary"],
      ["The colours vary from red to blue.", "vary"],
      ["Results can vary.", "vary"],
      ["We want peace.", "peace"],
      ["The peace of the village.", "peace"],
      ["She has peace of mind.", "peace"],
      ["The cat sat on the met.", "the"],
      ["I sat in the met.", "the"],
    ];
    const flagged = cases.flatMap(([sentence, word]) => {
      const found = mixupIn(sentence, word);
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("catches “from” and “farm” where they don't fit, and picks the word that does (11/08)", () => {
    const cases: [string, string, string][] = [
      // "from" can't follow "a" or "the": a thing belongs there, and the other words say which.
      ["She works on a from.", "from", "farm"],
      ["She works at a from.", "from", "farm"],
      ["They live on a big from.", "from", "farm"],
      ["The from was big.", "from", "farm"],
      ["My uncle has a from with cows.", "from", "farm"],
      ["Please fill out the from.", "from", "form"],
      ["I filled in a from at the bank.", "from", "form"],
      ["Sign your from, please.", "from", "form"],
      ["The from asks for my name.", "from", "form"],
      // "farm" where a word like "from" belongs.
      ["I got a letter farm my mom.", "farm", "from"],
      ["He came farm the city.", "farm", "from"],
      ["Go away farm me.", "farm", "from"],
      ["She walked home farm there.", "farm", "from"],
      // "farm" and "form" mixed up: the other words say which thing it is.
      ["Please fill out the farm.", "farm", "form"],
      ["Sign the farm, please.", "farm", "form"],
      ["Write your name on the farm.", "farm", "form"],
      ["My uncle has a form with cows.", "form", "farm"],
      ["They keep pigs on the form.", "form", "farm"],
      ["The horses ran around the form.", "form", "farm"],
      ["Grandpa sold his form and the cows.", "form", "farm"],
      ["She signed her farm.", "farm", "form"],
    ];
    const wrong = cases.flatMap(([sentence, word, expected]) => {
      const found = mixupIn(sentence, word);
      return found === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves “from”, “farm” and “form” alone where they fit (11/08)", () => {
    const cases: [string, string][] = [
      ["I came from home.", "from"],
      ["Where are you from?", "from"],
      ["Is that from your mom?", "from"],
      ["I got her from school.", "from"],
      ["The man from the farm left.", "from"],
      ["She works on a farm.", "farm"],
      ["A farm from the old days.", "farm"],
      ["They farm the land.", "farm"],
      ["We want to farm this field.", "farm"],
      ["Fill out the form.", "form"],
      ["They form a line.", "form"],
      ["The farm has cows.", "farm"],
      ["Fill the farm with animals.", "farm"],
      ["What form of animal is this?", "form"],
      ["Sign the form for the farm trip.", "form"],
      ["The kids will form a team.", "form"],
    ];
    const flagged = cases.flatMap(([sentence, word]) => {
      const found = mixupIn(sentence, word);
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("catches “her” where “here” belongs, and leaves the usual “her” alone (Liza, 11/09)", () => {
    const wrong = [
      "I want to go from her.",
      "I want to go form her.",
      "We went from her.",
      "Come her.",
      "Come her now.",
      "She came her yesterday.",
      "I want to go her.",
      "Please come her quickly.",
    ].flatMap((sentence) => {
      const found = mixupIn(sentence, "her");
      return found === "here" ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
    const flagged = [
      "Get away from her.",
      "The letter came from her.",
      "He took the book from her.",
      "I heard from her.",
      "Come with her.",
      "I saw her.",
      "Let her go.",
      "Make her come.",
      "He ran from her.",
      "Go with her now.",
      "Her dog came home.",
      "I gave her a book.",
    ].flatMap((sentence) => {
      const found = mixupIn(sentence, sentence.startsWith("Her") ? "Her" : "her");
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("catches “quite” where “quiet” belongs, after any form of “be” and more (11/02)", () => {
    const wrongCases = [
      "She is quite.",
      "She was quite.",
      "They are quite.",
      "They were quite.",
      "I am quite.",
      "It's quite.",
      "The room was quite!",
      "He seems quite.",
      "Everyone became quite.",
      "The house got quite.",
      "Be quite!",
      "Keep quite.",
      "Please stay quite.",
      "She is very quite.",
      "It was so quite.",
      "He is quite and shy.",
      "She is shy and quite.",
      "It was a quite room.",
      "She is a quite girl.",
      "We had a quite night.",
      "He is quite, but kind.",
    ];
    const wrong = wrongCases.flatMap((sentence) => {
      const found = mixupIn(sentence, "quite");
      return found === "quiet" ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves “quite” alone where it's right (11/02)", () => {
    const rightCases = [
      "She is quite happy.",
      "It was quite good.",
      "Not quite.",
      "That's quite right.",
      "It's quite a lot.",
      "She is quite a girl.",
      "I quite like it.",
      "It was quite late.",
      "He is quite tall and strong.",
      "I'm not quite sure.",
      "It's quite true.",
      "Quite!",
    ];
    const flagged = rightCases.flatMap((sentence) => {
      const found = mixupIn(sentence, sentence.startsWith("Quite") ? "Quite" : "quite");
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("catches “to” at the end, “went of”, “he loose” and “know money” (found in a check, 11/17)", () => {
    // The last "to" in the sentence, since "want to go to" has two.
    const lastIn = (sentence: string, word: string) => {
      const tokens = splitIntoTokens(sentence);
      return mixupAt(tokens, tokens.map((token) => token.text).lastIndexOf(word));
    };
    expect(lastIn("I want to go to.", "to")).toBe("too");
    expect(lastIn("I like your house to.", "to")).toBe("too");
    expect(mixupIn("He went of the bus.", "of")).toBe("off");
    expect(mixupIn("She jumped of the roof.", "of")).toBe("off");
    expect(mixupIn("Then he loose the key.", "loose")).toBe("lose");
    expect(mixupIn("I will lend you know money.", "know")).toBe("no");
    expect(mixupIn("I have know friends.", "know")).toBe("no");

    // Where the same words are right.
    const right: [string, string][] = [
      ["The man I spoke to left.", "to"],
      ["Where did you go to?", "to"],
      ["He has nobody to talk to.", "to"],
      ["I'd love to.", "to"],
      ["I don't know who to talk to.", "to"],
      ["Something to look forward to.", "to"],
      ["He went of his own accord.", "of"],
      ["The top of the bus was red.", "of"],
      ["She has a loose tooth.", "loose"],
      ["He let the dog loose.", "loose"],
      ["I know money is tight.", "know"],
      ["Do you know Tom?", "know"],
      ["I know people.", "know"],
    ];
    expect(right.filter(([sentence, word]) => lastIn(sentence, word) !== undefined)).toEqual([]);
  });

  it("gets off a bus, not goes off it, in the form that was typed (Liza, 11/17)", () => {
    expect(mixupIn("He go off the bus.", "go")).toBe("gets");
    expect(mixupIn("They go off the train.", "go")).toBe("get");
    expect(mixupIn("He went off the bus.", "went")).toBe("got");
    expect(mixupIn("She is going off the train.", "going")).toBe("getting");
    const right: [string, string][] = [
      ["The alarm went off.", "went"],
      ["The milk went off.", "went"],
      ["He went off to school.", "went"],
      ["The car went off the road.", "went"],
      ["The bomb went off the next day.", "went"],
    ];
    expect(right.filter(([sentence, word]) => mixupIn(sentence, word) !== undefined)).toEqual([]);
  });

  it("leaves correct book English alone, found in the full check (11/26)", () => {
    const right: [string, string][] = [
      ["However, your coming just at this time is the greatest of comforts.", "your"],
      ["Your saying so don't make it so.", "Your"],
      ["He did not repeat his persuasion of their not marrying.", "their"],
      ["I don't at all like your going such a way off.", "your"],
      ["Its dark brown curls were long and free.", "Its"],
      ["Its gentle touch, though light, was felt.", "Its"],
      ["Your cousin will give you a very pretty notion.", "Your"],
      ["She was not equal, however, to much conversation.", "to"],
      ["It is offensive to yours.", "to"],
      ["So much love and eloquence.", "and"],
      ["The gentlemen did nothing but eat and admire.", "and"],
      ["My opinion of you was decided.", "of"],
      ["With all his might of wonder.", "of"],
      ["And form her own judgment of her situation.", "form"],
      ["Hers she thought was still worse.", "she"],
      ["They divided the set to the other side.", "the"],
      ["The chosen partner of her fate.", "The"],
      ["Their meeting, their conversation, and their parting.", "their"],
    ];
    const lastIn = (sentence: string, word: string) => {
      const tokens = splitIntoTokens(sentence);
      return mixupAt(tokens, tokens.map((token) => token.text).lastIndexOf(word));
    };
    expect(right.filter(([sentence, word]) => lastIn(sentence, word) !== undefined)).toEqual([]);
    // Real slips are still caught.
    expect(mixupIn("Your going home.", "Your")).toBe("you're");
    expect(mixupIn("Your not ready.", "Your")).toBe("you're");
    expect(mixupIn("Its raining.", "Its")).toBe("it's");
    expect(mixupIn("It's to much.", "to")).toBe("too");
    expect(mixupIn("I ate and apple.", "and")).toBe("an");
    expect(mixupIn("Yesterday the went home.", "the")).toBe("he");
  });

  it("leaves British “different to” alone (11/26)", () => {
    expect(mixupIn("It's different to mine.", "to")).toBe(undefined);
  });

  it("never offers a fix it would flag straight back (11/25)", () => {
    // "from" → farm, then "farm" → from, round and round (Pride and Prejudice): the second "from".
    const tokens = splitIntoTokens("One came from her books, and the other from her toilette.");
    const second = tokens.map((token) => token.text).lastIndexOf("from");
    expect(mixupAt(tokens, second)).toBeUndefined();
    // A real mix-up is still caught.
    expect(mixupIn("I want to go farm here.", "farm")).toBe("from");
  });

  it("leaves correct book English alone (found in Alice and Tom Sawyer, 11/16)", () => {
    const cases: [string, string][] = [
      ["The bottle had now had its full effect.", "its"],
      ["He had never heard of its failing before.", "its"],
      ["There might be some sense in your knocking.", "your"],
      ["Thank you, sir, for your interesting story.", "your"],
      ["You never think of anything but your own selfishness.", "your"],
      ["It'll be no use their putting their heads down.", "their"],
      ["She grew troubled and unhappy.", "and"],
      ["He sent messages of hope and encouragement.", "and"],
      ["He was boat and captain and engine-bells combined.", "and"],
      ["He now looked exceedingly improved and uncomfortable.", "and"],
      ["Beaded dewdrops stood upon the leaves and grasses.", "the"],
      ["There was a rustling of dresses, and the standing congregation sat down.", "the"],
      ["They recalled memories of the lost heroes.", "the"],
      ["Two stanzas of it will do.", "of"],
      ["There was a sudden falling of his mercury.", "of"],
      ["Because if you speak the charm's busted.", "if"],
      ["I'm never sure, from one minute to another!", "to"],
      ["I'm afraid I don't know one.", "know"],
      ["She was proud of it: for she thought so.", "she"],
    ];
    expect(cases.filter(([sentence, word]) => mixupIn(sentence, word) !== undefined)).toEqual([]);
  });
});
