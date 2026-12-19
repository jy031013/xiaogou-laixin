import Foundation

/// v0.12 clip pools of the personal tools (user-picked 2026-10-04, design/review/2026-10-04-tools-weather): which
/// named clip the pet plays for a water / stand reminder, the pomodoro's focus loop and its break / done cheer.
/// The names are clip names of the outfit (assets/reactions.json `remind_water` / `remind_stand` / `focus` build
/// the extra ones; the break clips are the default outfits' own celebrate / happy / clap / eat clips). An outfit that
/// lacks a clip simply skips it (the caller filters by what the pet has).
/// Every clip named here is drawn in the character's default look (lace / classic), or hides the clothes behind a
/// prop: the picks in a bucket hat, a hood, a backpack or overalls were taken out (tasks/lessons.md, 2026-12-01).
public enum ToolClips {
    public enum Kind: String, Sendable, CaseIterable { case water, stand, focus, breakTime, eyedrops }

    public static func pool(_ kind: Kind, for character: Role) -> [String] {
        switch (kind, character) {
        case (.water, .lulu): return ["dog_morning-drink"]
        case (.water, .lumei): return ["dog_send"]
        case (.stand, .lulu): return ["dog_good"]
        case (.stand, .lumei): return ["dog_usageOver3Hours"]
        case (.focus, .lulu): return []
        case (.focus, .lumei): return ["dog_morning-reading"]
        case (.breakTime, .lulu): return ["dog_good", "dog_music"]
        case (.breakTime, .lumei): return ["dog_jump", "dog_music-dance"]
        case (.eyedrops, _): return []
        }
    }

    /// A random clip of the pool that `has` accepts, never `last` again when there is a choice; nil = none usable.
    public static func pick<G: RandomNumberGenerator>(_ kind: Kind, for character: Role, last: String?,
                                                       has: (String) -> Bool, using rng: inout G) -> String? {
        PoolPick.pick(pool(kind, for: character).filter(has), last: last, using: &rng)
    }
}
