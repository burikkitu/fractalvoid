# FRACTAL VOID — Interactive Mandelbrot & Julia Explorer

> An open-source, browser-native fractal visualizer that renders real-time Mandelbrot and Julia set computations using pure HTML5 Canvas. Explore infinite mathematical beauty with smooth zoom, 6 color schemes, 8 Julia presets, and interactive parameter controls — no API keys, no external math libraries, no WebGL dependencies.

![Next.js 14](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind 3](https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square&logo=tailwindcss)
![Deploy Vercel](https://img.shields.io/badge/Deploy-Vercel-black?style=flat-square&logo=vercel)

---

## What is FRACTAL VOID?

FRACTAL VOID is a fully working web app that demonstrates **real-time fractal mathematics rendered entirely in the browser**. It is not a static image generator or a server-side renderer — every pixel is computed live on your device using optimized escape-time algorithms, smooth coloring functions, and coordinate transformation pipelines.

It ships with **two fractal types** and **six visual modes**:

| # | Feature | Description | Details |
|---|---------|-------------|---------|
| 1 | **Mandelbrot Set** | The classic z² + c fractal | Infinite zoom, smooth coloring, adjustable iterations |
| 2 | **Julia Set** | Parameter-space exploration | 8 curated presets + real/imaginary sliders |
| 3 | **6 Color Schemes** | Procedural color mapping | Electric, Fire, Ocean, Neon, Psychedelic, Monochrome |
| 4 | **Smooth Coloring** | Double-logarithmic normalization | Eliminates banding artifacts at deep zoom levels |
| 5 | **Real-time Zoom** | Mouse wheel with focal-point precision | Zoom into any region instantly |
| 6 | **Color Cycling** | Animated color offset | Psychedelic continuous animation mode |

**12 production files, ~10KB of fractal math and rendering code, zero external dependencies beyond Next.js and React.** Everything runs client-side and is deterministic — the app works offline and never breaks.

---

## Why this matters (fractal mathematics)

Fractal visualization traditionally requires compiled languages (C/C++) or GPU shaders (WebGL/WebGPU) to achieve interactive frame rates. FRACTAL VOID proves that **modern JavaScript + Canvas 2D is fast enough** for real-time Mandelbrot and Julia computation with smooth coloring — no native code, no GPU, no server.

The project is a working reference for:

- **Escape-time algorithm optimization** — per-pixel iteration with configurable max depth (50–1000)
- **Smooth iteration count** — double-logarithmic normalization: `nu = log(log(|z|) / log(2)) / log(2)` eliminates color banding
- **Procedural color generation** — 6 sinusoidal RGB interpolation schemes with configurable phase offsets
- **Coordinate space transformation** — aspect-ratio-correct mapping from screen space to complex plane
- **Focal-point zoom** — zoom centers on mouse cursor, not viewport center, enabling intuitive deep exploration
- **Julia set parameterization** — real-time sliders for c = (real, imaginary) with 8 curated presets (Classic, Dendrite, Spiral, Lightning, Dragon, Galaxy, Rabbit, Sea Horse)

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Framework | Next.js 16 (App Router) | Static export, fast refresh, zero-config |
| Language | TypeScript 5 | Type-safe fractal config, strict mode |
| Styling | Tailwind CSS 3 | Utility-first, cyberpunk dark theme |
| Rendering | HTML5 Canvas 2D | No WebGL dependency, works everywhere |
| Math | Pure JavaScript | No math libraries — all algorithms hand-written |
| Storage | None | No database, no API, no external calls |

---

## Features

### 🌀 Fractal Types
- **Mandelbrot Set** — z(n+1) = z(n)² + c, where c = pixel coordinate
- **Julia Set** — z(n+1) = z(n)² + c, where c = fixed parameter, z(0) = pixel coordinate

### 🎨 Color Schemes (6)
| Scheme | Style | Best for |
|--------|-------|----------|
| Electric | Sinusoidal RGB | General exploration |
| Fire | Red → Yellow → White gradient | High-contrast depth |
| Ocean | Blue-dominant cool tones | Julia set visualization |
| Neon | High-saturation psychedelic | Deep zoom aesthetics |
| Psychedelic | 12-cycle rapid oscillation | Art generation |
| Monochrome | Grayscale | Structural analysis |

### 🎮 Controls
| Input | Action |
|-------|--------|
| Mouse wheel | Zoom in/out (focal-point) |
| Click + Drag | Pan across the complex plane |
| Sidebar sliders | Adjust iterations, Julia parameters |
| Julia presets | One-click curated parameter sets |
| Cycle Colors | Animated color offset |

### 📊 Performance
- **Render time display** — real-time milliseconds per frame
- **Zoom level indicator** — current magnification factor
- **Coordinate display** — exact complex plane position
- **Iteration count** — adjustable 50–1000 for detail vs speed

---

## Getting Started

### Prerequisites
- Node.js 18+ (recommended: 20 LTS)
- npm, yarn, or pnpm

### Quick Start

```bash
# Clone the repo
git clone https://github.com/hejoutah/fractal-void.git
cd fractal-void

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### One-Click (Windows)
Double-click `START_DEV.bat` — automatically installs dependencies and starts the dev server.

### Deploy to Vercel
```bash
# Push to GitHub, then:
npx vercel
```

Or connect your GitHub repo to [vercel.com](https://vercel.com) for automatic deployments.

---

## Project Structure

```
fractal-void/
├── app/
│   ├── globals.css          # Tailwind + cyberpunk theme
│   ├── layout.tsx           # Root layout with metadata
│   └── page.tsx             # Main entry point
├── components/
│   └── FractalExplorer.tsx  # Interactive fractal canvas + UI
├── lib/
│   └── fractal.ts           # Fractal math engine (all algorithms)
├── package.json
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── vercel.json
└── START_DEV.bat            # One-click local dev script
```

### Key Files

| File | Lines | Purpose |
|------|-------|---------|
| `lib/fractal.ts` | ~150 | Mandelbrot/Julia computation, 6 color schemes, 8 Julia presets |
| `components/FractalExplorer.tsx` | ~280 | Canvas rendering, zoom/pan controls, sidebar UI |
| `app/globals.css` | ~60 | Cyberpunk dark theme, glass-morphism panels |

---

## How It Works

### Rendering Pipeline

```
User Input (zoom/pan/parameter change)
    │
    ▼
Config Update (FractalConfig state)
    │
    ▼
Canvas.createImageData(W, H)
    │
    ▼
For each pixel (px, py):
    ├── Map screen → complex plane (aspect-correct)
    ├── Compute escape iteration (Mandelbrot or Julia)
    ├── Apply smooth coloring (double-log normalization)
    └── Write RGB to ImageData
    │
    ▼
Canvas.putImageData()
    │
    ▼
Display (with render time measurement)
```

### Smooth Coloring Algorithm

```typescript
// Without smooth coloring: visible color bands
// With smooth coloring: silky gradients at any zoom level

const log2 = Math.log(2);
const zn = x * x + y * y;           // |z|² at escape
const nu = Math.log(Math.log(zn) / log2) / log2;
const smoothIter = iter + 1 - nu;   // fractional iteration count
const t = smoothIter / maxIter;      // normalized 0..1
```

### Julia Set Presets

| Name | Real | Imaginary | Visual |
|------|------|-----------|--------|
| Classic | -0.7000 | 0.27015 | Connected dendrite |
| Dendrite | 0.0000 | 1.0000 | Binary tree structure |
| Spiral | -0.8000 | 0.1560 | Spiral arms |
| Lightning | -0.4000 | 0.6000 | Branching lightning |
| Dragon | -0.8350 | -0.2321 | Dragon curve |
| Galaxy | -0.7269 | 0.1889 | Spiral galaxy |
| Rabbit | -0.1230 | 0.7450 | Douady rabbit |
| Sea Horse | -0.7500 | 0.1100 | Sea horse valley |

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Scroll Up | Zoom in |
| Scroll Down | Zoom out |
| Click + Drag | Pan |
| (Sidebar) | Change color scheme |
| (Sidebar) | Adjust iterations |
| (Sidebar) | Switch Mandelbrot/Julia |
| (Sidebar) | Select Julia preset |

---

## Performance Notes

- **Render time** depends on iteration count and canvas size
- **Default**: 900×700px, 200 iterations → ~50-150ms per frame
- **Deep zoom**: Increase iterations to 500-1000 for detail → ~200-500ms
- **Color cycling**: Real-time animation at ~30fps (lightweight offset update)
- **No Web Workers**: Single-threaded for simplicity; fork to add parallelism

---

## Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/your-idea`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push: `git push origin feature/your-idea`
5. Open a Pull Request

### Ideas for Contribution
- [ ] Web Worker rendering for parallel pixel computation
- [ ] Additional fractal types (Burning Ship, Tricorn, Multibrot)
- [ ] Screenshot export (PNG download)
- [ ] Share URL (encode config in query params)
- [ ] Touch pinch-to-zoom support
- [ ] Dark/Light theme toggle

---

## License

MIT License — use it however you want.

---

## Credits

Built with [Next.js](https://nextjs.org), [Tailwind CSS](https://tailwindcss.com), and pure mathematics.

No external math libraries. No WebGL. No server-side computation. Just JavaScript and Canvas.

---

**[↑ Back to top](#fractal-void--interactive-mandelbrot--julia-explorer)**
