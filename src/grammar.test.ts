import { describe, expect, it } from "vitest";
import { grammarAt } from "./grammar";
import { splitIntoTokens } from "./text";

// The fix for `word` in the sentence ("(remove)" when the word should go), or undefined when
// it's fine.
function fixIn(sentence: string, word: string): string | undefined {
  const tokens = splitIntoTokens(sentence);
  const fix = grammarAt(
    tokens,
    tokens.findIndex((token) => token.text === word),
  );
  return fix === undefined ? undefined : fix.right === "" ? "(remove)" : fix.right;
}

describe("grammarAt", () => {
  it("fixes the grammar of the first years of English lessons", () => {
    const cases: [string, string, string][] = [
      // Present Simple and "to be"
      ["He go to school.", "go", "goes"],
      ["She like cats.", "like", "likes"],
      ["He always forget.", "forget", "forgets"],
      ["My mother go to work.", "go", "goes"],
      ["They goes home.", "goes", "go"],
      ["The dogs runs fast.", "runs", "run"],
      ["She don't know.", "don't", "doesn't"],
      ["He doesn't likes milk.", "likes", "like"],
      ["I has a dog.", "has", "have"],
      ["He are happy.", "are", "is"],
      ["I is tired.", "is", "am"],
      ["People is happy.", "is", "are"],
      ["I am agree.", "am", "(remove)"],
      // Past Simple
      ["They was happy.", "was", "were"],
      ["Yesterday I walk home.", "walk", "walked"],
      ["Yesterday I see him.", "see", "saw"],
      ["I didn't went there.", "went", "go"],
      // After can, will, do, to
      ["She can goes.", "goes", "go"],
      ["I will went home.", "went", "go"],
      ["Does she likes it?", "likes", "like"],
      ["I want to went home.", "went", "go"],
      ["You must to go.", "to", "(remove)"],
      ["Let me to go.", "to", "(remove)"],
      // Perfect and Continuous
      ["I have went there.", "went", "gone"],
      ["She has go home.", "go", "gone"],
      ["We had ate lunch.", "ate", "eaten"],
      ["She is play outside.", "play", "playing"],
      ["She is run.", "run", "running"],
      ["We were play games.", "play", "playing"],
      // Made-up forms: grammar, not spelling
      ["She runned out of milk.", "runned", "ran"],
      ["she rans out of milk yesterday.", "rans", "ran"],
      ["She rans fast.", "rans", "runs"],
      ["They goed away.", "goed", "went"],
      ["I buyed a book.", "buyed", "bought"],
      ["The childs played.", "childs", "children"],
      ["He can gives up.", "gives", "give"],
      ["Yesterday she flied home.", "flied", "flew"],
      // "yesterday" is about "run", not the later "went" (Liza, 2026-12-01).
      ["She run out of milk yesterday, so she went to the store.", "run", "ran"],
      ["They eat pizza last night, and then they went to bed.", "eat", "ate"],
      ["He goes home yesterday, so he missed the party.", "goes", "went"],
      ["She seeked help.", "seeked", "sought"],
      ["He sweeped the floor.", "sweeped", "swept"],
      ["She brang a cake.", "brang", "brought"],
      ["She tooked it.", "tooked", "took"],
      ["I seen it.", "seen", "saw"],
      ["She done it.", "done", "did"],
      ["They been there.", "been", "were"],
      // Nouns, articles and amounts
      ["I ate a apple.", "a", "an"],
      ["I have a books.", "a", "(remove)"],
      ["I have two book.", "book", "books"],
      ["I saw many cat.", "cat", "cats"],
      ["These book is old.", "These", "this"],
      ["This books are old.", "This", "these"],
      ["There is two cats.", "is", "are"],
      ["There are a cat.", "are", "is"],
      ["I have much friends.", "much", "many"],
      ["I drink many water.", "many", "much"],
      // Comparatives and negatives
      ["It is more better.", "more", "better"],
      ["She is more tall.", "more", "taller"],
      ["He is the most tall.", "most", "tallest"],
      ["He is tall than me.", "tall", "taller"],
      ["It is beautiful than that.", "beautiful", "more beautiful"],
      ["I don't have nothing.", "nothing", "anything"],
      // From the blind test (11/01): mistakes the app used to miss
      ["The weather are nice today.", "are", "is"],
      ["I don't need no help.", "no", "any"],
      ["She is the more beautiful girl.", "more", "most"],
      ["I am waiting you.", "waiting", "waiting for"],
      ["Many childrens play here.", "childrens", "children"],
      ["I bought a new furniture.", "a", "(remove)"],
      ["There are a lot of water.", "are", "is"],
      ["What you want?", "you", "do you"],
    ];
    const wrong = cases.flatMap(([sentence, word, expected]) => {
      const found = fixIn(sentence, word);
      return found === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves correct sentences alone", () => {
    const cases: [string, string][] = [
      ["He goes to school.", "goes"],
      // The past of another verb, also a word of its own (Liza: "He left" showed "lefts")
      ["He left.", "left"],
      ["It left a mark.", "left"],
      ["She lay on the bed.", "lay"],
      ["She lay on the bed.", "bed"],
      ["He rose early.", "rose"],
      ["The bird sat on a seed.", "seed"],
      ["He lied to me.", "lied"],
      // From the blind test (11/01): correct sentences the app used to flag
      ["The police are looking for him.", "are"],
      ["She let him go.", "let"],
      ["There are a lot of people.", "are"],
      ["The sheep were in the field.", "were"],
      ["The man who called you is here.", "is"],
      ["The more beautiful the dress, the more expensive it is.", "more"],
      ["It was no longer there.", "no"],
      ["He asked if the shop was open.", "open"],
      ["Does he go?", "go"],
      ["Let it go.", "go"],
      ["I saw him go.", "go"],
      ["I saw the dog run.", "run"],
      ["If I were you.", "were"],
      ["She can swim.", "swim"],
      ["He wants to go.", "go"],
      ["I have to go.", "to"],
      ["Yesterday I went home.", "went"],
      ["It took an hour.", "an"],
      ["A university.", "A"],
      ["She is like her mother.", "like"],
      ["I have two books.", "books"],
      ["Many fish swim.", "fish"],
      ["Many times I tried.", "times"],
      ["Much time passed.", "Much"],
      ["I have lunch at noon.", "lunch"],
      ["I have work to do.", "work"],
      ["This is love.", "love"],
      ["This is play.", "play"],
      ["The door is close.", "close"],
      ["The book is read by many.", "read"],
      ["The dog walk was long.", "walk"],
      ["I have cut it.", "cut"],
      ["I have had enough.", "had"],
      ["Have you seen it?", "seen"],
      ["She was born in May.", "born"],
      ["I'm looking forward to going.", "going"],
      ["There are two cats.", "are"],
      ["I know that cats sleep.", "that"],
      ["I can't say no.", "no"],
      ["I saw nothing.", "nothing"],
      ["It is better than that.", "better"],
      ["He is taller than me.", "taller"],
      ["Turn left at the bank.", "left"],
      ["He can go.", "can"],
      ["He was hanged at dawn.", "hanged"],
      ["She shined her shoes.", "shined"],
      ["The lamp was lighted.", "lighted"],
      ["I learned a lot.", "learned"],
      ["She had seen him.", "seen"],
      ["Has she done it?", "done"],
      ["I have done my homework.", "done"],
      ["They were gone by morning.", "gone"],
      ["She cuts bread.", "cuts"],
    ];
    const flagged = cases.flatMap(([sentence, word]) => {
      const found = fixIn(sentence, word);
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("fixes typical B1–B2 mistakes", () => {
    const cases: [string, string, string][] = [
      ["My brother work in a bank.", "work", "works"],
      ["Everybody are here.", "are", "is"],
      ["Where you are going?", "you", "are you"],
      ["Why you can't come?", "you", "can't you"],
      ["I live here since 2010.", "live", "have lived"],
      ["I know him for 2010.", "for", "since"],
      ["I have lived here since five years.", "since", "for"],
      ["If it will rain, we stay home.", "will", "rains"],
      ["I enjoy to swim.", "to", "swimming"],
      ["I want going home.", "going", "to go"],
      ["I am knowing him.", "am", "know"],
      ["She is wanting a dog.", "is", "wants"],
      ["I listen music every day.", "listen", "listen to"],
      ["Wait me here.", "Wait", "wait for"],
      ["It depends of the weather.", "of", "on"],
      ["She is married with a doctor.", "with", "to"],
      ["He is good in math.", "in", "at"],
      ["We arrived to London.", "to", "in"],
      ["We arrived to the station.", "to", "at"],
      ["We discussed about the plan.", "about", "(remove)"],
      ["She said me the truth.", "said", "told"],
      ["I made my homework.", "made", "did"],
      ["He did a mistake.", "did", "made"],
      ["Let's make a photo.", "make", "take"],
      ["I need some informations.", "informations", "information"],
      ["She gave me a advice.", "a", "(remove)"],
      ["I have a little friends.", "little", "few"],
      ["Every days I run.", "days", "day"],
      ["It is the same like mine.", "like", "as"],
      ["He speaks English good.", "good", "well"],
      ["I have 20 years.", "have", "am 20 years old"],
    ];
    const wrong = cases.flatMap(([sentence, word, expected]) => {
      const found = fixIn(sentence, word);
      return found?.toLowerCase() === expected.toLowerCase() ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves correct B1–B2 sentences alone", () => {
    const cases: [string, string][] = [
      ["I don't know if he will come.", "will"],
      ["I have known him for five years.", "for"],
      ["She said that she was tired.", "said"],
      ["The food tastes good.", "good"],
      ["I have two years left.", "have"],
      ["I am loving you more every day.", "am"],
      ["She is having lunch.", "is"],
      ["They make a lot of noise.", "make"],
      ["Make sure you are ready.", "Make"],
      ["What you see is what you get.", "you"],
      ["I can't wait to see you.", "wait"],
      ["If you listen carefully, you can hear the sea.", "listen"],
      ["She made a cake and he did the dishes.", "did"],
    ];
    const flagged = cases.flatMap(([sentence, word]) => {
      const found = fixIn(sentence, word);
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("says the rule", () => {
    const tokens = splitIntoTokens("He go to school.");
    expect(grammarAt(tokens, 2)?.rule).toBe(
      "Present Simple: after he, she or it, the verb ends with s (e.g. he goe**s**)",
    );
  });
  it("names the article that was written: “an advice” goes without “an”", () => {
    const tokens = splitIntoTokens("I need an advice.");
    expect(grammarAt(tokens, 4)?.rule).toContain("goes without “an”");
  });
  it("fixes “is agree” to “agrees” and “there was” before a plural", () => {
    expect(grammarAt(splitIntoTokens("He is agree."), 2)?.right).toBe("agrees");
    expect(grammarAt(splitIntoTokens("She was agree."), 2)?.right).toBe("agreed");
    expect(grammarAt(splitIntoTokens("There was two cats."), 2)?.right).toBe("were");
  });

  it("uses the sentence's own words in the example", () => {
    expect(grammarAt(splitIntoTokens("Call to him."), 2)?.rule).toContain("(e.g. call ~~to~~ him)");
    expect(grammarAt(splitIntoTokens("She seen it."), 2)?.rule).toContain("she has seen");
  });
  it("explains a/an for words whose first letter tricks you", () => {
    expect(grammarAt(splitIntoTokens("I waited a hour."), 4)?.rule).toContain(
      "The h in “hour” is silent",
    );
    expect(grammarAt(splitIntoTokens("She is an university student."), 4)?.rule).toContain(
      "“university” starts with a “y” sound",
    );
  });

  it("keeps the person when fixing “he's agree”, and catches haven't, aren't and badder", () => {
    expect(grammarAt(splitIntoTokens("He's agree."), 0)?.right).toBe("he agrees");
    expect(grammarAt(splitIntoTokens("She haven't seen it."), 2)?.right).toBe("hasn't");
    expect(grammarAt(splitIntoTokens("They isn't here."), 2)?.right).toBe("aren't");
    expect(grammarAt(splitIntoTokens("It is badder."), 4)?.right).toBe("worse");
  });

  // Classmates (11/03): the grammar box missed "He picked she up." Russian marks this with an
  // ending (она/её), so "she" for "her" is a common mistake for Russian speakers.
  it("fixes he/she/they where him/her/them belongs", () => {
    const cases: [string, string, string][] = [
      ["He picked she up.", "she", "her"],
      ["Please look after he.", "he", "him"],
      ["Come with we.", "we", "us"],
      ["This is for they.", "they", "them"],
      ["She gave it to I.", "I", "me"],
      ["Look at he!", "he", "him"],
      ["I went with they to the park.", "they", "them"],
      ["We talked about she yesterday.", "she", "her"],
      ["Turn they off.", "they", "them"],
      ["I love she.", "she", "her"],
      ["She called we yesterday.", "we", "us"],
      ["Between you and I, it's late.", "I", "me"],
      ["He gave they back.", "they", "them"],
    ];
    const wrong = cases.flatMap(([sentence, word, expected]) => {
      const found = fixIn(sentence, word);
      return found === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("leaves he/she/they alone where they start a new part of the sentence", () => {
    const cases: [string, string][] = [
      ["I think she is right.", "she"],
      ["He said she was tired.", "she"],
      ["I know they like it.", "they"],
      ["After he left, we ate.", "he"],
      ["Wait until they arrive.", "they"],
      ["We were happy before she came.", "she"],
      ["Where is he?", "he"],
      ["Can she?", "she"],
      ["Yes, they are.", "they"],
      ["So do I.", "I"],
      ["“Come here,” said he.", "he"],
      ["She is taller than he.", "he"],
      ["He ran, for he was afraid.", "he"],
      ["Since we met, I have been happy.", "we"],
      ["Did you see what she did?", "she"],
      ["Tell me when they come.", "they"],
      ["I wonder if he knows.", "he"],
      ["She looked at me, and he smiled.", "he"],
      ["It was she who called.", "she"],
      ["Look, they are here.", "they"],
    ];
    const flagged = cases.flatMap(([sentence, word]) => {
      const found = fixIn(sentence, word);
      return found === undefined ? [] : [`${sentence} → ${found}`];
    });
    expect(flagged).toEqual([]);
  });

  it("explains the pronoun with the sentence's own words", () => {
    expect(grammarAt(splitIntoTokens("Come with we."), 4)?.rule).toBe(
      "After “with”, use “us”, not “we” (e.g. with **us**)",
    );
    expect(grammarAt(splitIntoTokens("He picked she up."), 4)?.rule).toBe(
      "After an action, use “her”, not “she” (e.g. picked **her** up)",
    );
  });

  it("finds a second person after “and” when the first part did something (Liza, 11/17)", () => {
    expect(fixIn("My mom cooks dinner and my dad wash the dishes.", "wash")).toBe("washes");
    // Both slips at once, before either is fixed.
    expect(fixIn("My mom cook dinner and my dad wash the dishes.", "cook")).toBe("cooks");
    expect(fixIn("My mom cook dinner and my dad wash the dishes.", "wash")).toBe("washes");
    expect(fixIn("She was tired but the kids wants to play.", "wants")).toBe("want");
    expect(fixIn("He went home and the dog follow him.", "follow")).toBe("follows");
    // Still caught next to the things-that-are-actions exceptions.
    expect(fixIn("I want to books a table.", "books")).toBe("book");
    expect(fixIn("Are they goes?", "goes")).toBe("go");
    // After "had", a made-up past gets the 3rd form (11/25).
    expect(fixIn("He had taked it.", "taked")).toBe("taken");
    expect(fixIn("He taked it.", "taked")).toBe("took");
    const right: [string, string][] = [
      ["The cat and the dog run.", "run"],
      ["I saw the cat and the dog run.", "run"],
      ["He made the boy and the girl laugh.", "laugh"],
      ["Tom and Anna go home.", "go"],
      ["We ate apples and the children played.", "played"],
      ["They were considered to be locked and the key thrown away.", "thrown"],
      ["She was, as it were, in another world.", "were"],
      // Things that can also be actions (11/23).
      ["This applies to books as well.", "books"],
      ["Becky gave loose to tears and wailings.", "tears"],
      ["Are they shadows of things?", "shadows"],
      ["No stranger land I now must part.", "I"],
    ];
    expect(right.filter(([sentence, word]) => fixIn(sentence, word) !== undefined)).toEqual([]);
  });

  it("reads a capital in the middle of a sentence as a name (11/26)", () => {
    expect(fixIn("Had Miss Bingley known, she would stay.", "Miss")).toBe(undefined);
    expect(fixIn("What sort of a girl is Miss Darcy?", "Miss")).toBe(undefined);
    expect(fixIn("He go home.", "go")).toBe("goes");
  });

  it("treats British English like American, right and wrong (Liza, 11/26)", () => {
    // Slips in British spelling are caught too.
    expect(fixIn("She organise the party.", "organise")).toBe("organises");
    expect(fixIn("She practise every day.", "practise")).toBe("practises");
    expect(fixIn("I gotten a new car.", "gotten")).toBe("got");
    // British English that's right stays free.
    const right: [string, string][] = [
      ["Our family are big.", "are"],
      ["The family were assembled in the breakfast-room.", "were"],
      ["The team are playing well.", "are"],
      ["She practises the piano every day.", "practises"],
      ["They organised a party.", "organised"],
    ];
    expect(right.filter(([sentence, word]) => fixIn(sentence, word) !== undefined)).toEqual([]);
  });

  it("catches tense slips that have a clear sign in the sentence (Liza, 11/25)", () => {
    const cases: [string, string, string][] = [
      ["Look, it rain now.", "rain", "is raining"],
      ["I am read a book now.", "read", "reading"],
      ["She is cook at the moment.", "cook", "cooking"],
      ["I have seen him yesterday.", "have", "saw"],
      ["I know him for ten years.", "know", "have known"],
      ["Have you ever went to Paris?", "went", "gone"],
      ["I am waiting for two hours.", "am", "have been"],
      ["If I would have money, I would buy it.", "would", "had"],
      ["If I would be rich, I would travel.", "would", "were"],
    ];
    expect(cases.map(([sentence, word]) => fixIn(sentence, word))).toEqual(
      cases.map(([, , fix]) => fix),
    );
    // Right as they are, most from the four books, where the first rules put 125 wrong boxes.
    const right: [string, string][] = [
      ["Now you tell me how he did it.", "tell"],
      ["Ah, Jane, I take your place now.", "take"],
      ["The door was open that he might keep his eye on him.", "open"],
      ["She was close behind it.", "close"],
      ["There is hope yet.", "hope"],
      ["He was left to fret.", "left"],
      ["For the last week they had seen very little of her.", "had"],
      ["We must have met long, long ago.", "have"],
      ["I had its door sheathed two weeks ago, and I've got the keys.", "I've"],
      ["He asked her if she would do him the honour.", "would"],
      ["He was resolved on being ordained, if I would present him.", "would"],
      ["They thought how lucky it was that they had remembered it was Friday.", "was"],
      ["I am staying for two weeks.", "am"],
      ["I read every day.", "read"],
    ];
    expect(right.filter(([sentence, word]) => fixIn(sentence, word) !== undefined)).toEqual([]);
  });

  it("leaves the book sentences alone that the new everyday words first flagged (11/27)", () => {
    const right: [string, string][] = [
      ["God bless us every one!", "bless"],
      ["She thrust it away.", "thrust"],
      ["Scrooge hung his head, and was overcome with penitence and grief.", "overcome"],
      ["Even Bingley's good-humour was overcome, and he proceeded.", "overcome"],
      ["It shrunk, collapsed, and dwindled down into a bedpost.", "shrunk"],
      ["He quitted the room.", "quitted"],
      ["She looked at her with most painful sensations.", "most"],
      ["He was the proudest, most disagreeable man in the world.", "most"],
      ["The happiest, wisest, and most reasonable end!", "most"],
      ["There was not more than a two or three mile current.", "mile"],
      ["She executed six capital works.", "capital"],
      ["They had purloined sweetmeats and apples scores of times.", "scores"],
      ["I reckon my Tom stayed at your house last night.", "reckon"],
      // "left" is the past of "leave" (2026-12-01).
      ["I think he left two days ago.", "think"],
      ["I think he left two days ago.", "left"],
      ["She reminded him of her promise concerning that gentleman.", "concerning"],
      ["In understanding, Darcy was the superior.", "the"],
      ["He threw a few double summersets.", "double"],
      ["He thought of renewing those attentions.", "those"],
      ["That accounts for it.", "that"],
      ["He then made bold to inquire what business brought him there.", "to"],
      ["Tom did what he could to comfort her.", "to"],
      ["The fetters were considered to be locked.", "to"],
      ["My motive for cautioning you is as follows.", "is"],
      ["Their studies, their ways, their conduct were subject to limits.", "were"],
      ["She wished them both joy.", "joy"],
      ["It yielded a grateful harvest of good.", "good"],
      ["Here are two new suits of clothes, socks, everything complete.", "complete"],
    ];
    expect(right.filter(([sentence, word]) => fixIn(sentence, word) !== undefined)).toEqual([]);
    // The rules still catch the slips they were made for.
    const cases: [string, string, string][] = [
      ["She is run.", "run", "running"],
      ["I have two big dog.", "dog", "dogs"],
      ["She is most beautiful girl.", "most", "the most"],
      ["I can to swim.", "to", "(remove)"],
      ["Yesterday I walk home.", "walk", "walked"],
    ];
    expect(cases.map(([sentence, word]) => fixIn(sentence, word))).toEqual(
      cases.map(([, , fix]) => fix),
    );
  });

  it("uses will with tomorrow or next week, but not for timetables or states (Liza, 11/25)", () => {
    const cases: [string, string, string][] = [
      ["I buy a new car tomorrow.", "buy", "will buy"],
      ["She buys a dress tonight.", "buys", "will buy"],
      ["We visit grandma next week.", "visit", "will visit"],
      ["Tomorrow I call you.", "call", "will call"],
      ["I call you later.", "call", "will call"],
      ["We visit them in two days.", "visit", "will visit"],
      ["I clean my room this weekend.", "clean", "will clean"],
      ["I visit Paris in the future.", "visit", "will visit"],
    ];
    expect(cases.map(([sentence, word]) => fixIn(sentence, word))).toEqual(
      cases.map(([, , fix]) => fix),
    );
    const right: [string, string][] = [
      ["The train leaves tomorrow.", "leaves"],
      ["If it rains tomorrow, we stay home.", "rains"],
      ["When he calls tonight, tell him.", "calls"],
      ["I go to Paris tomorrow.", "go"],
      ["I buy a car every year.", "buy"],
      ["Next time you call, I hope we shall be more lucky.", "call"],
      ["Next time you call, I hope we shall be more lucky.", "hope"],
      ["See you tomorrow.", "See"],
      // Habits, "as soon as", and pasts that look the same (11/25).
      ["I read a book in an hour every day.", "read"],
      ["He usually calls later.", "calls"],
      ["I shall pull it to pieces as soon as I get home.", "get"],
      ["So she set to work, and very soon finished off the cake.", "set"],
      ["Her thoughts were at Pemberley this evening, and she lay awake.", "lay"],
    ];
    expect(right.filter(([sentence, word]) => fixIn(sentence, word) !== undefined)).toEqual([]);
  });

  it("adds or removes an article where Russian speakers slip (Liza, 11/25)", () => {
    const cases: [string, string, string][] = [
      ["She is happiest girl.", "happiest", "the happiest"],
      ["He is one of best players.", "best", "the best"],
      ["She is most beautiful girl.", "most", "the most"],
      ["It was first time.", "first", "the first"],
      ["We have same car.", "same", "the same"],
      ["She is teacher.", "teacher", "a teacher"],
      ["He is engineer.", "engineer", "an engineer"],
      ["I have dog.", "dog", "a dog"],
      ["I live in the Moscow.", "the", "(remove)"],
      ["I speak the English.", "the", "(remove)"],
      ["We play the football.", "the", "(remove)"],
      ["I went to home.", "to", "(remove)"],
      ["She is at the home.", "the", "(remove)"],
      ["I go to the bed.", "the", "(remove)"],
      ["I had the breakfast.", "the", "(remove)"],
      ["Life is the beautiful.", "the", "(remove)"],
      // Found in the second check (11/25).
      ["He works as teacher.", "teacher", "a teacher"],
      ["She became doctor.", "doctor", "a doctor"],
      ["I bought new car.", "new", "a new"],
      ["He is honest man.", "honest", "an honest"],
      ["This is very good idea.", "very", "a very"],
      ["It is book.", "book", "a book"],
      ["I am at the work.", "the", "(remove)"],
      ["We watch the TV.", "the", "(remove)"],
      ["I came by the bus.", "the", "(remove)"],
      ["We went on the foot.", "the", "(remove)"],
      ["He goes to the home.", "to", "(remove)"],
      ["This is last chance.", "last", "the last"],
      ["This is a my book.", "a", "(remove)"],
      ["She is a happiest girl.", "a", "the"],
    ];
    expect(cases.map(([sentence, word]) => fixIn(sentence, word))).toEqual(
      cases.map(([, , fix]) => fix),
    );
    // Right as they are, many from the four books.
    const right: [string, string][] = [
      ["She was happiest when she was reading.", "happiest"],
      ["It will be safest for you.", "safest"],
      ["He was most kind.", "most"],
      ["Mrs. Bennet and her two youngest girls came.", "youngest"],
      ["He chose the best and safest way.", "safest"],
      ["It was lost in the gloom of darkest night.", "darkest"],
      ["The same face: the very same.", "same"],
      ["They can see in the dark, same as cats.", "same"],
      ["They went on along the London road.", "the"],
      ["He paid for the Turkey.", "the"],
      ["She plays the piano.", "the"],
      ["The English are polite.", "the"],
      ["He lived at the home of his aunt.", "the"],
      ["He walked to the bed and sat down.", "the"],
      ["I loved the breakfast you made.", "the"],
      ["He is president.", "president"],
      ["I have time.", "time"],
      ["He went in the most dark and mysterious way.", "most"],
      // Found in the second check (11/25).
      ["This is first class.", "first"],
      ["We are brother and sister.", "brother"],
      ["There was cake and tea.", "cake"],
      ["It was only one mile.", "only"],
      ["He was present.", "present"],
      ["He looked at the work upon the table.", "the"],
      ["She stood by the car.", "the"],
      ["We go to school by bus.", "school"],
      ["She is in hospital.", "hospital"],
      ["He became president.", "president"],
    ];
    // Still a slip with "the": "the most big" → the biggest.
    expect(fixIn("It is the most big house.", "most")).toBe("biggest");
    expect(right.filter(([sentence, word]) => fixIn(sentence, word) !== undefined)).toEqual([]);
  });

  it("leaves correct book English alone (found in Alice and Tom Sawyer, 11/16)", () => {
    const cases: [string, string][] = [
      // Numbers and small words aren't verbs, though their Russian ends in -ть or -чь.
      ["She was nine feet high.", "nine"],
      ["There were ten of them.", "ten"],
      ["She tucked it away under her arm.", "away"],
      ["The night was almost spent.", "almost"],
      // Plurals of things, not a past + s ("rose" is also "роза").
      ["The roses growing on it were white.", "roses"],
      ["Sad thoughts filled his mind.", "thoughts"],
      ["He found bits of candle.", "bits"],
      // "I'd" is also "I had".
      ["I'd nearly forgotten.", "forgotten"],
      ["If he'd been better.", "been"],
      ["I wish you'd cared a little more.", "cared"],
      // A pronoun that does the next verb.
      ["See what he said, for they haven't got much evidence yet.", "they"],
      ["I never was so small, for I never was.", "I"],
      ["He had not dug four inches before he struck wood.", "he"],
      ["By and by they separated.", "they"],
      ["It was a game, for they simply meant fun.", "they"],
      // Other sentences that were flagged.
      ["Something wasn't done in less than no time.", "no"],
      ["There were a Duck and a Dodo.", "were"],
      ["However, when they had been running, they stopped.", "they"],
      ["Tell me why you are painting those roses.", "you"],
      ["The roses growing on it were white.", "were"],
      ["Wouldn't it be murder to leave it?", "be"],
      ["Her idea was something like this.", "like"],
      ["There's nothing written on the outside.", "written"],
      ["Tom listened a moment.", "listened"],
      ["He was an honorable man.", "an"],
      ["Tom drew an hour-glass.", "an"],
      ["There was a unanimous call.", "a"],
    ];
    expect(cases.filter(([sentence, word]) => fixIn(sentence, word) !== undefined)).toEqual([]);
  });

  it("knows a silent h and a “you” sound at the start of a word", () => {
    expect(fixIn("He was a honorable man.", "a")).toBe("an");
    expect(fixIn("There was an unanimous call.", "an")).toBe("a");
  });
});
