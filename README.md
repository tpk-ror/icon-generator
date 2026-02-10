<!-- Hero banner with dark/light mode support -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero-light.png">
  <img alt="Icon Generator — Drop a PNG, get every icon size for every platform" src="assets/hero-dark.png" width="100%">
</picture>

<div align="center">
  <h1>Icon Generator</h1>
  <p><strong>Drop a PNG, get every icon size for every platform. One ZIP.</strong></p>

  ![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
  ![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-blue?style=flat-square&logo=typescript&logoColor=white)
  ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
  ![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)
</div>

---

## Features

- **9 platforms, one click** — iOS, macOS, watchOS, Android, Windows, Windows Store, Linux, Web/PWA, and Electron
- **~70 files per run** — 66 PNGs + `.ico` and `.icns` bundles, organized into platform folders
- **Drag-and-drop** — drop a PNG or click to browse; instant preview with dimensions
- **Smart validation** — checks for PNG format, square dimensions, and minimum 1024&times;1024 resolution
- **Server-side processing** — Sharp + Lanczos3 resizing, batched for performance; nothing stored after download
- **Single ZIP download** — all icons neatly organized by platform, ready to drop into your project

## Supported Platforms

| Platform | Icons | Extras | Sizes (px) |
|----------|------:|--------|------------|
| **iOS / iPadOS** | 13 | — | 20 – 1024 |
| **macOS** | 7 | `.icns` | 16 – 1024 |
| **watchOS** | 10 | — | 48 – 1024 |
| **Android** | 7 | — | 36 – 512 |
| **Windows** | 7 | `.ico` | 16 – 256 |
| **Windows Store** | 5 | — | 71 – 310 (+ wide tile) |
| **Linux** | 10 | — | 16 – 512 |
| **Web / PWA** | 5 | `.ico` | 16 – 512 |
| **Electron** | 2 | `.ico` `.icns` | 256, 512 |

## Quick Start

```bash
git clone https://github.com/tpk-ror/icon-generator.git
cd icon-generator
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — drop a PNG and hit **Generate Icons**.

## How It Works

```
PNG upload → validate (format, square, ≥1024px)
           → resize to all unique sizes (Lanczos3, batched)
           → generate .ico / .icns where needed
           → package into ZIP organized by platform
           → stream download to browser
```

Nothing is stored on the server — processed files are discarded after the response is sent.

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | [Next.js 16](https://nextjs.org) + [React 19](https://react.dev) |
| Language | [TypeScript](https://www.typescriptlang.org) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) |
| Image processing | [Sharp](https://sharp.pixelplumbing.com) |
| ICO / ICNS | [png2icons](https://github.com/nicedayfor/png2icons) |
| ZIP packaging | [Archiver](https://github.com/archiverjs/node-archiver) |
| File upload | [react-dropzone](https://react-dropzone.js.org) |

## License

[MIT](LICENSE)
