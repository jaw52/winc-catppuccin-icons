# winc-catppuccin-icons

[English](README.md) · 简体中文

适用于 [Winc](https://github.com/DEEIX-AI/Winc) 的 [Catppuccin](https://catppuccin.com) 柔和粉彩文件图标插件合集（纯声明式 `contributes.fileIcons`），移植自 [`catppuccin/vscode-icons`](https://github.com/catppuccin/vscode-icons) v1.26.0，完整涵盖全部四种风味。

## 效果预览

| Mocha（深色） | Latte（浅色） |
| --- | --- |
| ![Catppuccin Mocha 预览](assets/preview-mocha.png) | ![Catppuccin Latte 预览](assets/preview-latte.png) |

## 包含插件

四种风味分别打包为独立的零权限声明式插件，位于 `plugins/` 目录（每套均含 390 个 SVG 图标、728 个扩展名与 1,219 个完整文件名）：

| 插件 ID | 风味 | 适用主题 | 目录 |
| --- | --- | --- | --- |
| `jaw52.catppuccin-icons-mocha` | Mocha | 深色主题 | [`plugins/catppuccin-icons-mocha`](plugins/catppuccin-icons-mocha) |
| `jaw52.catppuccin-icons-macchiato` | Macchiato | 深色主题 | [`plugins/catppuccin-icons-macchiato`](plugins/catppuccin-icons-macchiato) |
| `jaw52.catppuccin-icons-frappe` | Frappé | 柔和深色主题 | [`plugins/catppuccin-icons-frappe`](plugins/catppuccin-icons-frappe) |
| `jaw52.catppuccin-icons-latte` | Latte | 浅色主题 | [`plugins/catppuccin-icons-latte`](plugins/catppuccin-icons-latte) |

### 特性说明

- **零开销、零权限**：纯声明式 `plugin.json` + SVG，无后台进程，不需要申请任何系统权限。
- **全域生效**：自动覆盖 Winc 的文件树、Git 变更/提交/日志列表、编辑器标签栏、快速打开、搜索结果与右键菜单。
- **适配区分大小写的文件名**：Winc 对 `fileNames` 区分大小写，生成脚本已补充 `README.md`、`Cargo.toml`、`Cargo.lock`、`LICENSE`、`Dockerfile`、`Makefile`、`CMakeLists.txt`、`CHANGELOG.md`、`CODEOWNERS` 等常见大写命名。
- **关于文件夹图标**：Winc 目前的 `contributes.fileIcons` 仅覆盖文件图标，目录图标与未列出的文件类型自动回退至内置图标。

## 安装方式

### 从 Release 压缩包安装（推荐）

1. 前往 [Releases](https://github.com/jaw52/winc-catppuccin-icons/releases) 下载对应风味的 `.zip`（例如 `jaw52.catppuccin-icons-mocha-1.0.0.zip`）。
2. 在 Winc 中打开 **设置 → 插件**，开启插件功能后选择从压缩包安装即可。

### 从本地源码打包安装

```sh
git clone https://github.com/jaw52/winc-catppuccin-icons.git
winc plugin pack winc-catppuccin-icons/plugins/catppuccin-icons-mocha
```

随后在 Winc 插件设置中安装生成的 `.zip`（或在 Winc 的 `config.json` 中把对应插件目录加入 `plugins.dev`）。

## 从上游重新生成

`tools/build.mjs` 使用零依赖 Node.js（18+）：

```sh
git clone --depth 1 https://github.com/catppuccin/vscode-icons.git /tmp/catppuccin-vscode-icons
node tools/build.mjs --source /tmp/catppuccin-vscode-icons
```

可使用 Winc 内置工具校验生成的插件：

```sh
winc plugin check plugins/catppuccin-icons-mocha
```

## 上游与许可

图标与文件映射来自 [`catppuccin/vscode-icons`](https://github.com/catppuccin/vscode-icons) v1.26.0（`b6915da9f688`），采用 [MIT 协议](LICENSE) 发布。
