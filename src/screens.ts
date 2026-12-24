// Lost Property: title, the desk (play), the end of the day, supplies, stories, settings.
import { afterRound } from "./kit/adplan";
import { core } from "./kit/core";
import { icon } from "./kit/icons";
import { Loop } from "./kit/loop";
import { keepAwake, rewardedReady, showRewarded } from "./kit/native";
import { askIfDue, noteGoodMoment } from "./kit/review";
import { settingsScreen } from "./kit/settings";
import { sfx, vibrate } from "./kit/sound";
import { go, h, sheet, svg, toast, type Screen } from "./kit/ui";
import { SHELVES_SVG, itemSvg, personSvg } from "./art";
import type { Day, Item, Results, State } from "./types";
import { cap, fitsClue, today } from "./types";

let state: State | null = null;
async function refresh(): Promise<State> {
  state = await core<State>("state", { date: today() });
  return state;
}

const err = (e: unknown) => toast(String((e as Error).message || e));

function topBar(title: string, back: () => void, right?: HTMLElement | string): HTMLElement {
  return h("div", { class: "row", style: { marginBottom: "12px" } }, h("button", { class: "icon-btn", "aria-label": "Back", html: icon.back, onclick: () => (sfx.tap(), back()) }), h("h2", { class: "grow" }, title), right ?? "");
}

// ---- Title -----------------------------------------------------------------------------

export function titleScreen(): Screen & { bannerColor: string } {
  let root: HTMLElement;
  return {
    banner: true,
    bannerColor: "#24493D",
    render() {
      root = h("div", { class: "screen title-screen" });
      return root;
    },
    async mounted() {
      const st = await refresh().catch(() => null);
      const day = st?.day ?? 1;
      root.append(
        h(
          "div",
          { class: "title-art", style: { position: "relative" } },
          svg(SHELVES_SVG),
          h("button", { class: "icon-btn", "aria-label": "Settings", html: icon.gear, style: { position: "absolute", right: "16px", top: "calc(var(--top) + 12px)" }, onclick: () => go(settings()) }),
        ),
        h("h1", { class: "big-title", style: { marginTop: "16px" } }, "Lost Property"),
        h("p", { class: "muted", style: { fontSize: "17px", marginTop: "6px" } }, "Every umbrella has an owner. Find it from their clues before the next train leaves."),
        h("div", { class: "spacer" }),
        h(
          "div",
          { class: "col" },
          h("button", { class: "btn primary wide", id: "btn-open", html: `${icon.play} Open the desk · Day ${day}`, onclick: () => (sfx.tap(), startDay("story")) }),
          h("button", { class: "btn wide", onclick: () => startDay("daily") }, st?.dailyDone ? "Today's case is solved ✓" : "Daily mystery case"),
          h("div", { class: "row" }, h("button", { class: "btn ghost grow", onclick: () => go(suppliesScreen()) }, "Supplies"), h("button", { class: "btn ghost grow", onclick: () => go(storiesScreen()) }, `Stories ${st?.storiesFound ?? 0}/${st?.storiesTotal ?? 20}`)),
        ),
      );
    },
    back: () => false,
  };
}

function settings(): Screen {
  return settingsScreen({
    about: "Lost Property is a game about the lost-and-found desk at a busy railway station. It is free and shows ads from Google AdMob.",
    privacy: "anuragstpl.github.io/lostproperty/privacy",
    onReset: async () => {
      state = await core<State>("reset");
    },
    back: () => go(titleScreen()),
    backIcon: icon.back,
  });
}

// ---- The desk --------------------------------------------------------------------------

async function startDay(mode: "story" | "daily"): Promise<void> {
  try {
    const d = await core<Day>("start", { mode, date: today() });
    go(deskScreen(d));
  } catch (e) {
    err(e);
  }
}

function leave(after: () => void): boolean {
  void sheet(h("div", { class: "col" }, h("h2", {}, "Close the desk early?"), h("p", { class: "muted" }, "Everyone still waiting goes home, and the day starts again next time.")), [
    { label: "Keep going", value: "stay", kind: "primary" },
    { label: "Close the desk", value: "leave" },
  ]).then((v) => {
    if (v === "leave") {
      keepAwake(false);
      after();
    }
  });
  return true;
}

export function deskScreen(d: Day): Screen {
  const n = d.customers.length;
  let idx = -1;
  let patience = 0;
  let max = 1;
  let selected: Item | null = null;
  let filter: string | null = null;
  let tab = d.items[0]?.cat ?? "umbrella";
  let questions = d.questions;
  let asked = false;
  let busy = false;
  let reunited = 0;
  const left: number[] = new Array(n).fill(0);
  const served = new Set<number>();
  const cats = [...new Set(d.items.map((i) => i.cat))];
  let clues: string[] = [];
  let fresh = "";
  let loop: Loop;
  const els: Record<string, HTMLElement> = {};

  const clockText = () => {
    const m = 9 * 60 + Math.max(0, idx) * 35;
    return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  };

  const drawShelf = () => {
    els.tabs.replaceChildren(
      ...(cats.length > 1
        ? cats.map((c) => {
            const count = d.items.filter((i) => i.cat === c && !served.has(i.id)).length;
            return h("button", { class: `tab ${c === tab ? "on" : ""}`, onclick: () => ((tab = c), sfx.soft(), drawShelf()) }, `${cap(c)}s `, h("small", {}, String(count)));
          })
        : []),
    );
    const things = d.items.filter((i) => i.cat === tab && !served.has(i.id));
    els.grid.replaceChildren(
      ...things.map((it) =>
        h(
          "button",
          {
            class: `thing ${selected?.id === it.id ? "sel" : ""} ${filter && !fitsClue(it, filter) ? "dim" : ""}`,
            "data-id": String(it.id),
            "aria-label": `Number ${it.id}, ${it.name}`,
            onclick: () => pick(it),
          },
          h("div", { class: "pic", html: itemSvg(it.kind, it.hex, it.detail) }),
          h("span", { class: "tag" }, `#${it.id} · ${it.train}`),
        ),
      ),
    );
  };

  const drawInspect = () => {
    els.inspect.replaceChildren(
      selected
        ? h("span", {}, h("b", {}, `#${selected.id}`), ` · ${cap(selected.color)} ${selected.kind} · ${selected.detail} · ${selected.train} train`)
        : h("span", { class: "muted" }, "Tap something on the shelf to read its tag"),
    );
    const hb = els.hand as HTMLButtonElement;
    hb.disabled = !selected || busy;
    hb.textContent = selected ? `Hand over #${selected.id}` : "Hand over";
    hb.style.fontSize = "18px";
    const ab = els.ask as HTMLButtonElement;
    ab.disabled = asked || questions <= 0 || busy;
    ab.textContent = questions > 0 ? `Ask · ${questions} left` : "No questions left";
  };

  const drawClues = () => {
    els.clues.replaceChildren(
      ...clues.map((c) =>
        h(
          "button",
          {
            class: `clue ${c === fresh ? "new" : ""} ${filter === c ? "on" : ""}`,
            onclick: () => {
              if (!d.filter) return toast("Filing cards (in Supplies) let you tap a clue to sort the shelf");
              filter = filter === c ? null : c;
              sfx.soft();
              drawClues();
              drawShelf();
            },
          },
          c,
        ),
      ),
    );
  };

  const say = (text: string, mood: "calm" | "worried" | "happy" | "cross" = "calm") => {
    const c = d.customers[idx];
    els.face.innerHTML = personSvg(c.look, mood);
    els.bubble.textContent = text;
    els.bubble.classList.toggle("cross", mood === "cross");
  };

  const next = () => {
    idx++;
    selected = null;
    filter = null;
    asked = false;
    busy = false;
    fresh = "";
    if (idx >= n) return void end();
    const c = d.customers[idx];
    patience = max = c.patience;
    clues = [...c.clues];
    tab = c.clues[0].toLowerCase();
    els.clock.textContent = `${d.title} · ${clockText()}`;
    els.who.textContent = `${c.name} · ${n - idx - 1} waiting`;
    say(c.speech, "worried");
    drawClues();
    drawShelf();
    drawInspect();
    sfx.bell();
  };

  const pick = (it: Item) => {
    if (busy) return;
    selected = selected?.id === it.id ? null : it;
    sfx.tap();
    drawShelf();
    drawInspect();
  };

  const handOver = async () => {
    if (!selected || busy) return;
    busy = true;
    const it = selected;
    try {
      const r = await core<{ right: boolean; patienceCost: number }>("handover", { customer: idx, item: it.id });
      if (r.right) {
        reunited++;
        served.add(it.id);
        left[idx] = patience;
        els.count.textContent = `${reunited} of ${n} reunited`;
        say(["That's it! Thank you!", "Oh, thank goodness.", "You found it!", "That's the one!"][idx % 4], "happy");
        sfx.great();
        vibrate(15);
        els.stage.append(h("div", { class: "done-banner" }, h("div", {}, "Reunited!")));
        selected = null;
        drawShelf();
        setTimeout(() => {
          els.stage.querySelector(".done-banner")?.remove();
          next();
        }, 1100);
      } else {
        patience -= max * r.patienceCost;
        say(["That's not mine.", "No, no. Look again?", "That's not it, I'm afraid.", "Hmm, mine's different."][idx % 4], "cross");
        sfx.bad();
        vibrate(40);
        selected = null;
        busy = false;
        drawShelf();
        drawInspect();
      }
    } catch (e) {
      busy = false;
      err(e);
    }
  };

  const ask = async () => {
    if (busy || asked) return;
    try {
      const r = await core<{ question: string; clue: string; left: number }>("ask", { customer: idx });
      asked = true;
      questions = r.left;
      fresh = r.clue;
      if (!clues.includes(r.clue)) clues.push(r.clue);
      say(`You: “${r.question}” … “${r.clue}.”`, "calm");
      sfx.soft();
      drawClues();
      drawInspect();
    } catch (e) {
      err(e);
    }
  };

  const end = async () => {
    loop.stop();
    keepAwake(false);
    try {
      const res = await core<Results>("finish", { result: { patience_left: left } });
      await afterRound();
      go(resultsScreen(res));
    } catch (e) {
      err(e);
      go(titleScreen());
    }
  };

  const step = (dt: number) => {
    if (idx < 0 || idx >= n || busy) return;
    patience -= dt;
    const f = Math.max(0, patience / max);
    (els.bar.firstChild as HTMLElement).style.width = `${f * 100}%`;
    els.bar.classList.toggle("warn", f < 0.3);
    if (patience <= 0) {
      busy = true;
      left[idx] = 0;
      say("I can't wait any longer. I'll try again tomorrow.", "cross");
      sfx.thud();
      setTimeout(next, 1400);
    }
  };

  return {
    banner: false,
    render() {
      els.clock = h("div", { class: "eyebrow" }, d.title);
      els.count = h("span", { class: "pill", style: { background: "var(--green)", color: "#fff", borderColor: "var(--green)" } }, `0 of ${n} reunited`);
      els.face = h("div", { class: "face" });
      els.bubble = h("div", { class: "bubble", "aria-live": "polite" }, "");
      els.who = h("span", {}, "");
      els.clues = h("div", { class: "clues" });
      els.bar = h("div", { class: "timebar" }, h("i", { style: { width: "100%" } }));
      els.tabs = h("div", { class: "tabs" });
      els.grid = h("div", { class: "grid" });
      els.inspect = h("div", { class: "inspect" });
      els.ask = h("button", { class: "btn", id: "btn-ask", onclick: ask }, "Ask a question");
      els.hand = h("button", { class: "btn primary", id: "btn-hand", onclick: handOver }, "Hand over");
      els.stage = h("div", { style: { position: "relative", flex: "1", minHeight: "0", display: "flex", flexDirection: "column" } }, els.tabs, h("div", { class: "shelf" }, els.grid));
      return h(
        "div",
        { class: "screen play" },
        h("div", { class: "desk-top" }, h("button", { class: "icon-btn", "aria-label": "Pause", html: icon.pause, onclick: () => leave(() => go(titleScreen())) }), h("div", { class: "grow" }, els.clock), els.count),
        h("div", { class: "cust" }, els.face, els.bubble),
        els.clues,
        h("div", { class: "patience" }, els.who, els.bar),
        els.stage,
        els.inspect,
        h("div", { class: "actions" }, els.ask, els.hand),
      );
    },
    mounted() {
      keepAwake(true);
      loop = new Loop(step);
      loop.start();
      next();
      (window as unknown as Record<string, unknown>).__desk = {
        state: () => ({ idx, n, reunited, patience, questions, tab }),
        items: () => d.items.filter((i) => !served.has(i.id)),
        clues: () => [...clues],
        pick: (id: number) => {
          const it = d.items.find((i) => i.id === id);
          if (it) {
            tab = it.cat;
            selected = null;
            pick(it);
          }
        },
        hand: () => handOver(),
        ask: () => ask(),
      };
    },
    leave() {
      loop?.stop();
    },
    back: () => leave(() => go(titleScreen())),
  };
}

// ---- End of the day --------------------------------------------------------------------

function stat(v: string | number, label: string) {
  return h("div", { class: "stat" }, h("b", {}, String(v)), h("span", {}, label));
}

export function resultsScreen(r: Results): Screen {
  return {
    banner: true,
    render() {
      const extra = r.canExtra
        ? h("button", {
            class: "btn reward wide",
            id: "btn-extra",
            html: `${icon.ad} Watch an ad: 3 extra questions ${r.passed ? "tomorrow" : "next time"}`,
            onclick: async (e: Event) => {
              if (!rewardedReady()) return toast("No ad is ready yet. Try again in a moment.");
              if (await showRewarded()) {
                try {
                  await core("extra_clues");
                  sfx.good();
                  toast("Three extra questions for tomorrow");
                  (e.target as HTMLElement).closest("button")?.remove();
                } catch (x) {
                  err(x);
                }
              }
            },
          })
        : "";
      const daily = r.mode === "daily";
      return h(
        "div",
        { class: "screen" },
        h("div", { style: { textAlign: "center" } }, h("div", { class: "eyebrow" }, daily ? "Case of the day · closed" : `Desk closed · Day ${r.day}`), h("h1", { style: { fontSize: "34px", marginTop: "2px" } }, `${r.reunited} of ${r.customers} reunited`)),
        h("div", { class: "stats", style: { marginTop: "12px" } }, stat(r.wrong, `wrong handover${r.wrong === 1 ? "" : "s"}`), stat(r.asked, `question${r.asked === 1 ? "" : "s"} asked`), stat(r.bestRun, "in a row")),
        r.story
          ? h("div", { class: "story", style: { marginTop: "12px" } }, h("div", { style: { width: "56px", height: "56px", flexShrink: "0" }, html: itemSvg("teddy bear", "#C9875A", "bow tie") }), h("div", {}, h("h3", {}, r.story.title), h("p", {}, r.story.text)))
          : !r.passed
            ? h("div", { class: "card", style: { marginTop: "12px", borderColor: "var(--accent)" } }, h("h3", {}, "Too many went home empty-handed"), h("p", { class: "muted", style: { fontSize: "14.5px" } }, "Reunite two out of three people to move on to the next day. Today starts again."))
            : "",
        h(
          "div",
          { class: "card", style: { marginTop: "10px" } },
          h("div", { class: "row" }, h("h3", { class: "grow" }, "Shelves"), h("span", { class: "muted", style: { fontSize: "14px" } }, `${r.unclaimed} unclaimed`)),
          h("div", { class: "timebar", style: { margin: "8px 0" } }, h("i", { style: { width: `${Math.min(100, (r.unclaimed / Math.max(1, r.shelfSize)) * 100)}%`, background: "var(--good)" } })),
          h("p", { class: "muted", style: { fontSize: "14px" } }, "Items unclaimed after a week go to charity. A fuller shelf makes a slower search."),
        ),
        h("div", { class: "card tips", style: { marginTop: "10px" } }, h("div", {}, h("h3", {}, daily ? "Score" : "Thank-you tips"), h("span", { class: "muted", style: { fontSize: "14px" } }, daily ? `Best today: ${r.daily?.best ?? 0}` : "Spend them on supplies for the desk")), h("b", {}, `+${r.coins}`)),
        h("div", { class: "spacer" }),
        h("div", { class: "col" }, extra, h("button", { class: "btn primary wide", id: "btn-tomorrow", onclick: () => (daily ? go(titleScreen()) : startDay("story")) }, daily ? "Done" : r.passed ? "Open tomorrow" : `Try Day ${r.day} again`), daily ? "" : h("button", { class: "btn wide", onclick: () => go(titleScreen()) }, "Back to the station")),
      );
    },
    mounted() {
      if (r.passed && r.mode === "story") {
        r.perfect ? sfx.great() : sfx.good();
        if (r.perfect) noteGoodMoment();
        askIfDue(5);
      }
    },
    back: () => (go(titleScreen()), true),
  };
}

// ---- Supplies and stories --------------------------------------------------------------

export function suppliesScreen(): Screen {
  let root: HTMLElement;
  const draw = async () => {
    const st = await refresh();
    root.replaceChildren(
      topBar("Supplies", () => go(titleScreen()), h("span", { class: "pill" }, `${st.coins} coins`)),
      h("p", { class: "muted", style: { marginBottom: "12px" } }, "Thank-you tips buy things that make the desk run better."),
      h(
        "div",
        { class: "list" },
        st.upgrades.map((u) =>
          h(
            "div",
            { class: "item" },
            h("div", { class: "avatar", style: { background: u.id === "lamp" ? "#C99A3B" : u.id === "tea" ? "#B8392E" : "#2D5A4B" } }, u.name[0]),
            h("div", { class: "grow" }, h("b", {}, u.name), h("div", { class: "muted", style: { fontSize: "13.5px" } }, u.perk), h("div", { class: "dots" }, Array.from({ length: u.max }, (_, i) => h("i", { class: i < u.level ? "on" : "" })))),
            u.cost === null
              ? h("span", { class: "chip" }, "Done")
              : h(
                  "button",
                  {
                    class: "btn",
                    style: { minHeight: "44px", padding: "0 12px" },
                    disabled: st.coins < u.cost ? true : undefined,
                    onclick: async () => {
                      try {
                        state = await core<State>("upgrade", { id: u.id });
                        sfx.coin();
                        void draw();
                      } catch (e) {
                        err(e);
                      }
                    },
                  },
                  `${u.cost}`,
                ),
          ),
        ),
      ),
    );
  };
  return {
    banner: true,
    render() {
      root = h("div", { class: "screen" });
      return root;
    },
    mounted: () => void draw(),
    back: () => (go(titleScreen()), true),
  };
}

export function storiesScreen(): Screen {
  let root: HTMLElement;
  return {
    banner: true,
    render() {
      root = h("div", { class: "screen" });
      return root;
    },
    async mounted() {
      const list = await core<Array<{ found: boolean; title: string; text: string }>>("stories");
      root.append(
        topBar("Stories", () => go(titleScreen()), h("span", { class: "pill" }, `${list.filter((x) => x.found).length} of ${list.length}`)),
        h("p", { class: "muted", style: { marginBottom: "12px" } }, "What happened after people got their things back. One for every good day."),
        h("div", { class: "list" }, list.map((x, i) => (x.found ? h("div", { class: "card" }, h("h3", {}, x.title), h("p", { class: "muted", style: { fontSize: "14.5px", marginTop: "4px" } }, x.text)) : h("div", { class: "card sand muted" }, `Story ${i + 1} · not yet`)))),
      );
    },
    back: () => (go(titleScreen()), true),
  };
}
