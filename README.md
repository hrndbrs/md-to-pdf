# MD to PDF

A local-first Markdown editor with live preview and PDF export. Runs entirely on your machine — no accounts, no cloud, no telemetry.

## Features

- **CodeMirror editor** — full-featured Markdown editing with syntax highlighting
- **Live preview** — rendered HTML updates as you type
- **WYSIWYG PDF export** — what you see in the preview is what you get in the PDF
- **Reader mode** — open a folder of Markdown files and read them like a book with pagination, bookmarks, annotations, and search
- **Cross-file search** — search across all Markdown files in an opened directory
- **Themes** — light and dark mode
- **Vim mode** — vi key bindings in the editor
- **Format on save** — auto-format Markdown on save

## Download

Pre-built installers are available on the [Releases page](https://github.com/hrndbrs/md-to-pdf/releases).

| Platform | Format           |
| -------- | ---------------- |
| macOS    | .dmg             |
| Windows  | .msi / .exe      |
| Linux    | .AppImage / .deb |

## Quick Start

### Editor mode

1. **Open a file** — `Cmd+O` or File → Open
2. **Edit** — write Markdown in the editor pane
3. **Preview** — see the rendered HTML in the preview pane
4. **Export PDF** — `Cmd+P` or File → Export PDF (uses your system print dialog)
5. **Save** — `Cmd+S` to save, `Cmd+Shift+S` to save as

### Reader mode

Toggle reader mode from the toolbar icon or the View menu.

1. **Open a folder** — click "Open Folder" to select a directory of Markdown files
2. **Browse files** — use the file tree sidebar to navigate
3. **Show in file manager** — toolbar button opens the current folder in Finder/Explorer/file manager
4. **Read** — paginated book view with keyboard navigation
5. **Bookmark** — `Cmd+D` to bookmark the current page
6. **Annotate** — select text to highlight and add notes
7. **Search** — `Cmd+F` to search within the current book, `Cmd+Shift+F` to search across all files

## Keyboard Shortcuts

### Editor mode

| Shortcut      | Action     |
| ------------- | ---------- |
| `Cmd+N`       | New file   |
| `Cmd+O`       | Open file  |
| `Cmd+S`       | Save       |
| `Cmd+Shift+S` | Save as    |
| `Cmd+P`       | Export PDF |

### Reader mode

| Shortcut        | Action                          |
| --------------- | ------------------------------- |
| `←` / `→`       | Previous / next page            |
| `PgUp` / `PgDn` | Previous / next page            |
| `Home` / `End`  | First / last page               |
| `Cmd+D`         | Toggle bookmark on current page |
| `Cmd+F`         | Search in current book          |
| `Cmd+Shift+F`   | Search across all files         |
| `Esc`           | Close search / go back          |

Previous/next page keys are rebindable in Settings (default: `←` / `→`).

## Settings

- **Theme** — light or dark
- **Paper size** — A4 or Letter
- **Editor font size** — adjustable
- **Reader font size** — adjustable (12–28px)
- **Vim mode** — enable vi key bindings in the editor
- **Format on save** — auto-format Markdown
- **Explorer position** — sidebar on the left or right (reader mode)
- **Page navigation keys** — rebind the previous/next page keys (reader mode)
- **Show hidden (dot) folders** — include dotfiles/dot-directories in the file tree (reader mode)
- **Sidebar width** — adjustable (180–600px)

## Build from Source

```bash
npm install
npm run build         # type-check + Vite build
npx tauri dev         # development
npx tauri build       # production build
```

Requires [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/).

## Support

[Open an issue](https://github.com/hrndbrs/md-to-pdf/issues) for bugs, feature requests, or questions.
