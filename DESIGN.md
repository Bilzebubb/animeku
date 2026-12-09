---
name: WiBilzebub
description: Anime streaming app drawn as a night railway board; a series is a train line, episodes are numbered stations.
colors:
  vermilion: "#ff5a36"
  vermilion-hover: "#ff7656"
  vermilion-soft: "#ff5a3624"
  on-vermilion: "#0d1117"
  ground: "#0d1117"
  rail: "#090c11"
  panel: "#151b25"
  raised: "#1d2531"
  raised-hover: "#263040"
  line: "#222b38"
  line-strong: "#2f3a4a"
  ink: "#e8eef5"
  muted: "#94a1b2"
  faint: "#77838f"
  danger: "#ff7b72"
  danger-soft: "#ff7b7218"
  success: "#4fd18b"
  day-senin: "#38b6ff"
  day-selasa: "#9bd13c"
  day-rabu: "#22c3b0"
  day-kamis: "#a58bff"
  day-jumat: "#3ccf7a"
  day-sabtu: "#f7c531"
  day-minggu: "#ff6b9a"
typography:
  headline:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  display:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.25
  continue-title:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 700
    lineHeight: 1.375
  card-title:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
  nav-label:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: 1.2
  station-number:
    fontFamily: "Barlow, system-ui, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    fontFeature: "tnum"
rounded:
  tag: "6px"
  sm: "8px"
  chip: "9px"
  md: "10px"
  card: "12px"
  panel: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  section: "48px"
components:
  button-primary:
    backgroundColor: "{colors.vermilion}"
    textColor: "{colors.on-vermilion}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.vermilion-hover}"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "{colors.raised-hover}"
  button-ghost:
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  button-danger:
    textColor: "{colors.danger}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "40px"
  chip:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.muted}"
    rounded: "{rounded.chip}"
    padding: "0 14px"
    height: "36px"
  chip-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
  panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
  input-search:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "44px"
  station-tile:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    typography: "{typography.station-number}"
    rounded: "{rounded.md}"
    height: "48px"
  station-tile-watched:
    backgroundColor: "{colors.vermilion-soft}"
    textColor: "{colors.vermilion}"
  station-tile-current:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
  nav-item-active:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "44px"
---

# Design System: WiBilzebub

## Overview

**Creative North Star: "The Night Station Board"**

The app reads like the departure board and line map of a Japanese railway at night. Every series is a train line; every episode is a numbered station on it. The ground is a blue-black board, panels sit one step lighter, and hairlines separate rather than shadows. Colour works as a line code, the way railway lines do: one vermilion main line carries action, the current station and progress, and seven day colours code the release schedule. Everything else is ink on dark.

Density is that of a familiar anime catalogue (poster grids, a continue-watching row, tabs), because the app must feel like the category the person already knows. The railway language lives in the places where position matters: station markers on the route line, the episode grid as station tiles, tabular numbers wherever a count or time appears. Posters supply all the colour imagery; the chrome itself stays quiet so the artwork carries the page.

The direction rejects the category default: a wall of grey posters with a single violet accent on everything.

**Key Characteristics:**
- Blue-black, flat, tonal layering (ground, panel, raised) with hairline borders.
- Vermilion is a function, not decoration: action, current station, progress.
- Rounded-square station markers with bold tabular Barlow numbers.
- Episode status is read from shape (outlined, filled, ringed), not colour alone.
- Day-of-week line colours appear only as small square swatches.

## Colors

A dark railway-board neutral set with one vermilion main line and a seven-colour day code.

### Primary
- **Main-Line Vermilion** (vermilion): the only action colour. Primary buttons ("Lanjut Ep N", "Tonton"), the current station's border and ring, the progress fill on the route line and bars, the active nav icon, the update count badge, focus outlines and text selection. Hover lifts it to **Vermilion Glow** (vermilion-hover). **Vermilion Wash** (vermilion-soft, 14% alpha) fills watched station tiles and the active mobile nav pill.
- **Board Black on Vermilion** (on-vermilion): text on vermilion fills; it is the ground colour, so vermilion buttons read as cut-outs of the board.

### Secondary
- **Day Line Colours** (day-senin through day-minggu): Monday sky blue, Tuesday lime, Wednesday teal, Thursday lavender, Friday green, Saturday amber, Sunday pink. They code the release day in the schedule and on anime cards, always as an 8-10px rounded square swatch beside text, never as fills, text colour or button colour. Unknown days ("Random") get no swatch.

### Neutral
- **Night Board** (ground): page background; also the inner fill of the current station marker.
- **Rail Shadow** (rail): sidebar, mobile header and bottom bar, one step darker than the page so the chrome recedes.
- **Panel Slate** (panel): cards, lists, chips, inputs, unwatched station tiles, dialogs.
- **Raised Slate** (raised, hover raised-hover): secondary buttons, active nav item, previous station markers, poster placeholder.
- **Hairline** (line) and **Strong Hairline** (line-strong): borders and dividers; line-strong is also the unlit route track and the secondary button border.
- **Board Ink** (ink): primary text, and the pressed chip fill.
- **Muted Ink** (muted): secondary text, metadata, ghost buttons, inactive nav.
- **Faint Ink** (faint): tertiary text (timestamps, hints, version), inactive mobile nav labels.
- **Signal Red** (danger, soft danger-soft): destructive actions and error states only. **Signal Green** (success): confirmation text in Settings only.

### Named Rules
**The Main Line Rule.** Vermilion marks exactly three things: what to press next, where you are, and how far you have come. Previous stations on the route line are neutral (raised fill, muted number) because their watch status is not known there. The next station appears only when that episode is out and unwatched (the watch page's next episode, or a favorite with new episodes on the continue card): a dashed vermilion outline, the "new" rung of the status ladder, after the progress track. The poster EP tag is neutral ink, not vermilion.

**The Swatch Rule.** Day colours appear only as small rounded squares next to a day name. They never tint text, buttons or surfaces.

## Typography

**Display Font:** Barlow (with system-ui, Segoe UI, sans-serif), self-hosted at weights 400-800.
**Body Font:** Barlow, same stack.

**Character:** One slightly condensed grotesque, the kind used on transit signage: firm at bold weights for numbers and titles, quiet at regular weight for metadata. The body base is 15px.

### Hierarchy
- **Headline** (700, 28px, 1.25, -0.01em, balanced wrap): page titles.
- **Title** (700, 20px, 1.25): section titles ("Lanjutkan menonton", "Sedang tayang"); continue cards use 17px bold.
- **Card Title** (600, 15px, 1.375, two-line clamp): poster card titles; turn vermilion on hover.
- **Body** (400, 15px): running text, synopsis, buttons at 600.
- **Label** (500, 13px): metadata lines, hints, timestamps; 11px semibold for mobile nav labels.
- **Station Number** (700, 13-16px, tabular figures): episode tiles (16px), route markers (13px), EP tags and badges (12px).

### Named Rules
**The Tabular Rule.** Every episode number, count, time and version uses tabular figures, so numbers line up like a timetable.

**The No-Caps Rule.** Text stays in sentence case. There are no uppercase labels, eyebrows or letter-spaced kickers; "EP" on the poster tag is the single abbreviation.

## Layout

App shell: on `md` (768px) and up, a fixed 240px sidebar on the left and a scrollable main column; below `md` the sidebar is replaced by a top header (brand + Settings) and a four-item bottom bar (Beranda, Jadwal, Riwayat, Favorit), both respecting safe-area insets. Main content is centred to max 1920px (posters grow to 188px minimum from `2xl`; detail backdrops bleed to the full main column) with side padding 16px (mobile), 32px (md) and 40px (lg); pages stack sections 48px apart.

Spacing runs on a 4px rhythm (4, 8, 16, 24, 32, 48). Poster grids auto-fill columns of minimum 150px (168px from md) with 16px (20px from md) column gaps and 24px row gaps, so the grid adds whole columns rather than stretching. Continue-watching cards scroll horizontally with snap on phones (85% width) and become a 2-column grid from `lg`, 3 from `2xl`. Option rows (tabs, filters, servers) scroll sideways on phones and wrap on wide screens. Episode tiles auto-fill 64px-minimum columns with 8px gaps.

## Elevation & Depth

Flat by default. Depth comes from tonal steps (rail, ground, panel, raised) and 1px hairlines. Shadows are used only where an object physically lifts off the board: poster hover, the detail-page poster, small overlays on posters, and modal dialogs.

### Shadow Vocabulary
- **Poster lift** (`0 12px 28px rgb(0 0 0 / 0.5)` with `translateY(-4px)`): poster card on hover, 200ms ease-out.
- **Hero poster** (`0 16px 40px rgb(0 0 0 / 0.55)`): the large poster on anime and movie detail pages.
- **Tag float** (`0 2px 8px rgb(0 0 0 / 0.45)`): EP tag and badges laid over poster art, for legibility.
- **Dialog** (`0 24px 60px rgb(0 0 0 / 0.6)`, backdrop black 70%): the episode mark-watched menu.

### Named Rules
**The Flat Board Rule.** Panels, buttons, chips and nav never carry shadows; they separate by tone and hairline.

## Shapes

Rounded squares throughout, never pills except the mobile nav indicator and thin progress tracks. Radius grows with object size: 6px for tags and route markers, 8px for small buttons, list thumbnails and the brand mark, 9-10px for chips, buttons, inputs, nav items and station tiles, 12px for poster cards, 16px for panels, dialogs and the player frame. Day swatches are 8-10px squares with a 3px radius, echoing the station marker. Posters carry a 6-8% white inset ring so dark artwork keeps an edge against the board.

## Components

### Buttons
Firm, signage-like, 600 weight.
- **Shape:** gently rounded (10px), 40px tall, 16px side padding; small size 32px tall, 8px radius, 14px text.
- **Primary:** vermilion fill, board-black text; hover vermilion-hover. Used once per context for the next action.
- **Secondary:** raised fill, strong hairline border, ink text; hover raised-hover.
- **Ghost:** no fill, muted text; hover raised fill and ink text.
- **Danger:** outlined in danger at 50% alpha, danger text, filled with danger-soft only on hover. Destructive actions are separated from others by space.
- **Focus:** 2px vermilion outline at 2px offset (global). Disabled at 45% opacity.

### Chips
- **Style:** 36px tall, 9px radius, panel fill, hairline border, muted 14px medium text; hover strong border and ink text.
- **State:** pressed or checked inverts to an ink fill with ground text. Used for tabs, day filters, episode ranges and server choice. Vermilion is never the chip selection colour.

### Cards / Containers
- **Poster card:** 3:4 poster at 12px radius, neutral EP tag top-left (ink "EP" block joined to a dark number block), optional vermilion badge top-right; title below, then a muted metadata line led by the day swatch.
- **Panel:** 16px radius, panel fill, hairline border, no shadow; lists inside divide with hairlines.
- **Schedule line map:** the selected day is one line in its day colour: a header row "Rabu, 9 Desember · N judul", then a vertical 4px track through 16px rounded-square stations (outlined; filled with a vermilion ring when the user is watching that series), each with a 48×64 poster, title, and "Ep N · Skor X · genres". A dashed vermilion "Ep N baru" tag marks a watched series whose latest episode is newer.
- **Continue card:** panel with the poster flush left, title, "Episode N · sisa M menit", the route line, a status line bottom left on sm+ ("Ep N+1 sudah keluar" in vermilion when the next episode is out and unwatched, else "Ditonton … lalu"), and a small primary button bottom right: "Lanjut Ep N", or "Tonton Ep N+1" once the current episode has under 90 s left. The next episode comes from the cached anime detail (one request per card, shared with the anime page). Motion: the route line's progress fill grows from its station on mount (700 ms, expo ease-out; off under reduced motion), the one authored motion in the app.

### Inputs / Fields
- **Search:** 44px tall, 10px radius, panel fill, strong hairline border, leading icon, vermilion caret; hover border goes faint, focus border goes vermilion (no glow). The native clear button is masked in muted.

### Navigation
- **Sidebar:** rail background, brand mark (a vermilion "W" station marker, 32px, 8px radius) with the name in 800 weight; items 44px tall, 10px radius, muted text; active item raised fill, ink text and a vermilion, heavier-stroke icon. Version in faint at the foot.
- **Mobile:** bottom bar of four items with 21px icons over 11px labels; active item gets a vermilion-wash pill behind the icon. The favorites update count is a small vermilion badge in both.

### Route Line (signature)
A horizontal track of station markers: up to two previous stations (raised fill, strong hairline, muted number), then the current station (2px vermilion border, ground fill, ink number, 3px vermilion ring at 25%), joined by 4px strong-hairline track segments; the remaining track shows progress inside the current episode as a vermilion fill. Used on continue-watching cards.

### Station Tiles (signature)
The episode list: 48px tiles of bold tabular numbers in a 64px-minimum grid, grouped in ranges of 50 via chips. Status ladder by shape: unwatched is outlined (panel fill, hairline); watched is filled (vermilion wash, vermilion number, small check top-right); current is ringed (same treatment as the current route station). Long-press or right-click opens a dialog to mark watched.

## Do's and Don'ts

### Do:
- **Do** reserve vermilion for the next action, the current station and progress (The Main Line Rule).
- **Do** show episode status by shape: outlined, filled, ringed.
- **Do** set every number in Barlow with tabular figures.
- **Do** separate surfaces by tone (rail, ground, panel, raised) and 1px hairlines.
- **Do** mark selected chips by inverting to ink, not by colour.
- **Do** use day colours only as small rounded-square swatches beside the day name.
- **Do** use the shared tokens and classes in `src/index.css` instead of raw colours.

### Don't:
- **Don't** colour previous route stations or the poster EP tag vermilion; their status is unknown or neutral there.
- **Don't** add shadows to panels, buttons, chips or navigation.
- **Don't** use uppercase eyebrows, kickers or letter-spaced labels.
- **Don't** use pills for buttons or chips; the shape language is rounded squares.
- **Don't** fill a destructive button until hover or focus.
- **Don't** introduce a second accent hue; the category's grey wall with a single violet accent is the rejected look.
