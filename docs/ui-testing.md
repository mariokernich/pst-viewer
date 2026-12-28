# Testing the interface

Every visible change is checked on every screen it touches before it is merged: in the app, the desktop app and the website alike. The check has five parts and none replaces another. "Looks fine" is not a result: write into the pull request what was checked (surface, sizes, languages, data) and what was found and fixed.

Use the fictional demo data only, never real mail.

## 1. Every size, theme and language

Look at each changed view in light and dark, in German and in English (German is usually the longer one), at these sizes:

| Surface | Sizes |
|---|---|
| iPhone | the smallest and the largest supported phone (iPhone SE and a Pro Max), upright and on its side; standard text and the largest accessibility text |
| iPhone Duo | closed, half open and open, upright and on its side (see below) |
| iPad | the smallest and the largest iPad, upright and on its side, and a narrow window |
| Android | a small and a large phone, upright and on its side, a tablet; both sides of 600 and 840 dp of width; font scale 100 % and 200 % |
| Desktop | 860 × 540 (the smallest window), 1280 × 720 at 200 % zoom, a laptop (1280 × 800), 2560 × 1440 |
| Website | 320, 360, 390, 768, 1024, 1280, 1440, 1920 and 2560 px, and both sides of each breakpoint |

The iPhone Duo follows Apple's [Designing for iPhone Duo](https://developer.apple.com/design/human-interface-guidelines/designing-for-iphone-duo) and [Preparing your app for iPhone Duo](https://developer.apple.com/documentation/technologyoverviews/preparing-your-app-for-iphone-duo):

- One layout for all poses: compact width on the outer display, regular width on the inner one. No sizes tied to a device and no maximum column widths, otherwise the split view cannot share the display evenly at the fold.
- Nothing important lies on the fold of the half-open device (`GeometryProxy.verticalFold`); folding moves as little as possible.
- Toolbar items have a title and a symbol, so that the system can place them on the side. Closing a sheet uses `CloseButton` or `DoneButton`.
- More actions belong into the system's overflow menu (`ToolbarOverflowMenu`); no other button shows the ellipsis. Buttons that are used all the time stay visible (`keptVisible()`).

Two scripts take the pictures and fail when something scrolls sideways or logs an error:

```bash
# Desktop: every view at one size, in one language and theme (after pnpm build)
node apps/desktop/scripts/screenshots.mjs shots de light demo/Demo-Postfach.mbox 860 540
# Website: the main pages from 320 to 2560 px (after pnpm --filter @pst-viewer/web build)
node apps/web/scripts/check-layout.mjs shots
```

The debug builds of the iPhone and Android apps open demo files and views through launch arguments, see [apps/ios/README.md](../apps/ios/README.md) and [apps/android/README.md](../apps/android/README.md).

## 2. Alignment and states

- What reads as one row shares one centre line or baseline, what reads as one column shares one edge, and repeated gaps are equal: measured, within 0.5 px on the web and the desktop.
- Hover, keyboard focus, pressed, selected and disabled each have a look of their own. Nothing moves or changes size when the state changes, and a focus ring is whole on all four sides.
- Controls are at least 44 × 44 pt (iOS) or 48 × 48 dp (Android) large where a finger presses them, and at least 24 × 24 px with a pointer. What counts is the area that reacts.
- Text has a contrast of at least 4.5:1, icons and lines that carry meaning 3:1.
- Every button that is only an icon has a name for VoiceOver, TalkBack and screen readers.

## 3. Try to break it

A view that fits tidy sample data has not been tested. The demo data generator writes five states:

```bash
tools/demo-data/make-demo-archive.py --lang de demo                # normal
tools/demo-data/make-demo-archive.py --lang de --data worst demo   # values that try to break the interface
tools/demo-data/make-demo-archive.py --lang de --data empty demo   # an empty mailbox
tools/demo-data/make-demo-archive.py --lang de --data one demo     # a single message
tools/demo-data/make-demo-archive.py --lang de --data many demo    # 20,000 messages in 200 folders
```

*worst* holds one attack per message: very long names with and without spaces, an empty subject, 40 recipients and 24 attachments, emoji joined from several characters, Japanese, Arabic and stacked accents, text that looks like code, odd white space, doubles, dates in 1970 and 2099, empty and damaged attachments, very wide pictures and tables, deep folders. A fault somebody finds adds its value there.

What has to hold:

1. Nothing scrolls sideways that is not meant to, nothing overlaps and nothing leaves the window.
2. The text from the mail gives way, ours does not: a label or a button of ours is never cut off or wrapped inside a word.
3. Subjects, names and addresses are shortened at the end, file names in the middle so that the extension stays. What is shortened can be read in full in the view that the row opens.
4. Numbers, sizes and dates are never shortened. `NaN`, `null` and `undefined` are never shown.
5. Text from the mail stands there exactly as sent: no markup is interpreted outside the reading view.

## 4. Walk through the flow

- **For the first time:** install, open the first file, find a message, save an attachment. Is it clear at every step what to do next?
- **Leave and come back:** close the app in the middle and open it again; move or delete the file and open it from the recent files.
- **Errors:** a damaged file, a password-protected attachment, no storage left, an index that is still being built. The message says what happened and what to do.

## 5. A second pair of eyes

Whoever built a screen sees what they meant to build. Someone who did not build it looks at screenshots of all changed views, in light and dark and in both languages, including the *worst* data. This can be a person or a model from another vendor:

```bash
node tools/ui-review.mjs --surface=iphone --what="What changed" shot-1.png shot-2.png
```

The script gives up to 12 pictures and this page to Gemini through [T3 Code](https://t3.codes) and prints its findings. Check each finding against the picture, the code or a measurement: fix what is right, say why the rest is left, and run it again after a fix. A picture shows no hover, no focus and no half pixel, so this replaces none of the other parts. A run that failed is reported as not reviewed.

The pictures are uploaded to the model's vendor, so the rule about demo data holds here above all.
