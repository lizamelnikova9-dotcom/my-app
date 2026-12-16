import { describe, expect, it } from "vitest";
import { russianKeyStems } from "./examples";
import { FIXED_PHRASES, PHRASAL_VERBS } from "./expressionList";
import { chooseMeaning, findExpressions } from "./expressions";
import { splitIntoTokens } from "./text";
import { writtenExample } from "./writtenExamples";

const allExpressions = [...PHRASAL_VERBS, ...FIXED_PHRASES];

describe("written examples", () => {
  it("has one for every meaning of every expression", () => {
    const missing = allExpressions.flatMap((expression) =>
      expression.meanings.flatMap((meaning, position) =>
        writtenExample(expression, position) === undefined
          ? [`${expression.phrase}: ${meaning.russian}`]
          : [],
      ),
    );
    expect(missing).toEqual([]);
  });

  it("uses the expression in English, so it can be highlighted", () => {
    const problems = allExpressions.flatMap((expression) =>
      expression.meanings.flatMap((_meaning, position) => {
        const example = writtenExample(expression, position);
        if (example === undefined) {
          return [];
        }
        const found = findExpressions(splitIntoTokens(example.english)).some(
          (match) => match.expression === expression,
        );
        return found ? [] : [`${expression.phrase}: ${example.english}`];
      }),
    );
    expect(problems).toEqual([]);
  });

  it("uses the right meaning in Russian, and the meaning can be highlighted", () => {
    const problems = allExpressions.flatMap((expression) =>
      expression.meanings.flatMap((_meaning, position) => {
        const example = writtenExample(expression, position);
        if (example === undefined) {
          return [];
        }
        if (chooseMeaning(expression.meanings, example.russian) !== position) {
          return [`${expression.phrase} (wrong meaning): ${example.russian}`];
        }
        const stems = russianKeyStems(expression.meanings, position);
        const words = splitIntoTokens(example.russian).filter((token) => token.isWord);
        const highlighted = words.some((word) =>
          stems.some((stem) => word.text.toLowerCase().startsWith(stem)),
        );
        // Meanings like "из" have no long word to find, so nothing gets highlighted.
        return stems.length === 0 || highlighted
          ? []
          : [`${expression.phrase} (nothing to highlight): ${example.russian}`];
      }),
    );
    expect(problems).toEqual([]);
  });
});
