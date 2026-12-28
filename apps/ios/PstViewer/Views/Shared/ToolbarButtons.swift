import SwiftUI

/// Closes a sheet. With a symbol where the system uses one, so that the button
/// moves to the side with the other controls on an iPhone Duo.
struct CloseButton: View {
    let action: () -> Void

    var body: some View {
        if #available(iOS 26.0, *) {
            Button("Close", systemImage: "xmark", role: .close, action: action)
                .keyboardShortcut(.cancelAction)
        } else {
            Button("Close", action: action)
                .keyboardShortcut(.cancelAction)
        }
    }
}

/// Finishes a sheet whose changes already apply, see `CloseButton`.
struct DoneButton: View {
    let action: () -> Void

    var body: some View {
        if #available(iOS 26.0, *) {
            Button("Done", systemImage: "checkmark", role: .confirm, action: action)
                .keyboardShortcut(.cancelAction)
        } else {
            Button("Done", action: action)
                .keyboardShortcut(.cancelAction)
        }
    }
}

extension ToolbarContent {
    /// Moves to the overflow menu last when space runs out.
    @ToolbarContentBuilder func keptVisible() -> some ToolbarContent {
        if #available(iOS 27.0, *) {
            visibilityPriority(.high)
        } else {
            self
        }
    }

    /// For controls that draw a capsule of their own, such as a segmented picker.
    @ToolbarContentBuilder func withoutSharedGlass() -> some ToolbarContent {
        if #available(iOS 26.0, *) {
            sharedBackgroundVisibility(.hidden)
        } else {
            self
        }
    }
}

extension GeometryProxy {
    /// The fold of a partially open iPhone Duo between the left and the right half.
    var verticalFold: CGRect? {
        guard #available(iOS 27.1, *) else { return nil }
        return reservedRegions(kind: .division).map(\.frame).first { $0.height > $0.width }
    }
}
