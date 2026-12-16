// Things that go with an action, so a spelling fix can make sense, not only fit the grammar
// (Liza: "She works on a frme" should only offer "farm", since you don't work on a frame).
// Each group is some actions and the things they're done to, in, or on.

import type { Token } from "./text";

interface ActionGroup {
  // Actions in their plain form; their other forms (works, worked, working) count too.
  actions: string[];
  // Forms the usual rule doesn't make: "ate", "grew".
  irregular: string[];
  // Little words that come between: "works on a farm", "sat in a chair". None for things the
  // action is done to: "ate the bread", "played the piano" (so "played in the park" isn't a game).
  linkingWords: string[];
  things: string[];
}

const ACTION_GROUPS: ActionGroup[] = [
  {
    // "works on a farm", "lives in a house", "grew up in a village"
    actions: ["work", "live", "stay", "grow", "arrive", "move"],
    irregular: ["grew", "grown"],
    linkingWords: ["on", "in", "at", "up", "into", "to"],
    things: [
      "farm",
      "house",
      "home",
      "school",
      "city",
      "town",
      "village",
      "hospital",
      "office",
      "shop",
      "store",
      "factory",
      "bank",
      "hotel",
      "restaurant",
      "ship",
      "boat",
      "island",
      "street",
      "country",
      "station",
      "airport",
      "library",
      "church",
      "garden",
      "flat",
      "apartment",
      "camp",
      "market",
      "university",
      "college",
      "zoo",
      "forest",
      "castle",
      "tent",
      "palace",
    ],
  },
  {
    actions: ["eat", "cook", "bake", "taste"],
    irregular: ["ate", "eaten"],
    linkingWords: [],
    things: [
      "apple",
      "bread",
      "cake",
      "soup",
      "meat",
      "fish",
      "egg",
      "cheese",
      "rice",
      "pasta",
      "pizza",
      "sandwich",
      "salad",
      "dinner",
      "lunch",
      "breakfast",
      "banana",
      "orange",
      "potato",
      "chicken",
      "cookie",
      "pie",
      "chocolate",
      "candy",
      "food",
      "meal",
      "fruit",
      "vegetable",
      "carrot",
      "porridge",
    ],
  },
  {
    actions: ["drink", "pour", "sip"],
    irregular: ["drank", "drunk"],
    linkingWords: [],
    things: ["water", "tea", "coffee", "milk", "juice", "wine", "beer", "lemonade", "cocoa"],
  },
  {
    actions: ["read", "write", "send"],
    irregular: ["wrote", "written", "sent"],
    linkingWords: [],
    things: [
      "book",
      "letter",
      "newspaper",
      "story",
      "poem",
      "note",
      "page",
      "message",
      "magazine",
      "card",
      "list",
      "word",
      "name",
      "diary",
      "email",
      "form",
    ],
  },
  {
    // "sign the form", "fill out a form"
    actions: ["sign", "fill", "complete"],
    irregular: [],
    linkingWords: ["out", "in"],
    things: ["form", "letter", "name", "card", "paper", "book", "contract", "list"],
  },
  {
    actions: ["wear"],
    irregular: ["wore", "worn"],
    linkingWords: [],
    things: [
      "coat",
      "jacket",
      "shoe",
      "hat",
      "cap",
      "dress",
      "shirt",
      "sweater",
      "glove",
      "boot",
      "scarf",
      "skirt",
      "trousers",
      "jeans",
      "sock",
      "suit",
      "uniform",
      "glasses",
      "ring",
    ],
  },
  {
    actions: ["drive", "ride", "park", "fix", "wash"],
    irregular: ["drove", "driven", "rode", "ridden"],
    linkingWords: [],
    things: ["car", "bus", "bike", "bicycle", "horse", "truck", "train", "boat", "taxi", "van"],
  },
  {
    actions: ["open", "close", "shut", "lock", "unlock", "paint"],
    irregular: [],
    linkingWords: [],
    things: [
      "door",
      "window",
      "box",
      "bag",
      "eye",
      "mouth",
      "gate",
      "drawer",
      "bottle",
      "book",
      "curtain",
      "fridge",
    ],
  },
  {
    actions: ["play", "win", "lose", "watch"],
    irregular: ["won", "lost"],
    linkingWords: [],
    things: [
      "game",
      "football",
      "soccer",
      "tennis",
      "chess",
      "cards",
      "piano",
      "guitar",
      "violin",
      "music",
      "ball",
      "basketball",
      "match",
    ],
  },
  {
    actions: ["sit", "lie", "sleep", "jump", "fall"],
    irregular: ["sat", "lay", "lain", "slept", "fell", "fallen"],
    linkingWords: ["on", "in", "into", "onto"],
    things: [
      "chair",
      "bed",
      "floor",
      "sofa",
      "couch",
      "bench",
      "grass",
      "ground",
      "table",
      "step",
      "stairs",
      "seat",
    ],
  },
];

// "work" → work, works, worked, working; "drive" → drives, drived, driving; "sit" → sitting.
function formsOf(action: string): string[] {
  const stem = action.endsWith("e") ? action.slice(0, -1) : action;
  const doubled = /[^aeiou][aeiou][bdgmnprt]$/.test(action) ? action + action.slice(-1) : action;
  return [
    action,
    action + "s",
    action + "es",
    action.replace(/y$/, "ies"),
    stem + "ed",
    stem + "ing",
    doubled + "ed",
    doubled + "ing",
  ];
}

const ACTION_OF = new Map<string, ActionGroup[]>();
for (const group of ACTION_GROUPS) {
  for (const form of [...group.actions.flatMap(formsOf), ...group.irregular]) {
    ACTION_OF.set(form, [...(ACTION_OF.get(form) ?? []), group]);
  }
}

// Little words that link an action to a place: "works on", "sat in", "fill out".
const LINKING_WORDS = new Set(["on", "in", "at", "up", "into", "onto", "to", "out"]);
// Small words that can stand between an action and its thing: "works on a", "ate all the".
const BETWEEN = new Set([
  "a",
  "an",
  "the",
  "my",
  "your",
  "his",
  "her",
  "our",
  "their",
  "its",
  "this",
  "that",
  "some",
  "all",
  "big",
  "small",
  "little",
  "old",
  "new",
  "nice",
  "hot",
  "cold",
  "red",
  "white",
  "black",
  "warm",
  "long",
  "fresh",
]);

// The action the word at `position` is done with, from the words right before it: "works on a
// ___" → the group of "work". Undefined when another kind of word comes between.
function actionBefore(tokens: Token[], position: number): ActionGroup[] | undefined {
  let wordsSeen = 0;
  const linking: string[] = [];
  for (let index = position - 1; index >= 0 && wordsSeen < 5; index--) {
    const token = tokens[index];
    if (!token.isWord) {
      if (token.text.trim() !== "") {
        return undefined; // punctuation: another part of the sentence
      }
      continue;
    }
    const word = token.text.toLowerCase();
    const groups = ACTION_OF.get(word);
    if (groups !== undefined) {
      const fitting = groups.filter((group) =>
        group.linkingWords.length === 0
          ? linking.length === 0
          : linking.length > 0 && linking.every((link) => group.linkingWords.includes(link)),
      );
      return fitting.length > 0 ? fitting : undefined;
    }
    if (LINKING_WORDS.has(word)) {
      linking.push(word);
    } else if (!BETWEEN.has(word)) {
      return undefined;
    }
    wordsSeen++;
  }
  return undefined;
}

// Whether `candidate` at `position` is a thing that goes with the action before it, or undefined
// when there's no such action: "works on a" + "farm" → true, + "frame" → false.
export function goesWithAction(
  tokens: Token[],
  position: number,
  candidate: string,
): boolean | undefined {
  // "ate a piece of cake": before "of" it's an amount, not the thing itself.
  const next = tokens.slice(position + 1).find((token) => token.isWord);
  const groups = actionBefore(tokens, position);
  if (groups === undefined || next?.text.toLowerCase() === "of") {
    return undefined;
  }
  // "houses" → house, "boxes" → box.
  const forms = [candidate, candidate.replace(/s$/, ""), candidate.replace(/es$/, "")];
  return groups.some((group) => forms.some((form) => group.things.includes(form)));
}
