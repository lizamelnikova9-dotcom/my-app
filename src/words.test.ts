import { describe, expect, it } from "vitest";
import { DICTIONARY_TEXT } from "./dictionary";
import { splitIntoTokens } from "./text";
import type { Translator } from "./translator";
import {
  DICTIONARY,
  fromService,
  lookUpWord,
  meaningOfWord,
  shortForm,
  tidyName,
  translateName,
} from "./words";

const firstMeaning = (word: string) => lookUpWord(word)?.[0].russian;

const failingTranslator: Translator = async () => {
  throw new Error("network down");
};

describe("lookUpWord", () => {
  it("finds a word in other forms", () => {
    expect(firstMeaning("Rooms")).toBe("комната");
    expect(firstMeaning("cities")).toBe("город");
    expect(firstMeaning("boxes")).toBe("коробка");
    expect(firstMeaning("tried")).toBe("пытаться");
    expect(firstMeaning("stopped")).toBe("остановиться, прекратить");
    expect(firstMeaning("making")).toBe("делать");
    expect(firstMeaning("running")).toBe("бежать");
    expect(firstMeaning("dog's")).toBe("собака");
  });

  it("knows irregular forms", () => {
    expect(firstMeaning("ran")).toBe("бежать");
    expect(firstMeaning("was")).toBe("быть (часто не переводится)");
    expect(firstMeaning("children")).toBe("ребёнок");
    expect(firstMeaning("wrote")).toBe("писать");
  });

  it("reads -er and -est only on adjectives", () => {
    expect(firstMeaning("bigger")).toBe("большой");
    expect(firstMeaning("happiest")).toBe("счастливый");
    // "player" is not "more play".
    expect(lookUpWord("player")).toBeUndefined();
  });

  it("returns nothing for a word it doesn't know", () => {
    expect(lookUpWord("zebra")).toBeUndefined();
  });
});

// The meaning shown for a word tapped in a sentence.
async function meaningIn(
  sentence: string,
  word: string,
  translate: Translator = failingTranslator,
): Promise<string> {
  const words = splitIntoTokens(sentence)
    .filter((token) => token.isWord)
    .map((token) => token.text);
  const position = words.indexOf(word);
  const meaning = await meaningOfWord(
    word,
    words.slice(0, position),
    sentence,
    translate,
    words.slice(position + 1),
  );
  return meaning.isNote ? `note: ${meaning.text}` : meaning.text;
}

describe("meaningOfWord", () => {
  it("knows everyday and book words, in every form (11/27)", async () => {
    expect(await meaningIn("She drew a picture.", "drew")).toBe("рисовать");
    expect(await meaningIn("My computer is slow.", "computer")).toBe("компьютер");
    expect(await meaningIn("He settled the matter.", "settled")).toBe("уладить");
    expect(await meaningIn("They sought help.", "sought")).toBe("искать");
    expect(await meaningIn("She was delighted.", "delighted")).toBe("восхищённый");
  });

  it("knows British words and spellings (11/26)", async () => {
    expect(await meaningIn("She wore a jumper.", "jumper")).toBe("свитер");
    expect(await meaningIn("They organised a party.", "organised")).toBe("организовать");
    expect(await meaningIn("She realised it.", "realised")).not.toBe("");
  });

  it("knows a thing that's also an action, like fired or handed (11/23)", async () => {
    const said =
      (russian: string): Translator =>
      async () =>
        russian;
    expect(await meaningIn("He was fired.", "fired", said("Его уволили."))).toBe("уволить");
    // The translator reads "He was fired" as "По нему стреляли", so the words around decide.
    expect(await meaningIn("He was fired.", "fired", said("По нему стреляли."))).toBe("уволить");
    expect(await meaningIn("They fired him.", "fired", said("По нему стреляли."))).toBe("уволить");
    expect(await meaningIn("He fired at the bird.", "fired", said("Его уволили."))).toBe(
      "стрелять",
    );
    expect(await meaningIn("She fired the gun.", "fired")).toBe("стрелять");
    // Russian that changes inside the word, as the real translator writes it.
    expect(await meaningIn("Sign here, please.", "Sign", said("Вот подпишите."))).toBe("подписать");
    expect(await meaningIn("Park the car here.", "Park", said("Припаркуйте машину здесь."))).toBe(
      "припарковать",
    );
    expect(await meaningIn("This dress suits you.", "suits", said("Это платье тебе идёт."))).toBe(
      "подходить",
    );
    expect(await meaningIn("He fired the gun.", "fired", said("Он выстрелил."))).toBe("стрелять");
    expect(
      await meaningIn("She handed me the book.", "handed", said("Она передала мне книгу.")),
    ).toBe("передать");
    expect(await meaningIn("We parted at the gate.", "parted")).toBe("расстаться");
    expect(await meaningIn("I booked a table.", "booked")).toBe("забронировать");
    // As a thing, the thing's meaning stays.
    expect(await meaningIn("He read a book.", "book")).toBe("книга");
    expect(await meaningIn("The fire was warm.", "fire")).toBe("огонь");
  });

  it("picks the meaning that fits the sentence", async () => {
    const roomInHouse: Translator = async () => "Она выбежала из комнаты в слезах.";
    const roomAsSpace: Translator = async () => "В машине нет места.";
    expect(await meaningIn("She ran out of the room crying.", "room", roomInHouse)).toBe("комната");
    expect(await meaningIn("There is no room in the car.", "room", roomAsSpace)).toBe("место");
  });

  it("tells a verb from a noun by the words before it", async () => {
    expect(await meaningIn("I love you.", "love")).toBe("любить");
    expect(await meaningIn("I really love you.", "love")).toBe("любить");
    expect(await meaningIn("I want to love.", "love")).toBe("любить");
    expect(await meaningIn("My love for you.", "love")).toBe("любовь");
    expect(await meaningIn("She smiled at me.", "smiled")).toBe("улыбаться");
    expect(await meaningIn("A big smile.", "smile")).toBe("улыбка");
    expect(await meaningIn("They work hard.", "work")).toBe("работать");
    // After "went to", "work" is a place.
    expect(await meaningIn("He went to work.", "work")).toBe("работа");
  });

  it("picks a preposition's meaning by the verb before it and the thing after it", async () => {
    const cases: [string, string, string][] = [
      ["Harry looked at Ron.", "at", "на"],
      ["She stared angrily at him.", "at", "на"],
      ["He looked up at the sky.", "at", "на"],
      ["We met at school.", "at", "в"],
      ["He sat at the table.", "at", "за"],
      ["She stood at the door.", "at", "у"],
      ["She waited at the bus stop.", "at", "на"],
      ["She smiled at me.", "at", "note: дат. падеж"],
      ["I went to school.", "to", "в"],
      ["We drove to the airport.", "to", "в"],
      ["We went to work.", "to", "на"],
      ["She talked to him.", "to", "с"],
      ["Give it to me.", "to", "note: дат. падеж"],
      ["I want to go.", "to", "note: частица"],
      ["We met on Monday.", "on", "в"],
      ["He watched it on TV.", "on", "по"],
      ["The cup is on the table.", "on", "на"],
      ["She said it in English.", "in", "на"],
      ["I'll be back in a week.", "in", "через"],
      ["It is in the box.", "in", "в"],
      ["We waited for an hour.", "for", "в течение"],
      ["Thank you for the gift.", "for", "за"],
      ["This is for you.", "for", "для"],
      ["He came by car.", "by", "на"],
      ["She sat by the window.", "by", "у"],
      ["Be home by midnight.", "by", "к"],
      ["She went home.", "home", "домой"],
    ];
    const wrong: string[] = [];
    for (const [sentence, word, expected] of cases) {
      const shown = await meaningIn(sentence, word);
      if (shown !== expected) {
        wrong.push(`${sentence} → ${shown}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it("shows the most common meaning when it can't tell, or without internet", async () => {
    expect(await meaningIn("A room.", "room", async () => "Ничего.")).toBe("комната");
    expect(await meaningIn("A room.", "room")).toBe("комната");
  });

  it("needs no translator for a word with one meaning, so small words make sense", async () => {
    expect(await meaningIn("He drank milk.", "milk")).toBe("молоко");
    expect(await meaningIn("The cat.", "The")).toBe("note: артикль");
  });

  it("asks the translator about words that aren't in the dictionary", async () => {
    const asked: string[] = [];
    const translator = async (text: string) => {
      asked.push(text);
      return "Зебра";
    };
    expect(await meaningIn("A zebra.", "zebra", translator)).toBe("зебра");
    expect(asked).toContain("zebra");
  });

  it("says there's no translation when the translator gives the English word back", async () => {
    expect(await meaningIn("She was sulky.", "sulky", async () => "sulky")).toBe(
      "note: нет перевода",
    );
  });

  // "upside" came with four meanings and "hardly" with a capital (Liza, 2026-11-28).
  it("shows the translator's first meaning only, in small letters", () => {
    expect(
      fromService("положительные стороны; благоприятные последствия; позитивные результаты"),
    ).toBe("положительные стороны");
    expect(fromService("Едва ли")).toBe("едва ли");
    expect(fromService("компенсирует, возмещает")).toBe("компенсирует");
    expect(fromService("СМИ")).toBe("СМИ");
    expect(fromService("Компенсирует.")).toBe("компенсирует");
  });
});

describe("tidyName", () => {
  it("removes stray symbols and starts a name with a capital letter", () => {
    expect(tidyName("□ Фродо")).toBe("Фродо");
    expect(tidyName("гермиона")).toBe("Гермиона");
    expect(tidyName("Гэндальф.")).toBe("Гэндальф");
  });
});

describe("translateName", () => {
  it("asks for the name inside a small sentence and keeps just the name", async () => {
    const translate: Translator = async (text) =>
      text === "My name is Dorothy." ? "Меня зовут Дороти Чен." : "Dorothy";
    expect(await translateName("Dorothy", translate)).toBe("Дороти");
  });

  it("falls back to the word alone if the sentence comes back in another shape", async () => {
    const translate: Translator = async (text) => (text === "Harry" ? "Гарри" : "Я Гарри.");
    expect(await translateName("Harry", translate)).toBe("Гарри");
  });
});

describe("shortForm", () => {
  it("keeps only what fits under a word", () => {
    expect(shortForm("быть (часто не переводится)")).toBe("быть");
    expect(shortForm("ты, вы")).toBe("ты");
    expect(shortForm("иметь, у (кого-то) есть")).toBe("иметь");
    expect(shortForm("идти пешком, гулять")).toBe("идти пешком");
    expect(shortForm("(всё) ещё")).toBe("ещё");
  });
});

describe("the dictionary", () => {
  it("lists each word once", () => {
    const spellings = DICTIONARY_TEXT.split("\n")
      .filter((line) => line.includes(": "))
      .flatMap((line) => line.slice(0, line.indexOf(": ")).split("/"));
    const repeated = spellings.filter((word, position) => spellings.indexOf(word) !== position);
    expect(repeated).toEqual([]);
  });

  it("never gives two meanings of the same kind the same start, so they can be told apart", () => {
    const problems = [...DICTIONARY].flatMap(([word, meanings]) =>
      meanings.flatMap((meaning, position) =>
        meanings
          .slice(position + 1)
          .flatMap((other) =>
            meaning.partOfSpeech === other.partOfSpeech &&
            meaning.stems.some((stem) =>
              other.stems.some(
                (otherStem) => stem.startsWith(otherStem) || otherStem.startsWith(stem),
              ),
            )
              ? [`${word}: ${meaning.russian} / ${other.russian}`]
              : [],
          ),
      ),
    );
    expect(problems).toEqual([]);
  });
});
