import Foundation

/// Decides when to ask for an App Store rating.
///
/// Only after the app has proven itself (several archives opened over a few
/// days), at most once per version, and only on the start screen, where no
/// mail is being read. The system shows the dialog at most three times a year
/// and may skip it. Nothing leaves the device: the counters are user defaults.
@MainActor
enum ReviewPrompt {
    static let requiredArchives = 3
    static let requiredDays = 3
    /// How long the start screen must be left alone before asking.
    static let calmPeriod = Duration.seconds(2)

    enum Key {
        static let firstUse = "review.firstUse"
        static let openedArchives = "review.openedArchives"
        static let askedVersion = "review.askedVersion"
    }

    static func archiveDidOpen(defaults: UserDefaults = .standard) {
        defaults.set(defaults.integer(forKey: Key.openedArchives) + 1, forKey: Key.openedArchives)
    }

    /// Whether to ask now. Records the first use on the first call.
    static func isDue(now: Date = .now, defaults: UserDefaults = .standard, version: String = currentVersion) -> Bool {
        if defaults.object(forKey: Key.firstUse) == nil {
            defaults.set(now.timeIntervalSince1970, forKey: Key.firstUse)
        }
        let days = (now.timeIntervalSince1970 - defaults.double(forKey: Key.firstUse)) / 86_400
        return days >= Double(requiredDays)
            && defaults.integer(forKey: Key.openedArchives) >= requiredArchives
            && defaults.string(forKey: Key.askedVersion) != version
    }

    static func didAsk(defaults: UserDefaults = .standard, version: String = currentVersion) {
        defaults.set(version, forKey: Key.askedVersion)
    }

    static var currentVersion: String {
        Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? ""
    }
}
