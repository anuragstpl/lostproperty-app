# Lost Property

A deduction game for Android and iOS. You run the lost-and-found desk at a busy railway
station. One by one, people come to the counter and describe what they lost: "I left my
umbrella on the 8:15. It's blue... no, navy. It has a wooden duck handle." Find it on the
shelves, among dozens of near-identical umbrellas, bags, hats, toys and books, before their
patience runs out. Read the tags, ask one good question, hand over the right thing. Good
days turn up little stories about what happened next; thank-you tips buy a brighter lamp,
a pot of tea and filing cards for the desk. There's a daily mystery case, the same for
every player.

Free, with ads from Google AdMob: a banner on menu screens only (never at the desk), an
optional video for three extra questions, and an occasional full-screen ad between days
(never in the first three, at most every third).

Built with [Tauri 2](https://tauri.app): a Rust core shared by Android and iOS, and an
HTML/TypeScript interface.

## Layout

| Path | What |
| --- | --- |
| `crates/lostproperty-core` | Shelves, people and their clues (always enough to tell their item apart), the desk's rules, scoring, progress (with tests) |
| `src-tauri` | One `core` command into the Rust rules, and the progress file |
| `src/screens.ts`, `src/art.ts` | Title, desk, end of day, supplies, stories; drawings of every kind of item and of the people |
| `src/kit` | Shared game kit: ads (banner, rewarded, interstitial pacing), sound, screens, loop |
| `plugins/mobilekit` | Native side (Kotlin/Swift): AdMob, safe-area insets, system bars, rating prompt |
| `scripts/smoke` | Emulator smoke test and store screenshot run |

## Build

```sh
npm ci
cargo test --manifest-path crates/lostproperty-core/Cargo.toml
npm run tauri android build -- --debug --apk --target aarch64
```

## Privacy

See [PRIVACY.md](PRIVACY.md). No account, no permissions; progress stays on the phone.
