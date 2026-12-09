# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

One Tauri 2 webview UI shipped to Windows, Linux, macOS, Android and iOS. It keeps its own design language on every OS and adapts by screen size and input (mouse/keyboard on desktop, touch on mobile), not by OS-native styling.

## Users

Right now: the developer, watching anime personally, on a phone and on a laptop/PC about equally. Later, once it is mature and if building and running it stays free, it will be released as free, open-source software on GitHub for Indonesian-speaking anime fans. No public release for now.

## Product Purpose

An anime streaming app in the spirit of Bstation or Crunchyroll: browse, watch episodes with Indonesian subtitles inside the app, and keep track of what you've watched. Success means watching through WiBilzebub is easier and more pleasant than using the source websites.

## Positioning

WiBilzebub gathers Indonesian fansub sources into one clean, ad-free app on every device. It needs no account, keeps all user data on the device, and lets the user move that data to another device through a backup file.

## Operating Context

- Content is scraped inside the app (no server, nothing to host), with parsing logic ported from [wajik-anime-api](https://github.com/wajik45/wajik-anime-api) (MIT). Main source: otakudesu. Backup source and movies: oploverz. Search also asks Kitsu (public anime/manga database) for official English/Japanese/romaji titles, so typos and other-language titles still find the show. Manga, manhwa and manhua: Komiku (scraping approach after [manga-api](https://github.com/febryardiansyah/manga-api), MIT).
- Source domains change often. The current domain of each source comes from `sources.json` in the public GitHub repo, so a domain move needs no app update.
- Playback: some servers resolve to a direct MP4 played in the app's own video player (resume, progress, autoplay next); the rest are third-party embed players in a sandboxed iframe.
- Use is leisure viewing, about equally on a phone (touch, portrait while browsing, landscape while watching) and on a laptop/PC (mouse and keyboard).

## Capabilities and Constraints

- Built: Home (search, continue watching, top 10 by score, browse by genre and ongoing/completed/movies), release schedule, anime detail with episode list and related anime, watch page with server choice and a backup source, movie page, watch history, favorites with new-episode badges and system notifications (native background worker on Android), manga reading (Komiku lists and search, manga detail with chapter list, vertical reader with reading history), settings (preferred video quality, backup/restore, app updates).
- No accounts. History, favorites, watched episodes and playback progress are stored locally. Backup and restore happen through an export/import file; import merges, never replaces.
- Progress is saved only in the app's own player; embedded players don't expose playback position.
- Open decision: whether and when it goes open source, which depends on it staying free.
- Known risk: embedded third-party players may carry their own ads; the sandbox blocks popups and navigation but not ads inside the player.
- Known risk: iOS has no App Store path for this kind of app; iOS builds need a Mac and sideloading.

## Brand Commitments

- Name: WiBilzebub. "Animeku" survives only as the code name and in identifiers that must not change (changing them loses users' local data).
- UI text is in Indonesian.
- Visual design is deferred until all systems work; the user named the Wibuku app as the reference for it.

## Evidence on Hand

No users, testimonials, metrics or press yet. Do not invent any. Posters and metadata come from the sources at runtime; the repo holds no original content assets besides the app icon (`src-tauri/icons/app-icon.svg`).

## Product Principles

- Watching comes first: the shortest path from opening the app to playing the next episode wins.
- Clean by default: never bring back the ads, popups and clutter of the source sites.
- No account, your data: everything stays on the device, and the user owns the backup file.
- Source-agnostic: a source breaking or moving domains must not break the app.
- Same app everywhere: one UI that works equally well with touch and with mouse/keyboard.
