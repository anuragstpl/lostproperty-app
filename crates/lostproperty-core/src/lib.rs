//! Lost Property core: the shelves of lost things, the people who come looking for them,
//! the rules of the desk and the player's progress.
//!
//! Commands ([`Game::dispatch`]):
//! - `state {date?}` – day, coins, upgrades, the day's case of the day, totals
//! - `start {mode: "story"|"daily", date?}` – the day's shelves and queue of customers
//! - `ask {customer}` – the customer answers one question (an extra clue)
//! - `handover {customer, item}` – right or wrong; a wrong one costs patience
//! - `finish {result}` – scores the day, saves progress, returns the results
//! - `extra_clues` – a rewarded ad banks three extra questions for tomorrow
//! - `upgrade {id}`, `reset`

pub mod content;
pub mod rng;

use content::*;
use rng::Rng;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

pub const COSTS: [u32; 3] = [150, 400, 900];

#[derive(Serialize, Deserialize, Clone, Default, Debug)]
#[serde(default)]
pub struct Save {
    pub version: u32,
    pub day: u32,
    pub coins: u32,
    pub lamp: u8,
    pub tea: u8,
    pub cards: u8,
    pub reunited: u32,
    pub best_run: u32,
    pub bonus_questions: u32,
    pub stories: Vec<u32>,
    pub daily_date: String,
    pub daily_done: bool,
    pub daily_best: u32,
    pub last_extra_day: u32,
}

#[derive(Serialize, Clone, Debug, PartialEq)]
pub struct Item {
    pub id: u32,
    pub cat: String,
    pub kind: String,
    pub color: String,
    pub hex: String,
    pub detail: String,
    pub train: String,
    pub name: String,
}

#[derive(Serialize, Clone, Debug)]
pub struct Customer {
    pub name: String,
    pub look: u8,
    pub speech: String,
    pub clues: Vec<String>,
    pub question: String,
    pub answer_clue: String,
    pub patience: f64,
    #[serde(skip)]
    pub item: u32,
}

#[derive(Serialize, Clone, Debug)]
pub struct Day {
    pub mode: String,
    pub day: u32,
    pub title: String,
    pub items: Vec<Item>,
    pub customers: Vec<Customer>,
    pub questions: u32,
    pub filter: bool,
}

pub struct Game {
    pub save: Save,
    pub day: Option<Day>,
    asked: Vec<bool>,
    wrong: Vec<u32>,
    done: Vec<bool>,
    dirty: bool,
}

#[derive(Deserialize, Default, Debug)]
#[serde(default)]
pub struct DayResult {
    /// Seconds of patience left for each customer served (0 if they gave up).
    pub patience_left: Vec<f64>,
}

fn s<'a>(a: &'a Value, k: &str) -> &'a str {
    a.get(k).and_then(|v| v.as_str()).unwrap_or("")
}

fn n(a: &Value, k: &str) -> i64 {
    a.get(k).and_then(|v| v.as_i64()).unwrap_or(-1)
}

/// Everything that tells an item apart from the others in its category.
fn attrs(it: &Item) -> [(&'static str, &str); 4] {
    [("kind", it.kind.as_str()), ("color", it.color.as_str()), ("detail", it.detail.as_str()), ("train", it.train.as_str())]
}

fn clue_text(cat: &str, key: &str, it: &Item) -> String {
    match key {
        "kind" => cap(&it.kind),
        "color" => cap(&it.color),
        "detail" => cap(&it.detail),
        _ => format!("{} train", it.train),
    }
    .replace("{cat}", cat)
}

fn cap(s: &str) -> String {
    let mut c = s.chars();
    match c.next() {
        Some(f) => f.to_uppercase().collect::<String>() + c.as_str(),
        None => String::new(),
    }
}

/// Items in `pool` that match `it` on every key in `keys`.
fn matching<'a>(pool: &'a [Item], it: &Item, keys: &[&str]) -> Vec<&'a Item> {
    pool.iter()
        .filter(|o| o.cat == it.cat)
        .filter(|o| keys.iter().all(|k| attrs(o).iter().find(|a| a.0 == *k).map(|a| a.1) == attrs(it).iter().find(|a| a.0 == *k).map(|a| a.1)))
        .collect()
}

pub fn make_item(r: &mut Rng, id: u32, cat: &Category) -> Item {
    let kind = r.pick(cat.kinds).to_string();
    let (color, hex) = *r.pick(COLORS);
    let detail = r.pick(cat.details).to_string();
    let train = r.pick(TRAINS).to_string();
    let name = format!("{color} {kind}");
    Item { id, cat: cat.name.to_string(), kind, color: color.to_string(), hex: hex.to_string(), detail, train, name }
}

pub fn generate(mode: &str, day: u32, seed: u64, sv: &Save) -> Day {
    let mut r = Rng::new(seed);
    let hard = mode == "daily";
    let n_cust = if hard { 6 } else { (5 + day / 2).min(12) as usize };
    let cats: Vec<&Category> = CATEGORIES.iter().take(if hard { 5 } else { (2 + day as usize / 2).min(5) }).collect();
    let n_items = if hard { 34 } else { (12 + day * 2).min(36) as usize };
    // the shelves: every item different from the others on at least one thing
    let mut items: Vec<Item> = vec![];
    let mut id = 200 + (r.range(0, 7) as u32) * 10;
    let mut guard = 0;
    while items.len() < n_items && guard < 2000 {
        guard += 1;
        let cat = *r.pick(&cats);
        let mut it = make_item(&mut r, id, cat);
        // later days: deliberately near-identical items (same kind and colour) to make people describe more
        if (day >= 3 || hard) && !items.is_empty() && r.chance(0.35 + (day as f64 * 0.02).min(0.25)) {
            let twin = items[r.range(0, items.len() as i64 - 1) as usize].clone();
            if twin.cat == it.cat {
                it.kind = twin.kind.clone();
                it.color = twin.color.clone();
                it.hex = twin.hex.clone();
                it.name = twin.name.clone();
            }
        }
        if items.iter().any(|o| o.cat == it.cat && attrs(o) == attrs(&it)) {
            continue;
        }
        items.push(it);
        id += r.range(1, 3) as u32;
    }
    r.shuffle(&mut items);

    // the people, each with something on the shelves
    let mut owners: Vec<usize> = (0..items.len()).collect();
    r.shuffle(&mut owners);
    let mut people: Vec<&(&str, u8)> = PEOPLE.iter().collect();
    r.shuffle(&mut people);
    let base_patience = if hard { 38.0 } else { (48.0 - day as f64 * 0.8).max(26.0) } + 5.0 * sv.lamp as f64;
    let mut customers = vec![];
    for (k, &ix) in owners.iter().take(n_cust).enumerate() {
        let it = &items[ix];
        // the smallest set of clues that leaves only this item
        let order: Vec<&str> = {
            let mut o = vec!["color", "detail", "kind", "train"];
            r.shuffle(&mut o[..2]);
            o
        };
        let mut keys: Vec<&str> = vec![];
        for key in &order {
            if matching(&items, it, &keys).len() == 1 {
                break;
            }
            keys.push(key);
        }
        // sometimes (harder days) one of the needed clues is held back: you have to ask
        let hold_back = keys.len() >= 2 && (hard || (day >= 4 && r.chance(0.3 + (day as f64 * 0.02).min(0.3))));
        let (said, extra): (Vec<&str>, &str) = if hold_back {
            let last = keys[keys.len() - 1];
            (keys[..keys.len() - 1].to_vec(), last)
        } else {
            // an extra clue they could give if asked, even if not needed
            let rest = order.iter().find(|k| !keys.contains(k)).copied().unwrap_or("train");
            (keys.clone(), rest)
        };
        let clues: Vec<String> = std::iter::once(cap(&it.cat)).chain(said.iter().map(|key| clue_text(&it.cat, key, it))).collect();
        let speech = speech_for(&mut r, it, &said);
        let (question, answer) = question_for(it, extra);
        let (name, look) = people[k % people.len()];
        customers.push(Customer {
            name: name.to_string(),
            look: *look,
            speech,
            clues,
            question,
            answer_clue: answer,
            patience: base_patience * if hold_back { 1.15 } else { 1.0 },
            item: it.id,
        });
    }
    let title = if hard { "Case of the day".to_string() } else { format!("Day {day}") };
    Day {
        mode: mode.into(),
        day,
        title,
        items,
        customers,
        questions: 1 + if mode == "story" { sv.bonus_questions.min(3) } else { 0 },
        filter: sv.cards > 0,
    }
}

fn speech_for(r: &mut Rng, it: &Item, said: &[&str]) -> String {
    let mut parts = vec![format!("{} {}.", r.pick(OPENERS), article(&it.cat))];
    for key in said {
        let line = match *key {
            "color" => {
                if r.chance(0.3) {
                    format!("It's {}... no, {}.", r.pick(&["blue", "dark", "light", "sort of"]), it.color)
                } else {
                    format!("It's {}.", it.color)
                }
            }
            "kind" => format!("A {}.", it.kind),
            "detail" => format!("{}.", cap(&it.detail_sentence())),
            _ => format!("I was on the {}.", it.train),
        };
        parts.push(line);
    }
    parts.join(" ")
}

impl Item {
    fn detail_sentence(&self) -> String {
        match self.detail.as_str() {
            "name sewn on" => "my name is sewn on it".into(),
            "name inside" => "my name is written inside".into(),
            "missing eye" => "one eye is missing".into(),
            "stitched initial" => "my initial is stitched on it".into(),
            "broken zip" | "broken spoke" | "torn corner" | "coffee stain" => format!("it has a {}, sadly", self.detail),
            d => format!("it has a {d}"),
        }
    }
}

fn article(cat: &str) -> String {
    format!("my {cat}")
}

fn question_for(it: &Item, key: &str) -> (String, String) {
    match key {
        "color" => ("What colour is it?".into(), cap(&it.color)),
        "detail" => ("Anything special about it?".into(), cap(&it.detail)),
        "kind" => ("What sort is it?".into(), cap(&it.kind)),
        _ => ("Which train were you on?".into(), format!("{} train", it.train)),
    }
}

impl Game {
    pub fn load(json: Option<&str>) -> Game {
        let mut save: Save = json.and_then(|j| serde_json::from_str(j).ok()).unwrap_or_default();
        if save.day == 0 {
            save.day = 1;
        }
        save.version = 1;
        Game { save, day: None, asked: vec![], wrong: vec![], done: vec![], dirty: false }
    }

    pub fn to_json(&self) -> String {
        serde_json::to_string(&self.save).unwrap()
    }

    pub fn take_dirty(&mut self) -> bool {
        std::mem::take(&mut self.dirty)
    }

    fn roll_daily(&mut self, date: &str) {
        if !date.is_empty() && self.save.daily_date != date {
            self.save.daily_date = date.into();
            self.save.daily_done = false;
            self.save.daily_best = 0;
            self.dirty = true;
        }
    }

    pub fn dispatch(&mut self, cmd: &str, a: &Value) -> Result<Value, String> {
        match cmd {
            "state" => {
                self.roll_daily(s(a, "date"));
                Ok(self.state())
            }
            "start" => {
                let mode = if s(a, "mode") == "daily" { "daily" } else { "story" };
                let d = if mode == "daily" {
                    let date = s(a, "date");
                    if date.is_empty() {
                        return Err("No date".into());
                    }
                    self.roll_daily(date);
                    if self.save.daily_done {
                        return Err("Today's case is solved. A new one comes tomorrow.".into());
                    }
                    generate("daily", 10, rng::seed_of(date), &Save::default())
                } else {
                    generate("story", self.save.day, 4441 * self.save.day as u64 + 3, &self.save)
                };
                let n = d.customers.len();
                self.asked = vec![false; n];
                self.wrong = vec![0; n];
                self.done = vec![false; n];
                let v = serde_json::to_value(&d).unwrap();
                self.day = Some(d);
                Ok(v)
            }
            "ask" => {
                let d = self.day.as_mut().ok_or("No day")?;
                let c = n(a, "customer");
                let c = usize::try_from(c).map_err(|_| "Bad customer")?;
                let cust = d.customers.get(c).ok_or("Bad customer")?;
                if self.asked[c] {
                    return Err("You already asked".into());
                }
                if d.questions == 0 {
                    return Err("No questions left today".into());
                }
                d.questions -= 1;
                self.asked[c] = true;
                Ok(json!({ "question": cust.question, "clue": cust.answer_clue, "left": d.questions }))
            }
            "handover" => {
                let d = self.day.as_ref().ok_or("No day")?;
                let c = usize::try_from(n(a, "customer")).map_err(|_| "Bad customer")?;
                let item = n(a, "item") as u32;
                let cust = d.customers.get(c).ok_or("Bad customer")?;
                if self.done[c] {
                    return Err("Already served".into());
                }
                let right = cust.item == item;
                if right {
                    self.done[c] = true;
                } else {
                    self.wrong[c] += 1;
                }
                // a wrong item costs a share of their patience; tea softens it
                let cost = if right { 0.0 } else { 0.35 - 0.07 * self.save.tea as f64 };
                Ok(json!({ "right": right, "patienceCost": cost }))
            }
            "finish" => {
                let r: DayResult = serde_json::from_value(a.get("result").cloned().unwrap_or(json!({}))).map_err(|e| e.to_string())?;
                self.finish(r)
            }
            "extra_clues" => {
                if self.save.last_extra_day == self.save.day {
                    return Err("Already added for tomorrow".into());
                }
                self.save.bonus_questions = (self.save.bonus_questions + 3).min(3);
                self.save.last_extra_day = self.save.day;
                self.dirty = true;
                Ok(json!({ "bonus": self.save.bonus_questions }))
            }
            "upgrade" => {
                let id = s(a, "id");
                let sv = &mut self.save;
                let lvl = match id {
                    "lamp" => &mut sv.lamp,
                    "tea" => &mut sv.tea,
                    "cards" => &mut sv.cards,
                    _ => return Err("Unknown upgrade".into()),
                };
                let max = if id == "cards" { 1 } else { 3 };
                if *lvl >= max {
                    return Err("Already at the top level".into());
                }
                let cost = if id == "cards" { 250 } else { COSTS[*lvl as usize] };
                if sv.coins < cost {
                    return Err(format!("You need {cost} coins"));
                }
                sv.coins -= cost;
                *lvl += 1;
                self.dirty = true;
                Ok(self.state())
            }
            "stories" => Ok(json!(STORIES
                .iter()
                .enumerate()
                .map(|(i, (t, b))| {
                    let found = self.save.stories.contains(&(i as u32));
                    json!({ "found": found, "title": if found { *t } else { "" }, "text": if found { *b } else { "" } })
                })
                .collect::<Vec<_>>())),
            "reset" => {
                self.save = Save { day: 1, version: 1, ..Default::default() };
                self.dirty = true;
                Ok(self.state())
            }
            _ => Err(format!("Unknown command {cmd}")),
        }
    }

    fn state(&self) -> Value {
        let sv = &self.save;
        let up = |id: &str, name: &str, perk: &str, lvl: u8, max: u8| {
            let cost = if lvl >= max { None } else if id == "cards" { Some(250) } else { Some(COSTS[lvl as usize]) };
            json!({ "id": id, "name": name, "perk": perk, "level": lvl, "max": max, "cost": cost })
        };
        json!({
            "day": sv.day,
            "coins": sv.coins,
            "reunited": sv.reunited,
            "bestRun": sv.best_run,
            "bonusQuestions": sv.bonus_questions,
            "storiesFound": sv.stories.len(),
            "storiesTotal": STORIES.len(),
            "dailyDone": sv.daily_done,
            "dailyBest": sv.daily_best,
            "upgrades": [
                up("lamp", "Brighter lamp", "People wait 5 seconds longer", sv.lamp, 3),
                up("tea", "Pot of tea", "A wrong item upsets people less", sv.tea, 3),
                up("cards", "Filing cards", "Tap a clue to dim the shelves that don't match", sv.cards, 1),
            ],
        })
    }

    fn finish(&mut self, r: DayResult) -> Result<Value, String> {
        let d = self.day.take().ok_or("No day")?;
        let n = d.customers.len();
        let mut reunited = 0u32;
        let mut run = 0u32;
        let mut best = 0u32;
        let mut coins = 0u32;
        for i in 0..n {
            if self.done[i] {
                reunited += 1;
                run += 1;
                best = best.max(run);
                let left = r.patience_left.get(i).copied().unwrap_or(0.0).clamp(0.0, 120.0);
                coins += 10 + (left / 3.0).round() as u32 + if self.wrong[i] == 0 { 5 } else { 0 };
            } else {
                run = 0;
            }
        }
        let wrong: u32 = self.wrong.iter().sum();
        let asked = self.asked.iter().filter(|x| **x).count() as u32;
        let perfect = reunited as usize == n && wrong == 0;
        if perfect {
            coins += 30;
        }
        let sv = &mut self.save;
        let mut story = None;
        let mut daily = Value::Null;
        let passed = reunited * 3 >= n as u32 * 2; // two thirds reunited
        if d.mode == "daily" {
            sv.daily_done = true;
            let new_best = coins > sv.daily_best;
            sv.daily_best = sv.daily_best.max(coins);
            sv.coins += coins / 2;
            daily = json!({ "score": coins, "best": sv.daily_best, "newBest": new_best });
        } else {
            sv.coins += coins;
            sv.reunited += reunited;
            sv.best_run = sv.best_run.max(best);
            sv.bonus_questions = 0;
            if passed {
                sv.day = d.day + 1;
                if let Some(i) = (0..STORIES.len() as u32).find(|i| !sv.stories.contains(i)) {
                    sv.stories.push(i);
                    let (t, b) = STORIES[i as usize];
                    story = Some(json!({ "title": t, "text": b }));
                }
            }
        }
        self.dirty = true;
        Ok(json!({
            "mode": d.mode,
            "day": d.day,
            "customers": n,
            "reunited": reunited,
            "wrong": wrong,
            "asked": asked,
            "bestRun": best,
            "coins": coins,
            "perfect": perfect,
            "passed": passed || d.mode == "daily",
            "unclaimed": d.items.len() - reunited as usize,
            "shelfSize": d.items.len(),
            "story": story,
            "nextDay": self.save.day,
            "total": self.save.coins,
            "daily": daily,
            "canExtra": d.mode == "story" && self.save.last_extra_day != self.save.day,
        }))
    }
}

#[cfg(test)]
mod tests;
