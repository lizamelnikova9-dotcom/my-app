import { describe, expect, it } from "vitest";
import { FIXED_PHRASES, PHRASAL_VERBS } from "./expressionList";
import { findExpressions } from "./expressions";
import { cluesFor, meaningFromClues } from "./meaningClues";
import { splitIntoTokens } from "./text";
import { writtenExample } from "./writtenExamples";

const allExpressions = [...PHRASAL_VERBS, ...FIXED_PHRASES];

// The Russian meaning the clues point to for the first expression with several meanings.
function meaningInSentence(sentence: string): string | null {
  const tokens = splitIntoTokens(sentence);
  const match = findExpressions(tokens).find((found) => found.expression.meanings.length > 1)!;
  const position = meaningFromClues(match, tokens);
  return position === null ? null : match.expression.meanings[position].russian;
}

// Sentences and the meaning a reader would choose: the first word of the Russian is enough.
const SENTENCES: [string, string][] = [
  // Words near the expression.
  ["She ran out of the room crying.", "выбежать"],
  ["He ran out of milk.", "закончиться"],
  ["We are running out of time.", "закончиться"],
  ["He took off his shoes.", "снять"],
  ["The plane took off.", "взлететь"],
  ["Suddenly the lights went out.", "погаснуть"],
  ["Things will work out.", "получиться,"],
  ["I finally worked out the answer.", "понять,"],
  ["She works out at the gym.", "тренироваться"],
  ["Put on your coat.", "надеть"],
  ["He put on some music.", "включить"],
  ["I ran into an old friend.", "случайно"],
  ["The car ran into a tree.", "врезаться"],
  ["Guess who I ran into at the bank?", "случайно"],
  ["What is going on with you?", "происходить"],
  ["He brought up three children.", "воспитать"],
  ["She brought up the subject again.", "упомянуть,"],
  ["Please turn down the music.", "убавить"],
  ["She turned down the job.", "отказать,"],
  ["I looked up the word.", "найти"],
  ["He looked up at the sky.", "поднять"],
  ["What kind of music do you like?", "вид,"],
  ["That kind of thing happens.", "вид,"],
  ["He picked up the letter.", "поднять"],
  ["She looked up the train times.", "найти"],
  ["She made up her mind.", "принять"],
  // An -ing word right after.
  ["He gave up smoking.", "бросить,"],
  ["Go on reading.", "продолжать(ся)"],
  ["He took off running.", "уйти,"],
  // Nothing after the expression.
  ["He gave up.", "сдаться"],
  ["Never give up!", "сдаться"],
  ["He gave up and went home.", "сдаться"],
  // Handing something over (from the fresh-eyes review of book sentences).
  ["Tom gave up the brush with reluctance in his face.", "отдать"],
  ["She gave up her seat to an old man.", "уступить"],
  ["They made up.", "помириться"],
  ["He turned up.", "появиться,"],
  ["He looked up.", "поднять"],
  ["The party went on until midnight.", "продолжать(ся)"],
  // A command at the start, or not.
  ["Look out!", "осторожно!"],
  ["She looked out.", "выглянуть"],
  ["Hold on, I'll be right back.", "подождать"],
  ["He held on.", "держаться"],
  // The subject.
  ["It worked out.", "получиться,"],
  ["I hope it will work out.", "получиться,"],
  ["I work out.", "тренироваться"],
  ["She broke down.", "не"],
  ["It broke down.", "сломаться"],
  ["We went out.", "выйти"],
  ["She took off.", "уйти,"],
  // Grammar of "used to".
  ["My grandmother used to tell me stories.", "раньше"],
  ["I'm used to the noise.", "привыкший"],
  ["I'm not used to living alone.", "привыкший"],
  ["This knife was used to cut bread.", "использовался"],
  // Split expressions: the words in the middle are clues, and acting on something rules out
  // meanings like "появиться" that can't.
  ["Turn it up!", "прибавить"],
  ["Turn the music up.", "прибавить"],
  ["He gave it up last year.", "бросить,"],
  ["He made the whole story up.", "выдумать,"],
  ["I can't work it out.", "понять,"],
  ["Take your shoes off.", "снять"],
  ["Look it up in the dictionary.", "найти"],
  ["He picked me up at the station.", "забрать,"],
  ["Pick your toys up.", "поднять"],
  ["He picked me up.", "забрать,"],
  ["Can you pick us up later?", "забрать,"],
  ["She picked it up.", "поднять"],
  ["She picked up something.", "поднять"],
  ["She picked up the pen from the floor.", "поднять"],
  ["He picked up everything.", "поднять"],
  ["Can you pick up someone from school?", "забрать,"],
  ["She turned him down.", "отказать,"],
  ["Put your coat on.", "надеть"],
  ["Put the music on.", "включить"],
  ["Turn the music down.", "убавить"],
  ["She turned the offer down.", "отказать,"],
  ["She brought the subject up again.", "упомянуть,"],
  ["She brought her children up alone.", "воспитать"],
  // No word in front: "kind of" means "вроде".
  ["I'm kind of tired.", "вроде,"],
];

describe("meaningFromClues", () => {
  it("picks the meaning a reader would", () => {
    const wrong = SENTENCES.flatMap(([sentence, expected]) => {
      const found = meaningInSentence(sentence);
      return found?.split(" ")[0] === expected ? [] : [`${sentence} → ${found}`];
    });
    expect(wrong).toEqual([]);
  });

  it("doesn't count -ing words that aren't verbs", () => {
    expect(meaningInSentence("He gave up something.")).toBeNull();
  });

  it("doesn't guess without clues, or when clues disagree", () => {
    expect(meaningInSentence("It took off.")).toBeNull();
    expect(meaningInSentence("On the plane he took off his coat.")).toBeNull();
  });

  it("knows longer expressions that change the meaning", () => {
    const firstExpression = (sentence: string) =>
      findExpressions(splitIntoTokens(sentence))[0].expression.phrase;
    expect(firstExpression("Don't give up on me.")).toBe("give up on");
    expect(firstExpression("It's kind of you to help.")).toBe("kind of you");
    expect(firstExpression("He put on a brave face.")).toBe("put on a brave face");
  });

  it("has one clue list per meaning, only for expressions with several meanings", () => {
    const problems = allExpressions.flatMap((expression) =>
      cluesFor(expression.phrase).some((lists) => lists.length !== expression.meanings.length)
        ? [expression.phrase]
        : [],
    );
    expect(problems).toEqual([]);
  });

  it("never points to the wrong meaning in our written examples", () => {
    const problems = allExpressions.flatMap((expression) =>
      expression.meanings.flatMap((_meaning, position) => {
        const example = writtenExample(expression, position)!;
        const tokens = splitIntoTokens(example.english);
        const match = findExpressions(tokens).find((found) => found.expression === expression)!;
        const pointedTo = meaningFromClues(match, tokens);
        return pointedTo === null || pointedTo === position ? [] : [example.english];
      }),
    );
    expect(problems).toEqual([]);
  });
});
