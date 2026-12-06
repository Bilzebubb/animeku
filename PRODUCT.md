# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

One Tauri 2 webview UI shipped to Windows, Linux, macOS, Android and iOS. It keeps its own design language on every OS and adapts by screen size and input (mouse/keyboard on desktop, touch on mobile), not by OS-native styling.

## Users

Right now: the developer, watching anime personally. Later, if building and running it stays free, it will be released as free, open-source software on GitHub for Indonesian-speaking anime fans.

## Product Purpose

An anime streaming app in the spirit of Bstation or Crunchyroll: browse, watch episodes with Indonesian subtitles inside the app, and keep track of what you've watched. Success means watching through Animeku is easier and more pleasant than using the source websites.

## Positioning

Animeku gathers several Indonesian fansub sources into one clean, ad-free app on every device. It needs no account, keeps all user data on the device, and lets the user move that data to another device through a backup file.

## Operating Context

- Content comes from scraping Indonesian anime sites through the logic of [wajik-anime-api](https://github.com/wajik45/wajik-anime-api) (MIT, Express + node-html-parser). Its sources are otakudesu, kuramanime, oploverz and samehadaku; the source site domains change often.
- Scraping runs inside the app (no server, nothing to host). Each source's domain is a constant plus an entry in the Tauri HTTP allow-list, so a domain change currently needs an app update.
- Playback: the API returns embed player URLs (iframes from third-party hosts), not direct video files. In-app watching means embedding those players.
- Use is leisure viewing: on a laptop or desktop, and on a phone or tablet.

## Capabilities and Constraints

- Built: Discover (ongoing anime, paginated).
- Planned: Home, anime detail, episode player with server/quality choice, Release Schedule, Watch History, Favorites, Settings, About. The API also offers search, genres, completed lists and batch downloads.
- No accounts. History, favorites and progress are stored locally. Backup and restore happen through an export/import file so data can move between devices.
- Multiple sources, chosen by the API's `/{source}/...` path.
- Open decision: whether and when it goes open source, which depends on it staying free.
- Known risk: the embedded third-party players may carry their own ads and popups, which works against the ad-free principle.
- Known risk: iOS has no App Store path for this kind of app; iOS builds need a Mac and sideloading.

## Brand Commitments

- Name: Animeku.
- UI text is in Indonesian.

## Evidence on Hand

No users, testimonials, metrics or press yet. Do not invent any. Posters and metadata come from the sources at runtime; the repo holds no original content assets.

## Product Principles

- Watching comes first: the shortest path from opening the app to playing the next episode wins.
- Clean by default: never bring back the ads, popups and clutter of the source sites.
- No account, your data: everything stays on the device, and the user owns the backup file.
- Source-agnostic: a source breaking or moving domains must not break the app.
- Same app everywhere: one UI that works for both mouse and touch.
