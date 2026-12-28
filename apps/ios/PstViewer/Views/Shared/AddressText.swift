import SwiftUI

extension View {
    /// Keeps the system from hyphenating mail addresses: "nord-wind.de" would read
    /// as a different address than "nordwind.de".
    func withoutHyphenation() -> some View {
        typesettingLanguage(.explicit(Locale.Language(identifier: "zxx")))
    }
}
