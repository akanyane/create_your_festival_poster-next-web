# 🎸 Festival Poster Generator

A **React + Vite** app to design a professional-looking **music festival poster**: pick a template, set the festival details, build the lineup with drag & drop, and export as **PNG, JPG or PDF** in poster, Story, Feed or square formats.

Everything runs in the browser. There is no backend, account or database.

🔗 **Try it live:** [poster-studio.akanyane.dev](https://poster-studio.akanyane.dev)

---

## ✨ Features

- **6 design templates** – Retro Sunset, Neon Nights, Minimal, Grunge, Tropical and Cyberpunk, each with its own decorations, title effect and day-heading style.
- **Full design control** – 14 Google Fonts (separate heading and body font), 4 colors, gradient angle and textures (film grain, grid, halftone).
- **Lineup builder** – up to 4 days and 6 artists per day. Drag artists to reorder them or move them between days, or use the arrow buttons and the day selector. Rename an artist in place with the pencil button or by double-clicking the name, keeping its position. The first artist of each day is the headliner and is shown largest.
- **Live preview** – the poster updates as you type, with animated transitions between templates.
- **Auto-fit layout** – long names or a full lineup scale down to fit instead of overflowing.
- **Undo / redo** – up to 50 steps.
- **Autosave** – your poster is kept in `localStorage` between visits.
- **Export** – PNG, JPG or PDF, in 4 sizes:

  | Size       | Pixels      |
  | ---------- | ----------- |
  | Poster 2:3 | 1600 × 2400 |
  | Story 9:16 | 1080 × 1920 |
  | Feed 4:5   | 1080 × 1350 |
  | Square 1:1 | 1080 × 1080 |

  Story, Feed and Square place the poster on a background that matches your gradient.
- **Projects** – save and open a project as a `.json` file, or copy a **shareable link** that opens the same poster.
- **Accessible motion** – animations respect `prefers-reduced-motion`.

---

## 🛠️ Getting started

Requires Node.js and [pnpm](https://pnpm.io).

```sh
git clone https://github.com/akanyane/poster-studio.git
cd poster-studio
pnpm install
pnpm dev
```

The app will be available at **http://localhost:5173**.

### Scripts

| Command         | What it does                                                   |
| --------------- | -------------------------------------------------------------- |
| `pnpm dev`      | Start the Vite dev server                                      |
| `pnpm build`    | Type-check (`tsc -b`) and build for production into `dist/`    |
| `pnpm preview`  | Serve the production build locally                             |
| `pnpm lint`     | Check lint, formatting and import order with Biome (read-only) |
| `pnpm lint:fix` | Same as `lint`, applying the safe fixes                        |
| `pnpm format`   | Format the code with Biome                                     |

---

## 🎨 How to use

1. **Details** – set the festival name, date, location, tagline and number of days.
2. **Lineup** – add artists and assign them to a day. Drag the handle (⋮⋮) to reorder, or to move an artist to another day. To fix a name, click the pencil (or double-click the name), then press Enter to save or Esc to cancel. A day holds at most 6 artists.
3. **Design** – choose a template, then adjust fonts, colors, gradient angle and texture. Applying a template resets colors, fonts and texture.
4. **Export** – pick a size and a format, then click **Export**.
5. **Save or share** – use the toolbar to copy a shareable link or save the project as a file.

---

## ⚙️ Tech stack

- **React 19** and **TypeScript**, built with **Vite**
- **Tailwind CSS 4** and **shadcn/ui** components (Radix UI)
- **Zustand** – state, undo/redo history and persistence
- **dnd-kit** (`@dnd-kit/react`) – drag & drop between days
- **Motion** – animations
- **html2canvas-pro** – renders the poster to an image
- **jsPDF** – PDF export, loaded on demand
- **Lucide** – icons
- **Biome** – linting, formatting and import ordering

---

## 📂 Project structure

```
src/
├── App.tsx                  # Page layout, opens shared links
├── main.tsx                 # Entry point
├── index.css                # Tailwind and theme tokens
├── components/
│   ├── toolbar.tsx          # Undo/redo, share, save/open, export
│   ├── editor/              # Editor panel: details, lineup and design tabs
│   ├── poster/
│   │   ├── poster-canvas.tsx   # The poster itself, at a fixed 800×1200
│   │   ├── scaled-poster.tsx   # Scales the poster to fit the screen
│   │   └── decor.tsx           # SVG decorations and texture overlays
│   └── ui/                  # shadcn/ui primitives
├── lib/
│   ├── templates.ts         # Template definitions
│   ├── fonts.ts             # Available fonts
│   ├── export.ts            # PNG / JPG / PDF export and size presets
│   ├── project.ts           # Project file, shareable link, input validation
│   └── ...                  # constants, color and class helpers
├── store/poster-store.ts    # Poster state, history and persistence
└── types/poster.ts          # Shared types
```

### Design notes

- The poster is always rendered at **800 × 1200** and scaled with CSS for display. Exports render that same node at its real size, so the result does not depend on window size.
- The exported node has **no animation** of its own. Only its wrapper animates, because animations would start from scratch in the export clone and could come out blank.
- Imported files and shared links are **validated and sanitized** (lengths, colors, template and font ids, limits per day) before they reach the app.

---

## ⚠️ Known limitations

- Fonts load from Google Fonts, so exporting needs an internet connection the first time.
- Editing works best on a desktop screen, though the layout is responsive.
- The poster layout is fixed at 2:3. Other sizes add a matching background around it instead of re-flowing the content.

---

## 🤝 Contributing

Contributions are welcome. Fork the repo, create a branch, and open a pull request.

```sh
git checkout -b feat/my-feature
pnpm lint && pnpm build   # make sure both pass
```

### Releases

Releases are automated with [release-please](https://github.com/googleapis/release-please-action). Write commit messages following [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `docs:`, `chore:`…). On every push to `main`, the workflow opens or updates a **release PR** that bumps the version in `package.json` and updates `CHANGELOG.md`. Merging that PR creates the Git tag and the GitHub Release.

> The repository needs **Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests"** enabled for the release PR to be created.

---

## 📄 License

This project is **MIT Licensed**. Feel free to use, modify, and share.
