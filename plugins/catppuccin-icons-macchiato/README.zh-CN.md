# Catppuccin Icons（Macchiato（深色））— Winc 文件图标插件

适用于 [Winc](https://github.com/DEEIX-AI/Winc) 的柔和粉彩文件图标包，移植自 [catppuccin/vscode-icons](https://github.com/catppuccin/vscode-icons)，采用 **Catppuccin Macchiato** 配色（适合深色主题）。

## 包含内容

- **390 个 SVG 文件图标**，覆盖 **728 个扩展名**与 **1219 个完整文件名**（已补充 `README.md`、`Cargo.toml`、`LICENSE`、`Dockerfile`、`Makefile`、`CMakeLists.txt` 等常见大写命名，适配 Winc 区分大小写的文件名匹配规则）。
- 纯声明式插件（`contributes.fileIcons`），无需后台进程、零权限要求。
- 自动生效于文件树、Git 视图、编辑器标签栏、快速打开与搜索结果。
- 未列出的文件类型与文件夹保持 Winc 内置图标回退（Winc 当前插件接口仅支持文件图标）。

## 其他风味

本仓库同时提供 Catppuccin 全部四种风味作为独立插件：

- `jaw52.catppuccin-icons-mocha`（深色）
- `jaw52.catppuccin-icons-macchiato`（深色）
- `jaw52.catppuccin-icons-frappe`（柔和深色）
- `jaw52.catppuccin-icons-latte`（浅色）

## 上游与许可

图标与文件映射来自 [catppuccin/vscode-icons](https://github.com/catppuccin/vscode-icons) v1.26.0（`b6915da9f688`），基于 MIT 协议发布，详见 [LICENSE](LICENSE)。
