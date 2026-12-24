//! The things people lose, the people who lose them, and what happens when they get them back.

pub struct Category {
    pub name: &'static str,
    pub kinds: &'static [&'static str],
    pub details: &'static [&'static str],
}

pub const CATEGORIES: &[Category] = &[
    Category {
        name: "umbrella",
        kinds: &["compact umbrella", "golf umbrella", "walking umbrella", "folding umbrella"],
        details: &["wooden duck handle", "hooked handle", "silver tip", "broken spoke", "name tag"],
    },
    Category {
        name: "bag",
        kinds: &["rucksack", "tote bag", "briefcase", "handbag", "satchel"],
        details: &["keyring bear", "red ribbon", "badge from Goa", "broken zip", "luggage tag"],
    },
    Category {
        name: "hat",
        kinds: &["cap", "beret", "sun hat", "woolly hat", "fedora"],
        details: &["pompom", "feather", "tin badge", "stitched initial", "chin strap"],
    },
    Category {
        name: "toy",
        kinds: &["teddy bear", "toy train", "rag doll", "toy rabbit", "toy dinosaur"],
        details: &["bow tie", "missing eye", "knitted scarf", "button nose", "name sewn on"],
    },
    Category {
        name: "book",
        kinds: &["novel", "diary", "cookbook", "comic", "atlas"],
        details: &["ribbon bookmark", "coffee stain", "sticker on the cover", "name inside", "torn corner"],
    },
];

pub const COLORS: &[(&str, &str)] = &[
    ("navy", "#1E3A6E"),
    ("red", "#C0392B"),
    ("green", "#2E7D4F"),
    ("yellow", "#E3B23C"),
    ("black", "#2B2B2B"),
    ("brown", "#7A4E2D"),
    ("pink", "#E58FB0"),
    ("purple", "#6B4FA0"),
    ("grey", "#8A8F98"),
    ("orange", "#E07B39"),
    ("teal", "#1F8A84"),
    ("white", "#EDEAE2"),
];

pub const TRAINS: &[&str] = &["7:40", "8:15", "8:50", "9:05", "12:20", "17:35", "18:10", "18:45"];

/// Name and a look (avatar style 0..7).
pub const PEOPLE: &[(&str, u8)] = &[
    ("Mrs Okafor", 0), ("Mr Tanaka", 1), ("Priya", 2), ("Tom", 3), ("Mrs Lindqvist", 4), ("Mr Haddad", 5),
    ("Aiko", 6), ("Joe", 7), ("Mrs Novak", 0), ("Dev", 1), ("Grandpa Ruiz", 5), ("Ella", 2), ("Mr Mensah", 3),
    ("Sofia", 6), ("Mrs Kaur", 4), ("Ben", 7), ("Lina", 2), ("Mr O'Brien", 1), ("Yuki", 6), ("Omar", 3),
];

pub const OPENERS: &[&str] = &["I left", "I think I left", "I've lost", "Hello! I left", "Sorry to bother you, I lost", "Excuse me, I left"];

/// A story found on each good day: what happened after someone got their thing back.
pub const STORIES: &[(&str, &str)] = &[
    ("Barnaby went home", "The teddy from Tuesday's 5:30 was claimed by a very relieved family. Barnaby has been to every birthday since 1998."),
    ("The wedding speech", "Mr Haddad's diary had his best-man speech in it. The wedding is on Saturday. He hugged the counter."),
    ("Grandma's recipes", "A cookbook with forty years of handwritten notes in the margins went back to its family today."),
    ("Exam day", "Priya got her rucksack back an hour before her final exam. Her notes were inside."),
    ("The lucky hat", "A fisherman's woolly hat, worn on every trip for thirty years, is going fishing again."),
    ("A long way home", "A toy train lost in March was claimed by a boy who drew a thank-you card for the desk."),
    ("Rainy Monday", "Seven umbrellas went home in one wet morning. The desk was briefly a dry place."),
    ("Love letters", "A satchel full of old letters went back to the woman who wrote them, and to the man who kept them."),
    ("The atlas", "A retired captain's atlas, with every voyage pencilled in, is back on his shelf."),
    ("First day", "A new teacher got her tote bag back just in time. Her class never knew."),
    ("Twins", "Two identical rabbits, one with a missing eye. The twins knew exactly which was whose."),
    ("Odd socks", "Someone came for a hat and left a pair of hand-knitted socks for the desk. They fit."),
    ("Comics", "A comic collection from 1974 went back to its owner, now a grandfather, who read one at the counter."),
    ("The briefcase", "The contract inside was worth a lot of money. The owner bought the whole desk lunch."),
    ("Small things", "A child's rag doll with her name sewn on. Small things are never small to the people who lose them."),
    ("Thank-you cake", "Mrs Novak came back with a lemon cake for whoever found her handbag. It was very good."),
    ("Second chances", "A man who'd lost his father's fedora twice got it back twice. He now wears a chin strap."),
    ("The novel", "A writer's only copy of her novel, left on the 18:10, is back with her. It comes out next spring."),
    ("Postcards", "Postcards keep arriving from people you've helped. The noticeboard is full."),
    ("Forty years", "The old desk clerk visited. She says you're the best since her."),
];
