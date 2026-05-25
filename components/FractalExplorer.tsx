"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { renderFractal, DEFAULT_CONFIG, SCHEME_NAMES, JULIA_PRESETS, type FractalConfig } from "@/lib/fractal";

const W = 900;
const H = 700;

export function FractalExplorer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cfg, setCfg] = useState<FractalConfig>({ ...DEFAULT_CONFIG });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [renderTime, setRenderTime] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const animRef = useRef(0);
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const start = performance.now();
    const imageData = ctx.createImageData(W, H);
    renderFractal(imageData, W, H, cfgRef.current);
    ctx.putImageData(imageData, 0, 0);
    setRenderTime(Math.round(performance.now() - start));
  }, []);

  // Render on config change
  useEffect(() => {
    render();
  }, [cfg, render]);

  // Color cycle animation
  useEffect(() => {
    let running = false;
    function animate() {
      if (!running) return;
      setCfg(prev => ({ ...prev, colorOffset: (prev.colorOffset + 0.003) % 1 }));
      animRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      running = false;
    };
  }, []);

  function toggleCycle() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Simple toggle via state
    setCfg(prev => ({ ...prev, colorOffset: (prev.colorOffset + 0.01) % 1 }));
  }

  // Mouse wheel zoom
  function onWheel(e: React.WheelEvent) {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / rect.width;
    const my = (e.clientY - rect.top) / rect.height;

    const factor = e.deltaY < 0 ? 1.3 : 0.7;
    const newZoom = cfg.zoom * factor;
    const aspect = W / H;
    const scale = 3.0 / cfg.zoom;
    const scaleNew = 3.0 / newZoom;

    const worldX = cfg.centerX + (mx - 0.5) * scale * aspect;
    const worldY = cfg.centerY + (my - 0.5) * scale;

    setCfg(prev => ({
      ...prev,
      zoom: newZoom,
      centerX: worldX - (mx - 0.5) * scaleNew * aspect,
      centerY: worldY - (my - 0.5) * scaleNew,
    }));
  }

  // Pan
  function onMouseDown(e: React.MouseEvent) {
    setDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!dragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    const scale = 3.0 / cfg.zoom;
    const aspect = W / H;

    setCfg(prev => ({
      ...prev,
      centerX: prev.centerX - (dx / W) * scale * aspect,
      centerY: prev.centerY - (dy / H) * scale,
    }));
    setDragStart({ x: e.clientX, y: e.clientY });
  }

  function onMouseUp() { setDragging(false); }

  // Touch support
  function onTouchStart(e: React.TouchEvent) {
    if (e.touches.length === 1) {
      setDragging(true);
      setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    }
  }

  function onTouchMove(e: React.TouchEvent) {
    if (!dragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - dragStart.x;
    const dy = e.touches[0].clientY - dragStart.y;
    const scale = 3.0 / cfg.zoom;
    const aspect = W / H;

    setCfg(prev => ({
      ...prev,
      centerX: prev.centerX - (dx / W) * scale * aspect,
      centerY: prev.centerY - (dy / H) * scale,
    }));
    setDragStart({ x: e.touches[0].clientX, y: e.touches[0].clientY });
  }

  function onTouchEnd() { setDragging(false); }

  function reset() { setCfg({ ...DEFAULT_CONFIG }); }

  function setJuliaPreset(p: typeof JULIA_PRESETS[0]) {
    setCfg(prev => ({ ...prev, type: "julia", juliaReal: p.real, juliaImag: p.imag, centerX: 0, centerY: 0, zoom: 1 }));
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <header className="border-b border-white/5 px-4 py-3">
        <div className="void-container flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-void-cyan to-void-violet flex items-center justify-center text-sm font-black text-bg">F</div>
            <div>
              <h1 className="text-sm font-black tracking-tight">FRACTAL <span className="text-void-cyan">VOID</span></h1>
              <p className="text-[10px] text-ink-dim">Mandelbrot & Julia Explorer</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-ink-dim">
            <span>Zoom: {cfg.zoom.toFixed(1)}x</span>
            <span>•</span>
            <span>{renderTime}ms</span>
            <span>•</span>
            <span>Iter: {cfg.maxIter}</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Canvas */}
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="neon-border rounded-xl overflow-hidden">
            <canvas
              ref={canvasRef}
              width={W}
              height={H}
              className="max-w-full h-auto"
              style={{ cursor: dragging ? "grabbing" : "grab" }}
              onWheel={onWheel}
              onMouseDown={onMouseDown}
              onMouseMove={onMouseMove}
              onMouseUp={onMouseUp}
              onMouseLeave={onMouseUp}
              onTouchStart={onTouchStart}
              onTouchMove={onTouchMove}
              onTouchEnd={onTouchEnd}
            />
          </div>
        </div>

        {/* Sidebar */}
        <aside className="w-64 border-l border-white/5 p-4 overflow-y-auto hidden lg:block">
          <div className="space-y-4">
            {/* Fractal Type */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-ink-dim">Type</label>
              <div className="mt-1 flex gap-1">
                {(["mandelbrot", "julia"] as const).map(t => (
                  <button key={t} onClick={() => setCfg(prev => ({ ...prev, type: t }))}
                    className={`btn btn-sm flex-1 ${cfg.type === t ? "btn-cyan" : "btn-ghost"}`}>
                    {t === "mandelbrot" ? "M" : "J"}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Scheme */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-ink-dim">Color</label>
              <div className="mt-1 grid grid-cols-3 gap-1">
                {SCHEME_NAMES.map((name, i) => (
                  <button key={name} onClick={() => setCfg(prev => ({ ...prev, colorScheme: i }))}
                    className={`btn btn-sm ${cfg.colorScheme === i ? "btn-cyan" : "btn-ghost"}`}>
                    {name.slice(0, 4)}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Iterations */}
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-ink-dim">
                Max Iterations: {cfg.maxIter}
              </label>
              <input type="range" min="50" max="1000" step="50" value={cfg.maxIter}
                onChange={e => setCfg(prev => ({ ...prev, maxIter: +e.target.value }))}
                className="w-full mt-1" />
            </div>

            {/* Smooth */}
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={cfg.smooth}
                onChange={e => setCfg(prev => ({ ...prev, smooth: e.target.checked }))}
                className="accent-void-cyan" />
              <label className="text-[10px] font-bold uppercase tracking-widest text-ink-dim">Smooth</label>
            </div>

            {/* Julia Controls */}
            {cfg.type === "julia" && (
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-ink-dim">
                  Julia Presets
                </label>
                <div className="mt-1 grid grid-cols-2 gap-1">
                  {JULIA_PRESETS.map(p => (
                    <button key={p.name} onClick={() => setJuliaPreset(p)}
                      className="btn btn-sm btn-ghost text-[9px]">
                      {p.name}
                    </button>
                  ))}
                </div>

                <div className="mt-3">
                  <label className="text-[10px] text-ink-dim">Real: {cfg.juliaReal.toFixed(4)}</label>
                  <input type="range" min="-2" max="2" step="0.001" value={cfg.juliaReal}
                    onChange={e => setCfg(prev => ({ ...prev, juliaReal: +e.target.value }))}
                    className="w-full mt-1" />
                </div>
                <div className="mt-2">
                  <label className="text-[10px] text-ink-dim">Imag: {cfg.juliaImag.toFixed(4)}</label>
                  <input type="range" min="-2" max="2" step="0.001" value={cfg.juliaImag}
                    onChange={e => setCfg(prev => ({ ...prev, juliaImag: +e.target.value }))}
                    className="w-full mt-1" />
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-1">
              <button onClick={reset} className="btn btn-sm btn-ghost w-full">Reset</button>
              <button onClick={toggleCycle} className="btn btn-sm btn-cyan w-full">Cycle Colors</button>
            </div>

            {/* Help */}
            <div className="glass-panel rounded-lg p-3">
              <button onClick={() => setShowHelp(!showHelp)} className="text-[10px] font-bold text-void-cyan">
                {showHelp ? "Hide" : "Show"} Controls
              </button>
              {showHelp && (
                <div className="mt-2 text-[10px] text-ink-dim space-y-1">
                  <p>🖱️ Scroll to zoom in/out</p>
                  <p>🖱️ Click + drag to pan</p>
                  <p>🎨 Change color schemes</p>
                  <p>⚡ Increase iterations for detail</p>
                  <p>🌀 Switch to Julia for variations</p>
                </div>
              )}
            </div>

            {/* Coordinates */}
            <div className="glass-panel rounded-lg p-3 font-mono text-[10px] text-ink-dim">
              <div>X: {cfg.centerX.toFixed(10)}</div>
              <div>Y: {cfg.centerY.toFixed(10)}</div>
              <div>Zoom: {cfg.zoom.toFixed(2)}x</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
