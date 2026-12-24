export interface Item {
  id: number;
  cat: string;
  kind: string;
  color: string;
  hex: string;
  detail: string;
  train: string;
  name: string;
}
export interface Customer {
  name: string;
  look: number;
  speech: string;
  clues: string[];
  question: string;
  answer_clue: string;
  patience: number;
}
export interface Day {
  mode: "story" | "daily";
  day: number;
  title: string;
  items: Item[];
  customers: Customer[];
  questions: number;
  filter: boolean;
}
export interface Upgrade {
  id: string;
  name: string;
  perk: string;
  level: number;
  max: number;
  cost: number | null;
}
export interface State {
  day: number;
  coins: number;
  reunited: number;
  bestRun: number;
  bonusQuestions: number;
  storiesFound: number;
  storiesTotal: number;
  dailyDone: boolean;
  dailyBest: number;
  upgrades: Upgrade[];
}
export interface Results {
  mode: "story" | "daily";
  day: number;
  customers: number;
  reunited: number;
  wrong: number;
  asked: number;
  bestRun: number;
  coins: number;
  perfect: boolean;
  passed: boolean;
  unclaimed: number;
  shelfSize: number;
  story: { title: string; text: string } | null;
  nextDay: number;
  total: number;
  daily: { score: number; best: number; newBest: boolean } | null;
  canExtra: boolean;
}
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** Does an item fit one clue chip? */
export function fitsClue(it: Item, clue: string): boolean {
  return [cap(it.cat), cap(it.kind), cap(it.color), cap(it.detail), `${it.train} train`].includes(clue);
}
