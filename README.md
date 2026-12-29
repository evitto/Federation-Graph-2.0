# Federation Graph

A single-page editor for drawing federation graphs: nodes, notes, images and the wires between them. It runs entirely in the browser, saves projects automatically, and can optionally sync projects to this GitHub repository so a team can work on the same graph.

No build step, no dependencies, no server. Plain HTML, one stylesheet and a handful of small scripts in `src/`.

[![Open Federation Graph](docs/open-federation-graph.svg)](https://evitto.github.io/Federation-Graph-2.0/)

Runs in your browser. No install and no account.

## What it does

- **Two views**, switched at the top: **Node** (free-form canvas) and **Mind**, a 3D graph of the same nodes and links, like Obsidian's graph view. Drag to rotate, scroll to zoom, Shift-drag to pan, drag a node to pull it around, hover to light up a node and its neighbours. Node size follows the number of connections and colour follows the type. **Tab** adds a child, **Enter** adds a sibling, double-click or **F2** renames, **Space** toggles auto-spin, **Focus** centres the selected node, **Forces** tunes repel, link distance, link force and centre force, and **PNG** saves the current view. Everything is animated and eased: nodes pop in, highlights fade, hovered nodes grow, clicking a node flies the camera to it, rotation drifts to a stop after you let go, zoom glides, and **Spin** (or *Rotate when idle*) ramps smoothly. The motion switches off when your system asks for reduced motion. The layout lives only in this view: it never moves your Node view positions and is not saved in the project.
- **Nodes** with types, colours, groups, a badge, and per-node appearance (background and text colour, alignment, bold / italic / underline).
- **Rich text:** select part of a node's or note's text while editing and press Ctrl+B / I / U (or use the small B I U bar above the text box) to make just those characters bold, italic or underlined. You see the formatting as you edit, and anything you type, including a literal `<b>`, stays exactly as typed.
- **Notes** (floating text) and **images** (drop, paste or add; crop, resize, rotate, name them, and give them a border with its own thickness, colour and line type; select several images to set width, rotation and border for all of them at once).
- **Wires** that are curved or straight, with labels, custom colours, pins to reshape them, and an in / out port on every side of a node.
- **Selection tools** for nodes, notes, images, wires and groups (with several items selected, the side panel has a **Properties** tab and a **Selection** tab that lists them), plus a *Filter selection* button for dropping items from a selection.
- **Export nodes / Import nodes** (header buttons): **Export nodes** offers two formats. *JSON* saves the selected nodes with their links, groups, type colours and images, and **Import nodes** adds them to any other project. *CSV* is a spreadsheet file with three columns, Node, Type and Description (the node's Notes), for the selected nodes, or for all nodes when nothing is selected. There is no CSV import.
- **Alignment shortcuts** like other board apps: Alt+A left, Alt+H horizontal centers, Alt+D right, Alt+W top, Alt+V vertical centers, Alt+S bottom, Alt+Shift+H / V distribute (Option on Mac).
- **Bulk create:** one node per line, with a **Columns** box (default 1) for the layout. Type `Name | type | description` (type and description are optional; `Name | | description` skips the type), or paste two columns from Excel or a table: column A becomes the node name and column B its description (the node's Notes). A "first row is a header" box skips a header row.
- **Find & replace** across node names, properties and notes (Ctrl+H; use `\n` for a line break; a line left empty by a replacement is removed), plus undo / redo.
- **PNG export** with four layouts (whole graph, selection only, selection highlighted in its group, selection highlighted in the whole graph), an optional legend and a transparent background. Save the file or copy the image to the clipboard.
- **Canvas look** (Settings): background colour for each theme, plus an optional dot or grid pattern with its own size and colour. The pattern moves and zooms with the canvas. These are display settings for your browser, they are not saved in projects, and the pattern is not drawn into PNG exports (the background colour is).
- **Projects** stored in your browser, with JSON import / export.
- **Version history** for every project: automatic versions as you work, named versions on demand, restore to any version (your current state is kept first) and export any version as JSON. Open it with **History** in the **⋯** menu of a project row.
- **GitHub sync**, per project (see below).

Press **?** in the app for the full list of shortcuts.

## Publish it on GitHub Pages

1. Create a repository and upload everything in this folder to its root, including the `src/` folder (`index.html` must be at the top level).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://<your-username>.github.io/<repo-name>/`. For this repository that is <https://evitto.github.io/Federation-Graph-2.0/>.

To try it on your own computer, just open `index.html` in a browser. (Sync and offline install need the `https` site.)

## Sync projects with GitHub

Sync is optional and works per project, so you can keep some projects local and others shared.

**One-time setup, for each person**

1. Create a fine-grained token at <https://github.com/settings/personal-access-tokens>.
   Give it access to **only this repository** and the permission **Contents: Read and write**.
2. In the app open **Projects → GitHub…**. The owner and repository are filled in from the site address.
3. Paste the token and press **Save & test**.

Everyone who collaborates needs write access to the repository and their own token. The token is kept in your browser only and is never written to the repository.

**Using it**

- Turn on the **GitHub** switch at the end of a project's row. Off keeps the project local only. Nothing is uploaded or loaded by itself.
- Press the **↑ (Save to GitHub)** icon on the row to upload the project. It is saved as `federation-graph/<id>.json`, with its images under `federation-graph/img/`, as one commit.
- Press the **↓ (Reload latest)** icon to load the newest version from GitHub. The row and the project button show **⬇** when a newer version exists. The app only checks when you open the page or come back to the tab.
- **Load from GitHub** adds projects that exist in the repository but not in your list yet.
- If you both changed the same project, you choose: **Load theirs**, **Keep mine**, or **Save mine as a copy**.
- Want it automatic? Tick **Settings → Auto-sync GitHub projects**. Changes then upload a few seconds after you stop editing, and other people's changes load by themselves. It is off by default.

**Good to know**

- GitHub Pages on a free account needs a public repository, so synced projects can be read by anyone. Don't sync anything private.
- If Pages publishes from `main`, each save to GitHub rebuilds the site. To avoid that, create a separate branch (for example `data`) and enter it in the **Branch** field when connecting.
- This is not live co-editing. Other people see your changes after you save and they reload (or within about half a minute with auto-sync on).
- Deleting a synced project only removes your local copy. The file on GitHub stays, and **Load from GitHub** brings it back.

## Your data

Projects and their version history live in your browser's local storage, per browser and per site address. Clearing site data removes them, so use **Projects → Export** for a backup, or turn on GitHub sync. Nothing is sent anywhere unless you switch sync on, and then it goes only to the repository you chose.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page markup; loads the stylesheet and scripts below |
| `src/styles.css` | All styling |
| `src/*.js` | The app, one concern per file (see below) |
| `manifest.webmanifest`, `icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Lets the site be installed like an app |
| `sw.js` | Offline support (network first, cache as a fallback). Add new files to its `SHELL` list and bump `CACHE` |
| `docs/` | Images used by this readme (the app does not need them) |
| `LICENSE` | MIT licence |

## Code layout

Plain scripts that share one global scope, loaded in the order below (so it still opens straight from disk). Functions may call forward into later files; top-level code may only use earlier ones.

| File | Holds |
| --- | --- |
| `core.js` | State `S`, DOM helpers, node model, sample graph, colour helpers |
| `prefs.js` | Display settings kept in the browser (one place for the keys) |
| `groups.js`, `layout.js` | Group tree and boxes; automatic layout |
| `store.js` | Projects, images, undo / redo, JSON validation (`norm`), loading |
| `dialogs.js` | Settings, Bulk create, Find & replace |
| `github.js`, `history.js` | GitHub sync; version history |
| `theme.js`, `richtext.js` | Theme and canvas background; B / I / U text markers |
| `wires.js`, `view.js` | Pins, ports and wire geometry; drawing, pan / zoom, drag redraw |
| `interaction.js` | Pointer input, selection, duplicate |
| `controls.js`, `panel.js`, `align.js`, `editors.js` | Side panel and its controls; alignment; text editor and selection filter |
| `toolbar.js`, `png.js` | Toolbar, images, node export / import; PNG export |
| `shortcuts.js`, `wiring.js`, `resizer.js` | Keyboard shortcuts; header buttons and file inputs; side panel resizing |
| `mind.js` | Mind view: 3D force-directed graph drawn on a canvas (physics, projection, input), add / rename, PNG |
| `boot.js` | Start-up. Must stay last (`mind.js` loads just before it) |

## Browser support

Current versions of Chrome, Edge, Firefox and Safari.

## Licence

MIT. See [LICENSE](LICENSE). Made by Ezrael Vitto.
