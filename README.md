# winc-catppuccin-icons

English · [简体中文](README.zh-CN.md)

Soothing pastel file-type icons for [Winc](https://github.com/DEEIX-AI/Winc), packaged as declarative plugins (`contributes.fileIcons`) for all four [Catppuccin](https://catppuccin.com) flavors. Ported from [`catppuccin/vscode-icons`](https://github.com/catppuccin/vscode-icons) v1.26.0.

## Preview

| Mocha (Dark) | Latte (Light) |
| --- | --- |
| ![Catppuccin Mocha Preview](assets/preview-mocha.png) | ![Catppuccin Latte Preview](assets/preview-latte.png) |

## Plugins

All four Catppuccin flavors are published as independent, zero-permission declarative plugins under `plugins/` (390 SVGs, 728 file extensions, and 1,219 exact file names each):

| Plugin ID | Flavor | Best for | Directory |
| --- | --- | --- | --- |
| `jaw52.catppuccin-icons-mocha` | Mocha | Dark themes | [`plugins/catppuccin-icons-mocha`](plugins/catppuccin-icons-mocha) |
| `jaw52.catppuccin-icons-macchiato` | Macchiato | Dark themes | [`plugins/catppuccin-icons-macchiato`](plugins/catppuccin-icons-macchiato) |
| `jaw52.catppuccin-icons-frappe` | Frappé | Muted dark themes | [`plugins/catppuccin-icons-frappe`](plugins/catppuccin-icons-frappe) |
| `jaw52.catppuccin-icons-latte` | Latte | Light themes | [`plugins/catppuccin-icons-latte`](plugins/catppuccin-icons-latte) |

### Highlights

- **Zero runtime overhead**: pure declarative `plugin.json` + SVG files, no background process, no permissions requested.
- **Applies everywhere in Winc**: file tree, Git changes/commit/log views, editor tabs, quick open, search results, and context menus.
- **Case-sensitive filename coverage**: Winc matches `fileNames` case-sensitively, so common capitalized filenames (`README.md`, `Cargo.toml`, `Cargo.lock`, `LICENSE`, `Dockerfile`, `Makefile`, `CMakeLists.txt`, `CHANGELOG.md`, `CODEOWNERS`, etc.) are explicitly included alongside upstream lowercase entries.
- **Note on folders**: Winc's `contributes.fileIcons` currently covers files only; folder icons and unlisted file types fall back to Winc's built-in icons.

## Installation

### From Release ZIP (recommended)

1. Download the flavor `.zip` you want from the [Releases](https://github.com/jaw52/winc-catppuccin-icons/releases) page (e.g. `jaw52.catppuccin-icons-mocha-1.0.0.zip`).
2. In Winc, open **Settings → Plugins**, enable plugins if not already enabled, and install the downloaded `.zip` (or extract it into Winc's plugins directory).

### From Local Source

```sh
git clone https://github.com/jaw52/winc-catppuccin-icons.git
winc plugin pack winc-catppuccin-icons/plugins/catppuccin-icons-mocha
```

Then install the generated `.zip` in Winc's Plugins settings (or add the plugin folder path to `plugins.dev` in Winc's `config.json`).

## Rebuilding from Upstream

`tools/build.mjs` requires Node.js 18+ with zero external dependencies:

```sh
git clone --depth 1 https://github.com/catppuccin/vscode-icons.git /tmp/catppuccin-vscode-icons
node tools/build.mjs --source /tmp/catppuccin-vscode-icons
```

Validate any flavor with Winc's built-in checker:

```sh
winc plugin check plugins/catppuccin-icons-mocha
```

## Upstream & License

Icons and file-type mappings are derived from [`catppuccin/vscode-icons`](https://github.com/catppuccin/vscode-icons) v1.26.0 (`b6915da9f688`), licensed under the [MIT License](LICENSE).
