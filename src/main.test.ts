// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { beforeAll, expect, it, vi } from "vitest";

// The real page: the text box, the button and the sentences below, wired up by main.ts.
const page = readFileSync("index.html", "utf8");

beforeAll(async () => {
  document.body.innerHTML = /<body>([\s\S]*)<\/body>/.exec(page)![1];
  await import("./main");
});

it("keeps the text box the same as the sentences after a tapped fix (Liza)", async () => {
  const input = document.querySelector<HTMLTextAreaElement>("#paragraph-input")!;
  const form = document.querySelector<HTMLFormElement>("#paste-form")!;
  input.value = "I was tired so she left However I left.";
  form.requestSubmit();
  await vi.waitFor(() => expect(document.querySelector(".period-dot")).not.toBeNull(), {
    timeout: 10_000,
  });
  expect(input.value).toBe("I was tired, so she left However I left.");

  document.querySelector<HTMLButtonElement>(".period-dot")!.click();
  document.querySelector<HTMLButtonElement>(".period-choice")!.click();
  const sentences = () =>
    [...document.querySelectorAll(".sentence-words")].map((words) => words.textContent);
  expect(sentences()).toEqual(["I was tired, so she left.", "However, I left."]);
  await vi.waitFor(() => expect(input.value).toBe(sentences().join(" ")));
});
