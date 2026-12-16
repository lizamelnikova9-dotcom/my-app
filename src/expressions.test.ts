import { describe, expect, it } from "vitest";
import { PHRASAL_VERBS } from "./expressionList";
import { chooseMeaning, findExpressions, mainMeaning, SEPARABLE, verbForms } from "./expressions";
import { splitIntoTokens } from "./text";

// The expressions found in a sentence, as the text the reader sees and the list entry it matched.
function expressionsIn(sentence: string): string[] {
  const tokens = splitIntoTokens(sentence);
  return findExpressions(tokens).map((match) => {
    const text = tokens
      .slice(match.firstToken, match.lastToken + 1)
      .map((token) => token.text)
      .join("");
    return `${text} = ${match.expression.phrase}`;
  });
}

describe("verbForms", () => {
  it("follows the usual rules", () => {
    expect(verbForms("look")).toEqual(["look", "looks", "looked", "looking"]);
    expect(verbForms("hurry")).toEqual(["hurry", "hurries", "hurried", "hurrying"]);
    expect(verbForms("figure")).toEqual(["figure", "figures", "figured", "figuring"]);
  });

  it("knows irregular verbs", () => {
    expect(verbForms("run")).toEqual(["run", "runs", "ran", "run", "running"]);
  });
});

describe("findExpressions", () => {
  it("finds an expression in any verb form", () => {
    expect(expressionsIn("He ran out of milk.")).toEqual(["ran out of = run out of"]);
    expect(expressionsIn("We are running out of time.")).toEqual(["running out of = run out of"]);
    expect(expressionsIn("She gave up.")).toEqual(["gave up = give up"]);
  });

  it("knows that picking up the phone is answering a call", () => {
    expect(expressionsIn("Nobody picked up the phone.")).toEqual([
      "picked up the phone = pick up the phone",
    ]);
  });

  it("prefers the longest expression", () => {
    // "out of" is also on the list, but "ran out of" is the better match.
    expect(expressionsIn("They ran out of the house.")).toEqual(["ran out of = run out of"]);
  });

  it("ignores capital letters", () => {
    expect(expressionsIn("By the way, it rained.")).toEqual(["By the way = by the way"]);
  });

  it("does not join words separated by punctuation", () => {
    expect(expressionsIn("He gave, up to a point.")).toEqual([]);
  });

  it("finds nothing in a sentence without expressions", () => {
    expect(expressionsIn("The cat sleeps.")).toEqual([]);
  });
});

// One sentence for every expression that can be split, and what the reader should see as one unit.
const SPLIT_SENTENCES: [string, string][] = [
  ["They blew it up.", "blew it up = blow up"],
  ["Bring it back tomorrow.", "Bring it back = bring back"],
  ["She brought the subject up again.", "brought the subject up = bring up"],
  ["I will call you back.", "call you back = call back"],
  ["They called the wedding off.", "called the wedding off = call off"],
  ["Try to calm him down.", "calm him down = calm down"],
  ["The nurse checked me in.", "checked me in = check in"],
  ["Clean your room up.", "Clean your room up = clean up"],
  ["He cut the branch off.", "cut the branch off = cut off"],
  ["I can't figure it out.", "figure it out = figure out"],
  ["Fill this form in.", "Fill this form in = fill in"],
  ["Fill it out, please.", "Fill it out = fill out"],
  ["We found that out later.", "found that out = find out"],
  ["I got my money back.", "got my money back = get back"],
  ["She gave her toys away.", "gave her toys away = give away"],
  ["Give it back!", "Give it back = give back"],
  ["He gave it up last year.", "gave it up = give up"],
  ["Hand your homework in.", "Hand your homework in = hand in"],
  ["Hang your coat up.", "Hang your coat up = hang up"],
  ["Don't leave me out.", "leave me out = leave out"],
  ["Don't let me down.", "let me down = let down"],
  ["Look it up in the dictionary.", "Look it up = look up"],
  ["He made the whole story up.", "made the whole story up = make up"],
  ["He picked me up at the station.", "picked me up = pick up"],
  ["She pointed it out.", "pointed it out = point out"],
  ["Put your toys away.", "Put your toys away = put away"],
  ["Don't put it off.", "put it off = put off"],
  ["Put your coat on.", "Put your coat on = put on"],
  ["Put the fire out.", "Put the fire out = put out"],
  ["They set it up quickly.", "set it up = set up"],
  ["Take your shoes off.", "Take your shoes off = take off"],
  ["Think it over.", "Think it over = think over"],
  ["Throw it away.", "Throw it away = throw away"],
  ["Try it on.", "Try it on = try on"],
  ["Turn the car around.", "Turn the car around = turn around"],
  ["Turn the music down.", "Turn the music down = turn down"],
  ["Turn it off.", "Turn it off = turn off"],
  ["Turn the light on.", "Turn the light on = turn on"],
  ["Turn it up!", "Turn it up = turn up"],
  ["Wake me up at seven.", "Wake me up = wake up"],
  ["I can't work it out.", "work it out = work out"],
  ["Ring me up tomorrow.", "Ring me up = ring up"],
  ["Call her up now.", "Call her up = call up"],
  ["Spiders freak me out.", "freak me out = freak out"],
  ["He asked her out.", "asked her out = ask out"],
  ["Don't mess it up.", "mess it up = mess up"],
  ["I screwed it up.", "screwed it up = screw up"],
  ["Hook the speakers up.", "Hook the speakers up = hook up"],
  ["He blew me off.", "blew me off = blow off"],
  ["Exams stress me out.", "stress me out = stress out"],
  ["We pulled it off.", "pulled it off = pull off"],
  ["She called him out.", "called him out = call out"],
  ["Text me back.", "Text me back = text back"],
  ["Hit me up later.", "Hit me up = hit up"],
  ["Let me go!", "Let me go = let go"],
  ["Cool it down.", "Cool it down = cool down"],
  ["I can't make it out.", "make it out = make out"],
  ["Put the gun down!", "Put the gun down = put down"],
  ["Take the trash out.", "Take the trash out = take out"],
  ["Write it down.", "Write it down = write down"],
  ["Turn the light out.", "Turn the light out = turn out"],
  ["He showed his car off.", "showed his car off = show off"],
  ["We will sort it out.", "sort it out = sort out"],
  ["Check this out!", "Check this out = check out"],
  ["Try it out.", "Try it out = try out"],
  ["Hand the books out.", "Hand the books out = hand out"],
  ["Let's cheer her up.", "cheer her up = cheer up"],
  ["Don't mix them up.", "mix them up = mix up"],
  ["Drop me off here.", "Drop me off = drop off"],
  ["Take it away.", "Take it away = take away"],
  ["She took the shop over.", "took the shop over = take over"],
  ["Carry the boxes out.", "Carry the boxes out = carry out"],
  ["You will wear your shoes out.", "wear your shoes out = wear out"],
  ["Warm the soup up.", "Warm the soup up = warm up"],
  ["Fill it up.", "Fill it up = fill up"],
  ["They dressed him up.", "dressed him up = dress up"],
  ["Give these out.", "Give these out = give out"],
  ["Set the plates out.", "Set the plates out = set out"],
];

describe("split expressions", () => {
  it("finds every expression that can be split, with what's in the middle", () => {
    const wrong = SPLIT_SENTENCES.flatMap(([sentence, expected]) => {
      const found = expressionsIn(sentence);
      return found.includes(expected) ? [] : [`${sentence} → ${found.join("; ") || "nothing"}`];
    });
    expect(wrong).toEqual([]);
  });

  it("has a test sentence for every expression that can be split", () => {
    const tested = SPLIT_SENTENCES.map(([, expected]) => expected.split(" = ")[1]);
    expect([...SEPARABLE].filter((phrase) => !tested.includes(phrase))).toEqual([]);
  });

  it("only lists real expressions as splittable", () => {
    const phrases = PHRASAL_VERBS.map((expression) => expression.phrase);
    expect([...SEPARABLE].filter((phrase) => !phrases.includes(phrase))).toEqual([]);
  });

  it("knows the British and the American way of saying it (Liza, 11/26)", () => {
    const cases: [string, string][] = [
      ["We relax at the weekend.", "at the weekend = at the weekend"],
      ["We relax on the weekend.", "on the weekend = on the weekend"],
      ["We go on holiday in May.", "go on holiday = go on holiday"],
      ["We went on vacation to Spain.", "went on vacation = go on vacation"],
      ["He's taking a shower.", "taking a shower = take a shower"],
      ["I'll ring her up.", "ring her up = ring up"],
      ["It's my turn to do the washing up.", "do the washing up = do the washing up"],
      ["Get a move on!", "Get a move on = get a move on"],
      ["Can you do me a favour?", "do me a favour = do me a favour"],
      ["She did us a favor.", "a favor = a favor"],
    ];
    const wrong = cases.flatMap(([sentence, expected]) => {
      const found = expressionsIn(sentence);
      return found.includes(expected) ? [] : [`${sentence} → ${found.join("; ") || "nothing"}`];
    });
    expect(wrong).toEqual([]);
    // "in favour of" is "за", not a favour.
    expect(expressionsIn("I'm in favour of it.")).toEqual([]);
  });

  it("finds what the books really mean, not a split that only looks right (11/23)", () => {
    const cases: [string, string][] = [
      // The middle makes its own expression with the particle.
      ["The teacher made this boy come out.", "come out = come out"],
      ["A bark made her look up.", "look up = look up"],
      // "out of" after a verb that doesn't move anything out.
      ["The Mouse gave a sudden leap out of the water.", "out of = out of"],
      // "let … go" that goes somewhere, or "let us go" (= пойдём).
      ["Let her go out.", "go out = go out"],
      ["Let us go!", "nothing"],
      // "about to" only after a form of "be".
      ["He was about to speak.", "was about to = was about to"],
      ["He kept drifting about to find Becky.", "nothing"],
    ];
    const wrong = cases.flatMap(([sentence, expected]) => {
      const found = expressionsIn(sentence);
      const ok = expected === "nothing" ? found.length === 0 : found.includes(expected);
      return ok ? [] : [`${sentence} → ${found.join("; ") || "nothing"}`];
    });
    expect(wrong).toEqual([]);
  });

  it("doesn't mistake a preposition for the end of an expression", () => {
    expect(expressionsIn("Put the book on the table.")).toEqual([]);
    expect(expressionsIn("She took the cat off the bed.")).toEqual([]);
  });

  it("doesn't split expressions that can't be split", () => {
    expect(expressionsIn("Look me after.")).toEqual([]);
  });

  it("still prefers the expression with its words together", () => {
    expect(expressionsIn("He picked up the kids.")).toEqual(["picked up = pick up"]);
  });
});

describe("mainMeaning", () => {
  it("shows one meaning without its synonyms", () => {
    expect(mainMeaning("забрать, заехать за (кем-то)")).toBe("забрать");
    expect(mainMeaning("закончиться (о запасах)")).toBe("закончиться (о запасах)");
    // A comma inside parentheses doesn't split the meaning.
    expect(mainMeaning("найти (в словаре, в интернете)")).toBe("найти (в словаре, в интернете)");
  });
});

describe("chooseMeaning", () => {
  const runOutOf = [
    { russian: "закончиться", stems: ["закончи"] },
    { russian: "выбежать из", stems: ["выбежа", "вырва"] },
  ];

  it("picks the meaning whose Russian appears in the sentence translation", () => {
    expect(chooseMeaning(runOutOf, "У него закончилось молоко.")).toBe(0);
    expect(chooseMeaning(runOutOf, "Он вырвался из дома.")).toBe(1);
  });

  it("does not guess when no meaning appears", () => {
    expect(chooseMeaning(runOutOf, "Он ушёл.")).toBeNull();
  });

  it("only counts a stem at the start of a word", () => {
    const takeOff = [
      { russian: "снять", stems: ["сня"] },
      { russian: "взлететь", stems: ["взлет"] },
    ];
    expect(chooseMeaning(takeOff, "Они отсняли фильм.")).toBeNull();
  });

  it("always picks the only meaning", () => {
    expect(chooseMeaning([{ russian: "искать", stems: [] }], "anything")).toBe(0);
  });
});
