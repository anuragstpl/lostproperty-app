// Hooks for the emulator smoke test and store screenshots: an autopilot that reads the clues
// like a player and picks the matching item.
import { core } from "./kit/core";
import { go, wait } from "./kit/ui";
import { titleScreen, suppliesScreen, storiesScreen } from "./screens";
import { fitsClue, today, type Item } from "./types";

type W = Window & Record<string, any>;
async function until(f: () => boolean, ms = 15000) {
  const t = Date.now();
  while (Date.now() - t < ms) {
    if (f()) return true;
    await wait(100);
  }
  return false;
}
const text = () => (document.querySelector("#app .screen") as HTMLElement | null)?.innerText.slice(0, 400) ?? "";

export function installTestHooks(): void {
  const w = window as W;
  w.__g = {
    core,
    text,
    go: { title: () => go(titleScreen()), supplies: () => go(suppliesScreen()), stories: () => go(storiesScreen()) },
    /** Serves `serve` customers (all if -1), deliberately handing over `wrongs` wrong items first. */
    async autoDay(mode: "story" | "daily" = "story", serve = -1, wrongs = 0, stopAfter = -1) {
      const btn = mode === "daily" ? [...document.querySelectorAll("button")].find((b) => b.textContent?.includes("mystery")) : document.querySelector("#btn-open");
      if (btn) (btn as HTMLElement).click();
      else {
        go(titleScreen());
        await until(() => !!document.querySelector("#btn-open"));
        (document.querySelector("#btn-open") as HTMLElement).click();
      }
      if (!(await until(() => !!w.__desk && document.querySelector("#btn-hand") !== null))) return "no desk: " + text();
      let k = 0;
      while (w.__desk.state().idx < w.__desk.state().n) {
        const st = w.__desk.state();
        if (stopAfter >= 0 && k >= stopAfter) return text();
        if (serve >= 0 && k >= serve) {
          await wait(400);
          if (w.__desk.state().idx === st.idx) await until(() => w.__desk.state().idx !== st.idx, 70000);
          k++;
          continue;
        }
        let cand: Item[] = w.__desk.items().filter((i: Item) => w.__desk.clues().every((c: string) => fitsClue(i, c)));
        if (cand.length > 1 && st.questions > 0) {
          await w.__desk.ask();
          await wait(300);
          cand = w.__desk.items().filter((i: Item) => w.__desk.clues().every((c: string) => fitsClue(i, c)));
        }
        if (wrongs > 0) {
          const wrong = w.__desk.items().find((i: Item) => !cand.includes(i) && i.cat === cand[0]?.cat);
          if (wrong) {
            w.__desk.pick(wrong.id);
            await wait(250);
            await w.__desk.hand();
            wrongs--;
            await wait(400);
          }
        }
        w.__desk.pick(cand[0].id);
        await wait(350);
        await w.__desk.hand();
        await until(() => w.__desk.state().idx !== st.idx, 4000);
        await wait(200);
        k++;
      }
      if (!(await until(() => !!document.querySelector("#btn-tomorrow"), 15000))) return "no results: " + text();
      await wait(600);
      return text();
    },
    date: today,
  };
}
