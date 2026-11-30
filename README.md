# Spire Folio

[![Spire Folio banner](assets/banner.jpg)](https://github.com/quality1441/spire-folio)

[![Slay the Spire 2](https://img.shields.io/badge/Slay%20the%20Spire%202-catalog-6e4b3a)](https://store.steampowered.com/app/2868840/Slay_the_Spire_2/)
[![Discord](https://img.shields.io/badge/Discord-join-5865F2?logo=discord&logoColor=white)](https://qaulity.s.gy/github)
[![Patreon](https://img.shields.io/badge/Patreon-support-F96854?logo=patreon&logoColor=white)](https://www.patreon.com/cw/Qaulity)

An archive of *Slay the Spire 2* cards, relics, and potions, one snapshot per stable build. Compare how art and text changed between versions, or pull a still for a stream or video.

[Slay the Spire 2](https://store.steampowered.com/app/2868840/Slay_the_Spire_2/) · [Card changes](https://quality1441.github.io/spire-folio/) · [Stream the Spire](https://github.com/quality1441/stream-the-spire) · [Discord](https://qaulity.s.gy/github) · [Patreon](https://www.patreon.com/cw/Qaulity)

## Features

- **A folder for each stable patch**, with the cards, relics, and potions from that build.
- **Side-by-side history**: diff folders, or read the card change list when text, cost, rarity, or type moves.
- **WebP art** for cards, potions, and relics, laid out by character and rarity. Images are reconstructed from the game for use in videos and streams.
- **`item-index.json`** in each version: name, description, rarity, energy cost, and image path.
- **A filterable change report** for the latest jump, with counts by hero.

[Stream the Spire](https://github.com/quality1441/stream-the-spire) can read a snapshot and hold a card, relic, or potion on screen after the pick, so viewers can read it once the run has moved on.

## Versions

| Folder | Notable | Card changes |
| --- | --- | --- |
| [v0.113.1](https://github.com/quality1441/spire-folio/tree/main/v0.113.1) | Adds the Fool, a new character | [Report](https://quality1441.github.io/spire-folio/) · [full diff](v0.113.1/README.md) (since v0.107.1) |
| [v0.107.1](https://github.com/quality1441/spire-folio/tree/main/v0.107.1) | | |
| [v0.103.3](https://github.com/quality1441/spire-folio/tree/main/v0.103.3) | | |
| [v0.103.2](https://github.com/quality1441/spire-folio/tree/main/v0.103.2) | | |

Notable calls out a milestone when the archive recorded one. Earlier folders are snapshots of the art and index. Change notes start at v0.113.1.

## Quick start

1. Open a version folder. The newest archive is [v0.113.1](https://github.com/quality1441/spire-folio/tree/main/v0.113.1).
2. Browse `cards/`, `potions/`, or `relics/` and compare that folder with an older snapshot.
3. Use `item-index.json` when you need the name, text, and file path together.
4. Read what changed in that folder's `README.md`, or in the [card changes report](https://quality1441.github.io/spire-folio/).
5. For a live overlay, point [Stream the Spire](https://github.com/quality1441/stream-the-spire) at the snapshot you want on screen.

## Catalog layout

```
v<game-version>/
  cards/
  potions/
  relics/
  item-index.json
  README.md          # present when a change page was written for that version
```

`item-index.json` is the file overlays and scripts should read. Image paths inside it are relative to that version folder.

## Documentation

- [Card changes, v0.107.1 to v0.113.1](https://quality1441.github.io/spire-folio/) (filter by hero, new, removed, or text)
- [v0.113.1 change list with card art](v0.113.1/README.md)
- Rebuild a version index after a new export: [`scripts/build-item-index.ps1`](scripts/build-item-index.ps1)

## Community

Suggestions are welcome. Collaborators are not being added right now.

[My Game My Life Productions](https://mygamemylifeproductions.com/) · [Discord](https://qaulity.s.gy/github) · [YouTube](https://www.youtube.com/channel/UCt54IF_LhyLHAQbf1pB2BSA) · [Patreon](https://www.patreon.com/cw/Qaulity)

## Roadmap

- A new top-level folder for each stable release, after the art and index are checked.

## Disclaimer

*Slay the Spire 2* and related marks belong to Mega Crit. This is a fan catalog and is not affiliated with or endorsed by Mega Crit. Use the art and data in line with the terms that apply to your videos, streams, and tools.
