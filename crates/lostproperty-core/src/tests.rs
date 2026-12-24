use super::*;

fn game() -> Game {
    Game::load(None)
}

#[test]
fn every_customer_can_be_told_apart() {
    for day in [1, 3, 6, 10, 20] {
        let mut g = game();
        g.save.day = day;
        g.dispatch("start", &json!({"mode": "story"})).unwrap();
        let d = g.day.as_ref().unwrap().clone();
        for c in &d.customers {
            let it = d.items.iter().find(|i| i.id == c.item).unwrap();
            // the clues they give, plus the one answer, single out their item
            let mut keys = vec![];
            for cl in c.clues.iter().skip(1).chain(std::iter::once(&c.answer_clue)) {
                for (k, v) in attrs(it) {
                    if clue_text(&it.cat, k, it) == *cl || cap(v) == *cl {
                        keys.push(k);
                    }
                }
            }
            assert_eq!(matching(&d.items, it, &keys).len(), 1, "day {day}: {} {:?}", c.name, c.clues);
        }
    }
}

#[test]
fn days_are_deterministic_and_get_harder() {
    let mut g = game();
    let a = g.dispatch("start", &json!({"mode": "story"})).unwrap();
    let b = g.dispatch("start", &json!({"mode": "story"})).unwrap();
    assert_eq!(a, b);
    g.save.day = 12;
    let c = g.dispatch("start", &json!({"mode": "story"})).unwrap();
    assert!(c["items"].as_array().unwrap().len() > a["items"].as_array().unwrap().len());
    assert!(c["customers"].as_array().unwrap().len() > a["customers"].as_array().unwrap().len());
    assert!(c["customers"][0]["patience"].as_f64().unwrap() < a["customers"][0]["patience"].as_f64().unwrap());
    // the item id is not sent to the screens
    assert!(a["customers"][0].get("item").is_none());
}

fn serve_all(g: &mut Game) -> Value {
    let d = g.day.as_ref().unwrap().clone();
    for (i, c) in d.customers.iter().enumerate() {
        let r = g.dispatch("handover", &json!({"customer": i, "item": c.item})).unwrap();
        assert_eq!(r["right"], true);
    }
    let left: Vec<f64> = d.customers.iter().map(|c| c.patience / 2.0).collect();
    g.dispatch("finish", &json!({"result": {"patience_left": left}})).unwrap()
}

#[test]
fn a_good_day_pays_and_moves_on() {
    let mut g = game();
    g.dispatch("start", &json!({"mode": "story"})).unwrap();
    let r = serve_all(&mut g);
    assert_eq!(r["perfect"], true);
    assert_eq!(r["passed"], true);
    assert!(r["coins"].as_u64().unwrap() > 50);
    assert!(r["story"].is_object());
    assert_eq!(g.save.day, 2);
    assert!(g.take_dirty());
}

#[test]
fn wrong_items_cost_patience_and_a_poor_day_repeats() {
    let mut g = game();
    g.dispatch("start", &json!({"mode": "story"})).unwrap();
    let d = g.day.as_ref().unwrap().clone();
    let wrong_item = d.items.iter().find(|i| i.id != d.customers[0].item).unwrap().id;
    let r = g.dispatch("handover", &json!({"customer": 0, "item": wrong_item})).unwrap();
    assert_eq!(r["right"], false);
    assert!(r["patienceCost"].as_f64().unwrap() > 0.0);
    // nobody else served
    let r = g.dispatch("finish", &json!({"result": {"patience_left": []}})).unwrap();
    assert_eq!(r["passed"], false);
    assert_eq!(g.save.day, 1);
}

#[test]
fn questions_are_limited() {
    let mut g = game();
    g.dispatch("start", &json!({"mode": "story"})).unwrap();
    let a = g.dispatch("ask", &json!({"customer": 0})).unwrap();
    assert!(!a["clue"].as_str().unwrap().is_empty());
    assert!(g.dispatch("ask", &json!({"customer": 0})).is_err());
    assert!(g.dispatch("ask", &json!({"customer": 1})).is_err(), "one question a day to start with");
    // a rewarded ad banks three for tomorrow
    serve_all(&mut g);
    g.dispatch("extra_clues", &json!({})).unwrap();
    assert!(g.dispatch("extra_clues", &json!({})).is_err());
    let d = g.dispatch("start", &json!({"mode": "story"})).unwrap();
    assert_eq!(d["questions"], 4);
}

#[test]
fn upgrades_and_daily() {
    let mut g = game();
    g.save.coins = 2000;
    g.dispatch("upgrade", &json!({"id": "lamp"})).unwrap();
    g.dispatch("upgrade", &json!({"id": "cards"})).unwrap();
    assert!(g.dispatch("upgrade", &json!({"id": "cards"})).is_err());
    assert_eq!(g.save.coins, 2000 - 150 - 250);
    let d = g.dispatch("start", &json!({"mode": "story"})).unwrap();
    assert_eq!(d["filter"], true);
    g.dispatch("start", &json!({"mode": "daily", "date": "2026-12-25"})).unwrap();
    let r = serve_all(&mut g);
    assert!(r["daily"]["score"].as_u64().unwrap() > 0);
    assert!(g.dispatch("start", &json!({"mode": "daily", "date": "2026-12-25"})).is_err());
    assert!(g.dispatch("start", &json!({"mode": "daily", "date": "2026-12-26"})).is_ok());
}

#[test]
fn save_round_trips() {
    let mut g = game();
    g.save.coins = 77;
    g.save.stories = vec![0, 1];
    let h = Game::load(Some(&g.to_json()));
    assert_eq!(h.save.coins, 77);
    assert_eq!(h.save.stories.len(), 2);
    assert_eq!(Game::load(Some("{bad")).save.day, 1);
}
