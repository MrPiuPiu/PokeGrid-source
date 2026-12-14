<div align="center">

<img src="tray.png" width="72" alt="PokeGrid">

# PokeGrid

**Four Poke Idle World accounts in a single window.**

![Platform](https://img.shields.io/badge/Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-0078D6)
![Electron](https://img.shields.io/badge/Electron-43-47848F)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Português](README.md)

<img src="docs/modo-simples.png" width="880" alt="Simple Mode: panel with the numbers for all four accounts">

<sub>Simple Mode: hides the game and shows only the numbers. Each section can be moved and resized.</sub>

</div>

> This is the version that runs from source. There is no prebuilt executable to download: you get the code, look at what it does and run it yourself. That way you don't have to take my word for it.

> 🔰 **Never done this before?** There is a beginner-friendly walkthrough here: **[TUTORIAL.md](TUTORIAL.md)** (or the `COMO USAR.txt` file inside the folder).

> ### 🔒 Your login data stays on your computer only
> Username and password are encrypted on your own PC and never leave it. No server, no repository. All the code is here for you to check.

## What it is

Four accounts running at the same time, each in its own quadrant with a separate session. You save the login once and the app signs in by itself from then on. If the session drops in the middle of farming, it logs in again without you having to be around. It does not automate the game or touch the captcha, it only organizes the accounts you already have.

## How to run

You need to install Node.js once. After that it's quick.

**1. Install Node.js**  
Download the LTS version from [nodejs.org](https://nodejs.org) and install it (just next, next, finish).

**2. Download this code**  
Click the green **Code** button at the top, then **Download ZIP**. Extract the folder wherever you like. If you use Git, you can clone it:

```bash
git clone https://github.com/soufoka/PokeGrid-source.git
```

**3. Open the app**  
On Windows, double-click the **Abrir PokeGrid** (`.bat`) file inside the folder. The first time, it installs what it needs in a black window and opens the app; after that the window just flashes and the app opens right away. Want a shortcut? Right-click the file, then **Send to → Desktop (create shortcut)**.

You can also use **iniciar.bat**, but it keeps a black window open, and if you close that window the app closes with it.

On macOS or Linux, open a terminal in the folder and run:

```bash
bash iniciar.sh
```

Done. Sign in or create an account in each panel and, under **Trainers**, save the login. Next time it signs in by itself.

## Documentation

| | |
|---|---|
| **[Manual](MANUAL.md)** | What each button and section does, in plain language |
| **[FAQ](FAQ.md)** | Common questions: updating without losing anything, missing Poké Ball, scripts, spreadsheets |
| **[Tutorial](TUTORIAL.md)** | Step by step for running the version without an installer |
| **[Changelog](CHANGELOG.md)** | What was added in each version |

## What it does

- Run 1 to 4 accounts; you choose how many panels to open.
- Automatic login, even when the session expires in the middle of farming.
- **Eco Mode**, which limits game rendering (~15 FPS) without affecting farming on the server.
- Hides the game's chat and icon menu to free up screen space.
- Alerts you when a shiny appears, an account disconnects, stops farming or runs out of supplies (Windows and Discord).
- Per-account **hunt favorites**: save hunts and jump straight to them without searching the map.
- Floating cards in the game: incubator, Cerulean shortcuts (editable), item grouper, gold and diamonds.
- **IV** calculator with tabs (Reader, Analysis, Moves, Compare, History, **Breed**).
- Turn each panel on and off, zoom, full screen and keyboard shortcuts.
- System tray, start with Windows, and Portuguese, English or Spanish language.

## Security

- Passwords are encrypted with Electron's `safeStorage` (DPAPI on Windows). They never leave the PC.
- Panels are locked to the game's domain. External links open in your browser; the password is only typed on the official login screen.
- The game's camera, microphone, location and notifications are blocked.
- You always solve the captcha yourself. The app fills in the fields and presses Sign In once you tick the box, but it never touches “Verify you are human”.

## Under the hood

Each panel is an Electron `<webview>` with its own partition (`persist:conta1` … `conta4`), which is what keeps the accounts isolated and logged in between launches. What the game doesn't offer, the app injects into each panel: Eco limits `requestAnimationFrame`, login fills the fields through the input's native setter, and the menu and chat are hidden with CSS and a `MutationObserver`.

Main files:

| File | Role |
|------|------|
| `main.js` | Electron window, tray, backups, alerts |
| `preload.js` | Secure bridge between the interface and the main process |
| `index.html` | Interface, floating cards, favorites, IV |
| `src/domain/iv-math.js` | IV / stats / quality math |
| `src/domain/breed-math.js` | Breeding calculator (costs, stones, phero) |
| `src/domain/shiny-tiers.js` | Official shiny tier (E–S) per species |
| `src/domain/pokemon-icons.js` | Local Pokémon icons |

Nothing is hidden: all the code is in the folder.

## ✨ Changes in this version

### Hunt favorites

- **Per-account** list (tied to the account's identity, not the panel position).
- Menu on the panel's star + global **☆ Favorites** settings.
- Search with suggestions as you type (fewer misspelled names).
- Pokémon icons (including Outland variants that share the same sprite).
- Clicking a favorite opens the map (compatible with the game's **grouped dock**), switches region (Kanto, Outland, Orre, Nightmare, **Johto**…) and clicks the hunt marker; if that fails, it tries via WebSocket.

### Cerulean shortcuts (floating card)

Draggable **+ / −** menu on the map (`/play`):

**Heal · Depot · Market · Mark · Fish · Breed · City** (default)

- Toggle it under **Options → Screen → Cerulean shortcuts** (it is only hidden; turning it back on doesn't duplicate it).
- Dragging is limited to the screen area.
- In the **Market**, shortcuts that don't exist there are shown in red.
- **City** and **Breed** use the game's new dock (World / Pokémon groups).
- Included in **size edit mode** along with the other cards.

**✨ New in v1.1.0: Edit Cerulean shortcuts**

You can now choose which shortcuts appear on the card, and in what order:

- **Options → Screen → Edit Cerulean shortcuts** (next to Cerulean Shortcuts).
- **Available** list (NPCs + grouped dock items) and **On card** list (current order).
- `+` adds · `×` removes · `↑/↓` reorders.
- **Save** stores the changes and updates the card in all panels.
- **Restore default** goes back to: Heal, Depot, Market, Mark, Fish, Breed, City.

Examples of what you can add to the card: Map, Inventory, Quests, Pokédex, Pokémon, Bosses, Gyms, Dungeons, PvP, Daily, Guild, Trade, Mail, Config, Analyzer, etc.

Under the hood: the preference is saved in `localStorage` (`cityShortcuts`). NPC actions (Heal, Depot…) still click inside the game; dock actions open the right group and then the item (compatible with the new dock).

### Movable incubator

- **Options → Screen → Movable incubator**: shows/hides the egg card in the game.
- Can be dragged, and resized in the size editor.

### Item grouper

A draggable box on the map for tracking quantities **without opening the inventory**.

- The icon shows `!` when any tracked item has a quantity above 0; it turns gray when everything is at zero.
- Click the chest to open/close the list; click an item to expand its name and quantity.
- Smart expansion (it doesn't go off screen) with a configurable direction (up / down / left / right).

**Grouper settings:**

| Option | Effect |
|--------|--------|
| **Individual** | One list per account, or a single shared list |
| **Show all** | All items, or only those with a quantity above 0 |
| **Direction** | Which way the list opens |
| **Rares** | Turns the pack of rare stones and evolution items on/off |

### Gold and diamonds

- Floating card per account: **💲 gold** and **💎 diamonds** side by side.
- **Options → Screen → Gold and diamonds**.
- Can be dragged, and resized in the size editor.
- Values update with the account state.

### Card size

- **Options → Screen → Edit card size**: drag the blue corner (like a resizable window).
- Each card (Incubator, Grouper, Cerulean, Gold) keeps its own size.
- Option to reset sizes.

### Rocket Invasion alert

- **Options → Alerts → Rocket Invasion alert** (off by default).
- Siren on every **even hour, on the hour** (00:00, 02:00, 04:00…).
- Windows notification + `sirene-rocket.mp3` audio.
- Plays a siren preview when you turn the option on.

### IV calculator: Breed tab

In addition to Reader, Analysis, Moves, Compare and History:

- **Breed**: estimates breeds, defeats, gold, stones, pheromones and cost in R$ (RMT / gold / diamond).
- Fills in when you hover over a Pokémon (IV, quality, types, shiny).
- **Double stones** and **VIP** switches (default: on).
- Editable prices for stones, phero and exchange rate.
- Math in `src/domain/breed-math.js`; shiny tiers in `src/domain/shiny-tiers.js`.
- For quality < 1.95: free phase up to 1.95, and only then the pheromone tree.

### Compatibility with the game's new dock

The game now groups the top menu (Pokémon, World, Challenges…). The **City** and **Breed** shortcuts and **opening the map from favorites** open the right group and then the action, without relying on the old standalone `dock-home` / `dock-map`.

### ✨ New in v1.2.0: Controls, Diary and Breed improvements

#### Turn an account on/off with the dot

In the panel bar, click the colored dot next to the account name:

- **Click:** turns the account off (the dot dims and the WebView goes blank).
- **Click again:** turns the account on (the color returns and the game reloads).

#### Diary under Tools

Go to **Options → Tools → Diary** to open the Diary in all panels that are on.

Compatible with:

- Old dock (`dock-diary`).
- Grouped dock (`data-dock-action="diary"`).
- Fallback to **Daily**.

Accounts that are off (dimmed dot) are skipped.

#### Breed: redesigned result

The simulation result is now organized into sections:

- **BREEDING:** species, VIP, tier and cap.
- **SETTINGS:** IV, quality, target and double stones.
- **RESULTS:** breeds, defeats, average IV and chance of 192.
- **COSTS:** gold (breed + stones), stones, pheromones and RMT listed separately.
- **IV DISTRIBUTION:** gain, chance and scenario (**MODE ★**).

#### Copy text / JSON in the Breed tab

The **Breed** tab now has two copy options:

- **Copy text:** generates a report in the format used by your script.
- **Copy JSON:** generates an object with breeds, costs, RMT and distribution.

In the other tabs, copying works as before, with the Pokémon data.

#### Grouper: catalog moved out of the HTML

The item catalog was split out of `index.html` into its own file, so the list can be updated without changing the HTML or the grouper logic.

| File | Role |
|------|------|
| `src/domain/agrupador-items.js` | Catalog with 874 items (about 100 KiB) |

When the game adds items, just update `agrupador-items.js` or regenerate it from a new `itens.json`.

#### Fixes in v1.2.0

- **Clean game × Hunt Analyzer:** the Clean game CSS was hiding the Hunt Analyzer (`opacity: 0`, visible only on hover). The Analyzer now stays visible even with Clean game on. The dock, account HUD and auto-helper remain hidden until you hover.
- **Hunt button (new dock):** it now looks for `data-dock-action="analyzer"`, opens the **World** group when needed and falls back to the labels **Hunt Analyzer / Analyzer / Analisador**. It also still closes the Analyzer if the window is already open.
- **General compatibility with the new dock:** favorites, map, City, Breed, Hunt Analyzer and Diary open the right group and then the action, without relying on the old standalone `dock-home` / `dock-map`.


**Important:** without `src/domain/agrupador-items.js` in the correct folder, the grouper stops working.


### Fixes in this branch

- Favorites no longer mix lists between accounts.
- Grouper: clicking an item doesn't close the whole tray; items at zero are gray (not transparent).
- Card sizes no longer “revert on their own” after a few seconds.
- Cerulean shortcuts aren't duplicated when turned off and on.
- Breed tab has the correct label and the tab bar scrolls horizontally.

## License

MIT. Independent project, not affiliated with Poke Idle World.
