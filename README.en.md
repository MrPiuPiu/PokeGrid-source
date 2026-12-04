<div align="center">

<img src="tray.png" width="72" alt="PokeGrid">

# PokeGrid

**Four Poke Idle World accounts in a single window.**

![Platform](https://img.shields.io/badge/Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-0078D6)
![Electron](https://img.shields.io/badge/Electron-43-47848F)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[Português](README.md)

<img src="docs/modo-simples.png" width="880" alt="Simple Mode: panel with the numbers of the four accounts">

<sub>Simple Mode: hides the game and shows only the numbers. Each section can be moved and resized.</sub>

</div>

> This is the version that runs from the code. There is no ready-to-download executable: you take the code, look at what it does, and run it yourself. That way the trust stays with you, not with me.

> 🔰 **Never touched this?** There is a step-by-step guide for beginners here: **[TUTORIAL.md](TUTORIAL.md)** (or the `COMO USAR.txt` file inside the folder).

> ### 🔒 Your login data stays only on your computer
> Login and password are encrypted on your own PC and never leave it. No server, no repository. All the code is right here for you to check.

## What it is

Four accounts running at the same time, each in its own quadrant and with a separate session. You save the login once and the app logs in by itself on the next ones. If the session drops in the middle of farming, it logs back in without you needing to be around. It doesn't automate the game or touch the captcha, it only organizes the accounts you already have.

## How to run

You need Node.js installed once. After that it's quick.

**1. Install Node.js**  
Download the LTS version at [nodejs.org](https://nodejs.org) and install it (it's next, next, finish).

**2. Download this code**  
Click the green **Code** button up here and then **Download ZIP**. Extract the folder wherever you want. Those who use Git can clone:

```bash
git clone https://github.com/soufoka/PokeGrid-source.git
```

**3. Open the app**  
On Windows, double-click the **Abrir PokeGrid** (`.bat`) file inside the folder. The first time it installs what is needed in a black window and opens the app; on the next ones the window just flashes and the app opens right away. Want a shortcut? Right-click it, **Send to → Desktop (create shortcut)**.

You can also use **iniciar.bat**, but it keeps a black window open and, if it is closed, the app closes along with it.

On macOS or Linux, open the terminal in the folder and run:

```bash
bash iniciar.sh
```

Done. Log in or create an account in each panel and, in **Trainers**, save the login. Next time it logs in by itself.

## Documentation

| | |
|---|---|
| **[Manual](MANUAL.md)** | What each button and each section does, in simple language |
| **[FAQ](FAQ.md)** | Frequently asked questions: updating without losing anything, missing pokéball, scripts, spreadsheets |
| **[Tutorial](TUTORIAL.md)** | Step-by-step to run the version without an installer |
| **[Changes](CHANGELOG.md)** | What came in each version |

## What it does

- Run from 1 to 4 accounts; you choose how many panels to open.
- Automatic login, even when the session expires in the middle of farming.
- **Eco Mode** that limits the game's drawing (~15 FPS) without getting in the way of farming on the server.
- Hides chat and the game's icon menu so there's more screen left.
- Alerts when a shiny appears, an account drops, stops farming, or runs out of supplies (Windows and Discord).
- **Hunt favorites** per account: saves hunts and goes straight to them without searching the map.
- Floating cards in the game: incubator, Cerulean shortcuts (editable), item grouper, gold, and diamonds.
- **IV** calculator with tabs (Reader, Analysis, Moves, Compare, History, **Breed**).
- Turns each panel on and off, zoom, fullscreen, and keyboard shortcuts.
- Tray, start together with Windows, and Portuguese, English, or Spanish language.

## Security

- Passwords are encrypted by Electron's `safeStorage` (DPAPI on Windows). They never leave the PC.
- The panels stay locked to the game domain. External link opens in your browser; the password is only typed on the official login screen.
- Camera, microphone, location, and game notifications stay blocked.
- The captcha is always for you to solve. The app fills it in and presses Sign In when you check the box, but never touches “Confirm you are human”.

## Under the hood

Each panel is an Electron `<webview>` with its own partition (`persist:conta1` … `conta4`), and that is what keeps the accounts isolated and logged in between openings. What the game doesn't offer, the app injects into each panel: Eco limits `requestAnimationFrame`, login fills via the input's native setter, and the menu and chat disappear via CSS with `MutationObserver`.

Main files:

| File | Function |
|------|----------|
| `main.js` | Electron window, tray, backups, alerts |
| `preload.js` | Safe bridge between interface and main process |
| `index.html` | Interface, floating cards, favorites, IV |
| `src/domain/iv-math.js` | IV / stats / quality math |
| `src/domain/breed-math.js` | Breeding calculator (costs, stones, phero) |
| `src/domain/shiny-tiers.js` | Official shiny tier (E–S) per species |
| `src/domain/pokemon-icons.js` | Local Pokémon icons |

There is nothing hidden: all the code is in the folder.

## ✨ Changes in this version

### Hunt favorites

- List **per account** (account identity, not panel position).
- Menu on the panel star + global **☆ Favorites** setting.
- Search with suggestions while typing (fewer name mistakes).
- Pokémon icons (including Outland variants that share the same sprite).
- When clicking the favorite: opens the map (compatible with the game's **grouped dock**), switches the region (Kanto, Outland, Orre, Nightmare, **Johto**…) and clicks the hunt marker; if it fails, tries via WebSocket.

### Cerulean shortcuts (floating card)

Draggable **+ / −** menu on the map (`/play`):

**Heal · Depot · Market · Mark · Fish · Breed · Town** (default)

- Turns on/off in **Options → Display → Cerulean shortcuts** (only becomes invisible; doesn't duplicate when turned back on).
- Dragging limited to the screen area.
- In the **Market**, shortcuts that don't exist show up in red.
- **Town** and **Breed** use the game's new dock (World / Pokémon groups).
- Enters **size editor mode** together with the other cards.

**✨ New in v1.1.0 — Edit Cerulean shortcuts**

You can now customize which shortcuts appear on the card and in which order:

- **Options → Display → Edit Cerulean shortcuts** (next to Cerulean shortcuts).
- **Available** list (NPCs + grouped dock items) and **On card** list (current order).
- `+` adds · `×` removes · `↑/↓` reorders.
- **Save** writes the preference and updates the card on all panels.
- **Restore default** returns to: Heal, Depot, Market, Mark, Fish, Breed, Town.

Examples of items you can put on the card: Map, Inventory, Quests, Pokédex, Pokémon, Bosses, Gyms, Dungeons, PvP, Daily, Guild, Trade, Mail, Settings, Analyzer, etc.

Under the hood: preference saved in `localStorage` (`cityShortcuts`). NPC actions (Heal, Depot…) keep clicking in the game; dock actions open the correct group and then the item (compatible with the new dock).

### Movable incubator

- **Options → Display → Movable incubator**: shows/hides the egg card in the game.
- Draggable and resizable in the size editor.

### Item grouper

Draggable box on the map to track quantities **without opening inventory**.

- Icon with `!` when some monitored item has qty > 0; gray when at zero.
- Click the chest: opens/closes the list; click the item: expands name and quantity.
- Smart expansion (doesn't disappear off-screen) and configurable direction (up / down / left / right).

**Grouper config:**

| Option | Effect |
|--------|--------|
| **Individual** | List per account or a shared list |
| **Show all** | All items or only those with quantity > 0 |
| **Direction** | Which way the list opens |
| **Rares** | Turns on/off the pack of rare stones and evolution items |

### Gold and diamonds

- Floating card per account: **💲 gold** and **💎 diamonds** side by side.
- **Options → Display → Gold and diamonds**.
- Draggable and resizable in the size editor.
- Values updated with the account state.

### Card size

- **Options → Display → Edit card size**: drag the blue corner (resizable window style).
- Each card (Incubator, Grouper, Cerulean, Gold) saves its own size.
- Option to reset sizes.

### Rocket Invasion alert

- **Options → Alerts → Rocket Invasion Alert** (off by default).
- Siren on **even hours on the hour** (00:00, 02:00, 04:00…).
- Windows notification + `sirene-rocket.mp3` audio.
- Siren preview when turning the option on.

### IV calculator — Breed tab

Besides Reader, Analysis, Moves, Compare, and History:

- **Breed**: estimates breeds, losses, gold, stones, pheromones, and cost in R$ (RMT / gold / diamond).
- Fills when hovering the mouse over the Pokémon (IV, quality, types, shiny).
- **Double stones** and **VIP** with toggle (default: on).
- Editable prices for stones, phero, and exchange rate.
- Math in `src/domain/breed-math.js`; shiny tiers in `src/domain/shiny-tiers.js`.
- In quality < 1.95: free phase up to 1.95 and only then tree with pheromone.

### Compatibility with the game's new dock

The game started grouping the top menu (Pokémon, World, Challenges…). The **Town**, **Breed**, and opening the **map in favorites** shortcuts open the right group and then the action — without depending on the old standalone `dock-home` / `dock-map` elements.

### Fixes in this line

- Favorites no longer mix lists between accounts.
- Grouper: clicking the item doesn't close the entire tray; zeroed items in gray (not transparent).
- Card size doesn't “snap back by itself” after a few seconds.
- Cerulean shortcuts don't duplicate when turning off/on.
- Breed tab with correct label and tab bar with horizontal scrolling.

## License

MIT. Independent project, with no connection to Poke Idle World.
