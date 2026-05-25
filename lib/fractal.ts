// Fractal math engine — Mandelbrot & Julia set computation

export interface FractalConfig {
  type: "mandelbrot" | "julia";
  centerX: number;
  centerY: number;
  zoom: number;
  maxIter: number;
  juliaReal: number;
  juliaImag: number;
  colorScheme: number;
  colorOffset: number;
  smooth: boolean;
}

export const DEFAULT_CONFIG: FractalConfig = {
  type: "mandelbrot",
  centerX: -0.5,
  centerY: 0,
  zoom: 1,
  maxIter: 200,
  juliaReal: -0.7,
  juliaImag: 0.27015,
  colorScheme: 0,
  colorOffset: 0,
  smooth: true,
};

// Color schemes
const SCHEMES = [
  // 0: Electric
  (t: number, offset: number) => {
    t = (t + offset) % 1;
    const r = Math.floor(255 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t + 0.0))));
    const g = Math.floor(255 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t + 0.33))));
    const b = Math.floor(255 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t + 0.67))));
    return [r, g, b];
  },
  // 1: Fire
  (t: number, offset: number) => {
    t = (t + offset) % 1;
    const r = Math.floor(255 * Math.min(1, t * 3));
    const g = Math.floor(255 * Math.max(0, Math.min(1, t * 3 - 1)));
    const b = Math.floor(255 * Math.max(0, Math.min(1, t * 3 - 2)));
    return [r, g, b];
  },
  // 2: Ocean
  (t: number, offset: number) => {
    t = (t + offset) % 1;
    const r = Math.floor(255 * (0.5 + 0.5 * Math.sin(2 * Math.PI * t)));
    const g = Math.floor(255 * (0.5 + 0.5 * Math.sin(2 * Math.PI * (t + 0.15))));
    const b = Math.floor(255 * (0.8 + 0.2 * Math.sin(2 * Math.PI * t)));
    return [r, g, b];
  },
  // 3: Neon
  (t: number, offset: number) => {
    t = (t + offset) % 1;
    const r = Math.floor(255 * (0.5 + 0.5 * Math.cos(2 * Math.PI * (t + 0.5))));
    const g = Math.floor(255 * (0.5 + 0.5 * Math.cos(2 * Math.PI * (t + 0.7))));
    const b = Math.floor(255 * (0.5 + 0.5 * Math.cos(2 * Math.PI * (t + 0.9))));
    return [r, g, b];
  },
  // 4: Psychedelic
  (t: number, offset: number) => {
    t = (t + offset) % 1;
    const r = Math.floor(255 * (0.5 + 0.5 * Math.sin(t * 12 + 0)));
    const g = Math.floor(255 * (0.5 + 0.5 * Math.sin(t * 12 + 2.1)));
    const b = Math.floor(255 * (0.5 + 0.5 * Math.sin(t * 12 + 4.2)));
    return [r, g, b];
  },
  // 5: Monochrome
  (t: number, offset: number) => {
    t = (t + offset) % 1;
    const v = Math.floor(255 * (0.5 + 0.5 * Math.sin(2 * Math.PI * t)));
    return [v, v, v];
  },
];

export const SCHEME_NAMES = ["Electric", "Fire", "Ocean", "Neon", "Psychedelic", "Monochrome"];

// Compute fractal for a single pixel
function computePixel(
  px: number, py: number, w: number, h: number, cfg: FractalConfig
): number {
  const aspect = w / h;
  const scale = 3.0 / cfg.zoom;

  let x0: number, y0: number;

  if (cfg.type === "mandelbrot") {
    x0 = cfg.centerX + (px / w - 0.5) * scale * aspect;
    y0 = cfg.centerY + (py / h - 0.5) * scale;
  } else {
    x0 = cfg.centerX + (px / w - 0.5) * scale * aspect;
    y0 = cfg.centerY + (py / h - 0.5) * scale;
  }

  let x: number, y: number, iter: number;

  if (cfg.type === "mandelbrot") {
    x = 0; y = 0; iter = 0;
    while (x * x + y * y <= 4 && iter < cfg.maxIter) {
      const xtemp = x * x - y * y + x0;
      y = 2 * x * y + y0;
      x = xtemp;
      iter++;
    }
  } else {
    x = x0; y = y0; iter = 0;
    while (x * x + y * y <= 4 && iter < cfg.maxIter) {
      const xtemp = x * x - y * y + cfg.juliaReal;
      y = 2 * x * y + cfg.juliaImag;
      x = xtemp;
      iter++;
    }
  }

  if (iter === cfg.maxIter) return -1; // Inside set

  if (cfg.smooth) {
    // Smooth coloring
    const log2 = Math.log(2);
    const zn = x * x + y * y;
    const nu = Math.log(Math.log(zn) / log2) / log2;
    return iter + 1 - nu;
  }

  return iter;
}

// Render fractal to ImageData
export function renderFractal(
  imageData: ImageData,
  width: number,
  height: number,
  cfg: FractalConfig
): void {
  const data = imageData.data;
  const colorFn = SCHEMES[cfg.colorScheme % SCHEMES.length];

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const idx = (py * width + px) * 4;
      const iter = computePixel(px, py, width, height, cfg);

      if (iter === -1) {
        // Inside set — black
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 255;
      } else {
        const t = (iter / cfg.maxIter + cfg.colorOffset) % 1;
        const [r, g, b] = colorFn(t, 0);
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
  }
}

// Preset Julia sets
export const JULIA_PRESETS: Array<{ name: string; real: number; imag: number }> = [
  { name: "Classic", real: -0.7, imag: 0.27015 },
  { name: "Dendrite", real: 0, imag: 1 },
  { name: "Spiral", real: -0.8, imag: 0.156 },
  { name: "Lightning", real: -0.4, imag: 0.6 },
  { name: "Dragon", real: -0.835, imag: -0.2321 },
  { name: "Galaxy", real: -0.7269, imag: 0.1889 },
  { name: "Rabbit", real: -0.123, imag: 0.745 },
  { name: "Sea Horse", real: -0.75, imag: 0.11 },
];
