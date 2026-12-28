#!/usr/bin/env node
/**
 * Builds declarative Winc file-icon plugins for all four Catppuccin flavors
 * (Mocha, Macchiato, Frappé, Latte) from a local checkout of
 * https://github.com/catppuccin/vscode-icons.
 *
 * Usage:
 *   node tools/build.mjs --source /path/to/catppuccin-vscode-icons
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN_VERSION = '1.0.0';
const WINC_MIN_VERSION = '>=0.3.1031';
const MAX_SVG_BYTES = 16 * 1024;
const MAX_NAMES_PER_ENTRY = 128;

const FLAVORS = [
  {
    key: 'mocha',
    label: 'Mocha',
    zhLabel: 'Mocha（深色）',
    themeHint: 'dark themes',
    zhThemeHint: '深色主题',
    palette: 'Catppuccin Mocha',
  },
  {
    key: 'macchiato',
    label: 'Macchiato',
    zhLabel: 'Macchiato（深色）',
    themeHint: 'dark themes',
    zhThemeHint: '深色主题',
    palette: 'Catppuccin Macchiato',
  },
  {
    key: 'frappe',
    label: 'Frappé',
    zhLabel: 'Frappé（柔和深色）',
    themeHint: 'muted dark themes',
    zhThemeHint: '柔和深色主题',
    palette: 'Catppuccin Frappé',
  },
  {
    key: 'latte',
    label: 'Latte',
    zhLabel: 'Latte（浅色）',
    themeHint: 'light themes',
    zhThemeHint: '浅色主题',
    palette: 'Catppuccin Latte',
  },
];

// Explicit tie-breakers for duplicate mappings in upstream fileIcons.ts
// (Winc rejects duplicate extensions or fileNames within a single manifest).
const EXTENSION_OWNERS = {
  psb: 'adobe-ps',
  asc: 'asciidoc',
  sc: 'scala',
  db: 'database',
};

const FILENAME_OWNERS = {
  '.lintstagedrc': 'lint-staged',
  '.luacheckrc': 'lua-check',
};

// Entries in upstream that only declare languageIds (no fileExtensions/fileNames).
const EXTRA_EXTENSIONS = {
  diff: ['diff'],
};

// Winc matches `fileNames` case-sensitively (unlike VS Code), so expand common
// capitalized spellings of well-known repository files while preserving the
// original lowercase names from upstream.
const EXTRA_CASE_FILENAMES = {
  android: ['AndroidManifest.xml'],
  benchmark: [
    'BENCHMARK.md',
    'BENCHMARK.rst',
    'BENCHMARK.txt',
    'BENCHMARKS.md',
    'BENCHMARKS.rst',
    'BENCHMARKS.txt',
    'Benchmark.md',
    'Benchmarks.md',
  ],
  caddy: ['Caddyfile'],
  cargo: ['Cargo.toml'],
  'cargo-lock': ['Cargo.lock'],
  changelog: [
    'CHANGELOG',
    'CHANGELOG.md',
    'CHANGELOG.rst',
    'CHANGELOG.txt',
    'CHANGES',
    'CHANGES.md',
    'CHANGES.rst',
    'CHANGES.txt',
    'Changelog.md',
  ],
  cmake: ['CMakeLists.txt', 'CMakeCache.txt'],
  'code-of-conduct': [
    'CODE_OF_CONDUCT',
    'CODE_OF_CONDUCT.md',
    'CODE_OF_CONDUCT.txt',
  ],
  codeowners: ['CODEOWNERS', 'OWNERS'],
  contributing: [
    'CONTRIBUTING',
    'CONTRIBUTING.md',
    'CONTRIBUTING.rst',
    'CONTRIBUTING.txt',
    'Contributing.md',
  ],
  docker: [
    'Dockerfile',
    'Dockerfile.prod',
    'Dockerfile.production',
    'Dockerfile.alpha',
    'Dockerfile.beta',
    'Dockerfile.stage',
    'Dockerfile.staging',
    'Dockerfile.dev',
    'Dockerfile.development',
    'Dockerfile.local',
    'Dockerfile.test',
    'Dockerfile.testing',
    'Dockerfile.ci',
    'Dockerfile.web',
    'Dockerfile.worker',
    'Containerfile',
    'Containerfile.prod',
    'Containerfile.production',
    'Containerfile.alpha',
    'Containerfile.beta',
    'Containerfile.stage',
    'Containerfile.staging',
    'Containerfile.dev',
    'Containerfile.development',
    'Containerfile.local',
    'Containerfile.test',
    'Containerfile.testing',
    'Containerfile.ci',
    'Containerfile.web',
    'Containerfile.worker',
  ],
  fastlane: [
    'Fastfile',
    'Appfile',
    'Snapfile',
    'Matchfile',
    'Deliverfile',
    'Scanfile',
    'Gymfile',
  ],
  hacking: ['HACKING', 'HACKING.md', 'HACKING.txt'],
  helm: ['Chart.lock'],
  heroku: ['Procfile'],
  just: ['Justfile'],
  license: [
    'COPYING',
    'COPYING.md',
    'COPYING.rst',
    'COPYING.txt',
    'COPYRIGHT',
    'COPYRIGHT.md',
    'COPYRIGHT.rst',
    'COPYRIGHT.txt',
    'LICENSE',
    'LICENSE-AGPL',
    'LICENSE-APACHE',
    'LICENSE-BSD',
    'LICENSE-MIT',
    'LICENSE-GPL',
    'LICENSE-LGPL',
    'UNLICENSE',
    'LICENSE.md',
    'LICENSE.rst',
    'LICENSE.txt',
    'LICENCE',
    'LICENCE-AGPL',
    'LICENCE-APACHE',
    'LICENCE-BSD',
    'LICENCE-MIT',
    'LICENCE-GPL',
    'LICENCE-LGPL',
    'UNLICENCE',
    'LICENCE.md',
    'LICENCE.rst',
    'LICENCE.txt',
  ],
  makefile: ['Makefile', 'GNUmakefile', 'Kbuild'],
  msbuild: [
    'Directory.Build.props',
    'Directory.Build.rsp',
    'Directory.Build.targets',
    'Directory.Packages.props',
  ],
  nuget: ['NuGet.Config', 'NuGet.config', 'NuGet.exe'],
  readme: [
    'README',
    'README.md',
    'README.rst',
    'README.txt',
    'Readme.md',
    'README.zh-CN.md',
  ],
  'ruby-gem': ['Gemfile'],
  'ruby-gem-lock': ['Gemfile.lock'],
  security: ['SECURITY', 'SECURITY.md', 'SECURITY.txt'],
  taskfile: [
    'Taskfile.yml',
    'Taskfile.yaml',
    'Taskfile.dist.yml',
    'Taskfile.dist.yaml',
  ],
  todo: ['TODO', 'TODO.md', 'TODOS.md', 'TODO.txt'],
};

function parseArgs(argv) {
  let source = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--source' && argv[i + 1]) {
      source = path.resolve(argv[++i]);
    }
  }
  if (!source) {
    console.error('Usage: node tools/build.mjs --source /path/to/catppuccin-vscode-icons');
    process.exit(1);
  }
  return { source };
}

function loadUpstreamMappings(sourceDir) {
  const filePath = path.join(sourceDir, 'src', 'defaults', 'fileIcons.ts');
  let code = fs.readFileSync(filePath, 'utf8');
  code = code.replace(/type FileIcons = Record<[\s\S]*?\n\}>\n/, '');
  code = code.replace('const fileIcons: FileIcons =', 'globalThis.fileIcons =');
  code = code.replace(/export \{[\s\S]*$/, '');
  const sandbox = {};
  vm.runInNewContext(code, sandbox);
  if (!sandbox.fileIcons || typeof sandbox.fileIcons !== 'object') {
    throw new Error(`Failed to parse fileIcons from ${filePath}`);
  }
  return sandbox.fileIcons;
}

function readUpstreamMeta(sourceDir) {
  const pkg = JSON.parse(fs.readFileSync(path.join(sourceDir, 'package.json'), 'utf8'));
  let commit = 'unknown';
  try {
    commit = execFileSync('git', ['-C', sourceDir, 'rev-parse', 'HEAD'], {
      encoding: 'utf8',
    }).trim();
  } catch {
    // Source checkout may not have .git metadata
  }
  return { version: pkg.version || 'unknown', commit };
}

function isValidWincExtension(ext) {
  if (!ext || ext.startsWith('.') || ext.endsWith('.') || ext.includes('..')) {
    return false;
  }
  return !ext.split('.').some(
    (part) => !part || /[\x00-\x1f/\\:<>"|?*]/.test(part),
  );
}

function isValidWincFileName(name) {
  if (!name || name === '.' || name === '..' || name.includes('/') || name.includes('\\')) {
    return false;
  }
  return !/[\x00-\x1f]/.test(name);
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

function buildEntries(upstream) {
  const takenExt = new Set();
  const takenName = new Set();
  const entries = [];
  const iconNames = new Set();

  for (const [iconName, def] of Object.entries(upstream)) {
    const rawExts = [
      ...(def.fileExtensions || []),
      ...(EXTRA_EXTENSIONS[iconName] || []),
    ];
    const rawNames = [
      ...(def.fileNames || []),
      ...(EXTRA_CASE_FILENAMES[iconName] || []),
    ];

    const extensions = [];
    for (const raw of rawExts) {
      const ext = raw.toLowerCase();
      if (!isValidWincExtension(ext)) continue;
      if (EXTENSION_OWNERS[ext] && EXTENSION_OWNERS[ext] !== iconName) continue;
      if (takenExt.has(ext)) continue;
      takenExt.add(ext);
      extensions.push(ext);
    }

    const fileNames = [];
    for (const name of rawNames) {
      if (!isValidWincFileName(name)) continue;
      if (FILENAME_OWNERS[name] && FILENAME_OWNERS[name] !== iconName) continue;
      if (takenName.has(name)) continue;
      takenName.add(name);
      fileNames.push(name);
    }

    if (extensions.length === 0 && fileNames.length === 0) {
      continue;
    }

    iconNames.add(iconName);
    const extChunks = extensions.length ? chunk(extensions, MAX_NAMES_PER_ENTRY) : [];
    const nameChunks = fileNames.length ? chunk(fileNames, MAX_NAMES_PER_ENTRY) : [];
    const parts = Math.max(extChunks.length, nameChunks.length);
    for (let i = 0; i < parts; i++) {
      const entry = { icon: `icons/${iconName}.svg` };
      if (extChunks[i]?.length) entry.extensions = extChunks[i];
      if (nameChunks[i]?.length) entry.fileNames = nameChunks[i];
      entries.push(entry);
    }
  }

  return {
    entries,
    iconNames: [...iconNames].sort(),
    extCount: takenExt.size,
    nameCount: takenName.size,
  };
}

function pluginReadmeEn(flavor, stats, meta) {
  return `# Catppuccin Icons (${flavor.label}) for Winc

Soothing pastel file icons for [Winc](https://github.com/DEEIX-AI/Winc), ported from [catppuccin/vscode-icons](https://github.com/catppuccin/vscode-icons) using the **${flavor.palette}** palette (best suited for ${flavor.themeHint}).

## What's included

- **${stats.iconNames.length} SVG file icons** covering **${stats.extCount} extensions** and **${stats.nameCount} exact file names** (including common capitalized names such as \`README.md\`, \`Cargo.toml\`, \`LICENSE\`, \`Dockerfile\`, \`Makefile\`, and \`CMakeLists.txt\`).
- Pure declarative plugin (\`contributes.fileIcons\`), zero background processes and zero permissions required.
- Automatically applies across Winc's file tree, Git views, editor tabs, quick open, and search results.
- Built-in icons remain as fallback for unlisted file types and folders (Winc's \`fileIcons\` currently covers files only).

## Other flavors

This repository publishes all four Catppuccin flavors as independent plugins:

- \`jaw52.catppuccin-icons-mocha\` (dark)
- \`jaw52.catppuccin-icons-macchiato\` (dark)
- \`jaw52.catppuccin-icons-frappe\` (muted dark)
- \`jaw52.catppuccin-icons-latte\` (light)

## Upstream & License

Icons and file-type mappings are derived from [catppuccin/vscode-icons](https://github.com/catppuccin/vscode-icons) v${meta.version} (\`${meta.commit.slice(0, 12)}\`), licensed under the MIT License. See [LICENSE](LICENSE).
`;
}

function pluginReadmeZh(flavor, stats, meta) {
  return `# Catppuccin Icons（${flavor.zhLabel}）— Winc 文件图标插件

适用于 [Winc](https://github.com/DEEIX-AI/Winc) 的柔和粉彩文件图标包，移植自 [catppuccin/vscode-icons](https://github.com/catppuccin/vscode-icons)，采用 **${flavor.palette}** 配色（适合${flavor.zhThemeHint}）。

## 包含内容

- **${stats.iconNames.length} 个 SVG 文件图标**，覆盖 **${stats.extCount} 个扩展名**与 **${stats.nameCount} 个完整文件名**（已补充 \`README.md\`、\`Cargo.toml\`、\`LICENSE\`、\`Dockerfile\`、\`Makefile\`、\`CMakeLists.txt\` 等常见大写命名，适配 Winc 区分大小写的文件名匹配规则）。
- 纯声明式插件（\`contributes.fileIcons\`），无需后台进程、零权限要求。
- 自动生效于文件树、Git 视图、编辑器标签栏、快速打开与搜索结果。
- 未列出的文件类型与文件夹保持 Winc 内置图标回退（Winc 当前插件接口仅支持文件图标）。

## 其他风味

本仓库同时提供 Catppuccin 全部四种风味作为独立插件：

- \`jaw52.catppuccin-icons-mocha\`（深色）
- \`jaw52.catppuccin-icons-macchiato\`（深色）
- \`jaw52.catppuccin-icons-frappe\`（柔和深色）
- \`jaw52.catppuccin-icons-latte\`（浅色）

## 上游与许可

图标与文件映射来自 [catppuccin/vscode-icons](https://github.com/catppuccin/vscode-icons) v${meta.version}（\`${meta.commit.slice(0, 12)}\`），基于 MIT 协议发布，详见 [LICENSE](LICENSE)。
`;
}

function pluginChangelog(flavor, stats, meta) {
  return `# Changelog

## ${PLUGIN_VERSION}

- Initial release of Catppuccin Icons (${flavor.label}) for Winc.
- Ported ${stats.iconNames.length} file icons (${stats.extCount} extensions, ${stats.nameCount} file names) from \`catppuccin/vscode-icons\` v${meta.version} (\`${meta.commit.slice(0, 12)}\`).
- Added common capitalized file name variants for case-sensitive matching in Winc.
`;
}

function main() {
  const { source } = parseArgs(process.argv.slice(2));
  const upstream = loadUpstreamMappings(source);
  const meta = readUpstreamMeta(source);
  const stats = buildEntries(upstream);
  const licenseText = fs.readFileSync(path.join(ROOT, 'LICENSE'), 'utf8');

  for (const flavor of FLAVORS) {
    const dirName = `catppuccin-icons-${flavor.key}`;
    const outDir = path.join(ROOT, 'plugins', dirName);
    const iconsOutDir = path.join(outDir, 'icons');
    fs.rmSync(outDir, { recursive: true, force: true });
    fs.mkdirSync(iconsOutDir, { recursive: true });

    let totalBytes = 0;
    for (const iconName of stats.iconNames) {
      const srcSvg = path.join(source, 'icons', flavor.key, `${iconName}.svg`);
      if (!fs.existsSync(srcSvg)) {
        throw new Error(`Missing SVG for flavor ${flavor.key}: ${srcSvg}`);
      }
      const buf = fs.readFileSync(srcSvg);
      if (buf.length > MAX_SVG_BYTES) {
        throw new Error(`SVG exceeds ${MAX_SVG_BYTES} bytes: ${srcSvg} (${buf.length} bytes)`);
      }
      totalBytes += buf.length;
      fs.writeFileSync(path.join(iconsOutDir, `${iconName}.svg`), buf);
    }

    const manifest = {
      $schema: 'https://winc.si/schema/plugin.schema.json',
      manifestVersion: 1,
      type: 'declarative',
      id: `jaw52.${dirName}`,
      name: `Catppuccin Icons (${flavor.label})`,
      version: PLUGIN_VERSION,
      winc: WINC_MIN_VERSION,
      license: 'MIT',
      description: `Soothing pastel file icons for Winc (${flavor.palette} palette, best for ${flavor.themeHint}). A declarative port of catppuccin/vscode-icons.`,
      contributes: {
        fileIcons: stats.entries,
      },
    };

    fs.writeFileSync(
      path.join(outDir, 'plugin.json'),
      `${JSON.stringify(manifest, null, 2)}\n`,
    );
    fs.writeFileSync(path.join(outDir, 'README.md'), pluginReadmeEn(flavor, stats, meta));
    fs.writeFileSync(path.join(outDir, 'README.zh-CN.md'), pluginReadmeZh(flavor, stats, meta));
    fs.writeFileSync(path.join(outDir, 'CHANGELOG.md'), pluginChangelog(flavor, stats, meta));
    fs.writeFileSync(path.join(outDir, 'LICENSE'), licenseText);

    console.log(
      `Built plugins/${dirName}: ${stats.iconNames.length} SVGs (${(totalBytes / 1024).toFixed(1)} KiB), ${stats.entries.length} manifest entries, ${stats.extCount} extensions, ${stats.nameCount} file names`,
    );
  }
}

main();
