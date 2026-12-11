import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Download, RotateCcw} from 'lucide-react';
import {
  evalPoly,
  fmtNum,
  groupRealRoots,
  PolynomialAnalysis,
} from '../math/polynomial';
import {ThemeMode} from '../types';

interface ViewBox {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

interface PolynomialGraphProps {
  analysis: PolynomialAnalysis | null;
  theme: ThemeMode;
  title: string;
  hint: string;
  resetLabel: string;
  zoomHint: string;
  showDerivLabel: string;
  showTangentLabel: string;
  exportPngLabel: string;
  tangentX?: number;
  allowCalculusGraph?: boolean;
}

function computeDefaultView(analysis: PolynomialAnalysis): ViewBox {
  const c = analysis.coefs;
  const reals = [...analysis.rational, ...analysis.irrational];
  const criticalXs = analysis.criticalPoints.map((p) => p.x);
  const interestXs = [...reals, ...criticalXs];

  let xmax = 5;
  if (interestXs.length) {
    xmax = Math.max(3.5, Math.min(30, Math.max(...interestXs.map(Math.abs)) * 1.45));
  }
  const xmin = -xmax;

  const ys: number[] = [];
  const N = 300;
  for (let i = 0; i <= N; i++) {
    const x = xmin + ((xmax - xmin) * i) / N;
    const y = evalPoly(c, x);
    if (Number.isFinite(y)) ys.push(y);
  }
  let ymin = ys.length ? Math.min(...ys) : -5;
  let ymax = ys.length ? Math.max(...ys) : 5;
  if (Math.abs(ymax - ymin) < 1e-6) {
    ymin -= 2;
    ymax += 2;
  }
  const pad = (ymax - ymin) * 0.12;
  return {xmin, xmax, ymin: ymin - pad, ymax: ymax + pad};
}

function niceStep(range: number, targetTicks = 6): number {
  const rough = range / targetTicks;
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  if (frac < 1.5) return 1 * pow;
  if (frac < 3.5) return 2 * pow;
  if (frac < 7.5) return 5 * pow;
  return 10 * pow;
}

export const PolynomialGraph: React.FC<PolynomialGraphProps> = ({
  analysis,
  theme,
  title,
  hint,
  resetLabel,
  zoomHint,
  showDerivLabel,
  showTangentLabel,
  exportPngLabel,
  tangentX = 1,
  allowCalculusGraph = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewRef = useRef<ViewBox | null>(null);
  const hoverXRef = useRef<number | null>(null);
  const dragRef = useRef<{cx: number; cy: number; v: ViewBox} | null>(null);
  const pinchRef = useRef<{dist: number; center: {x: number; y: number}} | null>(null);

  const [readout, setReadout] = useState<{x: number; y: number; tag?: string} | null>(null);
  const [showDerivative, setShowDerivative] = useState(false);
  const [showTangent, setShowTangent] = useState(false);

  const draw = useCallback(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = cv.getBoundingClientRect();
    const W = Math.floor(rect.width) || 480;
    const H = Math.floor(rect.height) || 320;
    if (cv.width !== W * dpr || cv.height !== H * dpr) {
      cv.width = W * dpr;
      cv.height = H * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const isDark = theme === 'dark';
    const bg = isDark ? '#0f172a' : '#f8fafc';
    const gridCol = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.08)';
    const axisCol = isDark ? 'rgba(148, 163, 184, 0.45)' : 'rgba(15, 23, 42, 0.35)';
    const labelCol = isDark ? '#94a3b8' : '#64748b';
    const curveCol = isDark ? '#38bdf8' : '#0284c7';
    const derivCol = isDark ? '#a78bfa' : '#7c3aed';
    const tanCol = isDark ? '#fbbf24' : '#d97706';
    const rootCol = isDark ? '#10b981' : '#059669';
    const yIntCol = isDark ? '#f87171' : '#dc2626';
    const extCol = isDark ? '#fbbf24' : '#d97706';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (!analysis) {
      ctx.fillStyle = labelCol;
      ctx.font = '13px "IBM Plex Mono", monospace';
      ctx.fillText('—', W / 2, H / 2);
      ctx.restore();
      return;
    }

    if (!viewRef.current) {
      viewRef.current = computeDefaultView(analysis);
    }
    const v = viewRef.current;
    const X = (x: number) => ((x - v.xmin) / (v.xmax - v.xmin)) * W;
    const Y = (y: number) => H - ((y - v.ymin) / (v.ymax - v.ymin)) * H;

    const stepX = niceStep(v.xmax - v.xmin, 7);
    const stepY = niceStep(v.ymax - v.ymin, 6);

    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const startX = Math.ceil(v.xmin / stepX) * stepX;
    for (let x = startX; x <= v.xmax; x += stepX) {
      const px = X(x);
      ctx.moveTo(px, 0);
      ctx.lineTo(px, H);
    }
    const startY = Math.ceil(v.ymin / stepY) * stepY;
    for (let y = startY; y <= v.ymax; y += stepY) {
      const py = Y(y);
      ctx.moveTo(0, py);
      ctx.lineTo(W, py);
    }
    ctx.stroke();

    ctx.strokeStyle = axisCol;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const yAxisZero = Math.min(Math.max(Y(0), 14), H - 16);
    const xAxisZero = Math.min(Math.max(X(0), 28), W - 14);
    if (0 >= v.ymin && 0 <= v.ymax) {
      ctx.moveTo(0, Y(0));
      ctx.lineTo(W, Y(0));
    }
    if (0 >= v.xmin && 0 <= v.xmax) {
      ctx.moveTo(X(0), 0);
      ctx.lineTo(X(0), H);
    }
    ctx.stroke();

    ctx.fillStyle = labelCol;
    ctx.font = '10.5px "IBM Plex Mono", monospace';
    for (let x = startX; x <= v.xmax; x += stepX) {
      if (Math.abs(x) < 1e-9) continue;
      const px = X(x);
      if (px > 18 && px < W - 18) {
        ctx.fillText(fmtNum(x), px + 3, yAxisZero - 4);
      }
    }
    for (let y = startY; y <= v.ymax; y += stepY) {
      if (Math.abs(y) < 1e-9) continue;
      const py = Y(y);
      if (py > 14 && py < H - 14) {
        ctx.fillText(fmtNum(y), xAxisZero + 4, py - 3);
      }
    }

    const samples = Math.max(480, W);

    // Optional First Derivative P'(x) curve
    if (showDerivative) {
      ctx.strokeStyle = derivCol;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const x = v.xmin + ((v.xmax - v.xmin) * i) / samples;
        const py = Y(evalPoly(analysis.firstDerivative, x));
        if (i === 0) ctx.moveTo(X(x), py);
        else ctx.lineTo(X(x), py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Optional Tangent Line at tangentX
    if (showTangent && Number.isFinite(tangentX)) {
      const y0 = evalPoly(analysis.coefs, tangentX);
      const slope = evalPoly(analysis.firstDerivative, tangentX);
      const yLeft = y0 + slope * (v.xmin - tangentX);
      const yRight = y0 + slope * (v.xmax - tangentX);

      ctx.strokeStyle = tanCol;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(X(v.xmin), Y(yLeft));
      ctx.lineTo(X(v.xmax), Y(yRight));
      ctx.stroke();

      if (tangentX >= v.xmin && tangentX <= v.xmax && y0 >= v.ymin && y0 <= v.ymax) {
        ctx.fillStyle = tanCol;
        ctx.beginPath();
        ctx.arc(X(tangentX), Y(y0), 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Main polynomial curve
    ctx.strokeStyle = curveCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const x = v.xmin + ((v.xmax - v.xmin) * i) / samples;
      const py = Y(evalPoly(analysis.coefs, x));
      if (i === 0) ctx.moveTo(X(x), py);
      else ctx.lineTo(X(x), py);
    }
    ctx.stroke();

    // Local extrema
    analysis.criticalPoints.forEach((pt) => {
      if (pt.x < v.xmin || pt.x > v.xmax || pt.y < v.ymin || pt.y > v.ymax) return;
      ctx.fillStyle = extCol;
      ctx.beginPath();
      ctx.arc(X(pt.x), Y(pt.y), 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Y-intercept
    const yInt = analysis.coefs[analysis.coefs.length - 1];
    if (0 >= v.xmin && 0 <= v.xmax && yInt >= v.ymin && yInt <= v.ymax) {
      ctx.fillStyle = yIntCol;
      ctx.beginPath();
      ctx.arc(X(0), Y(yInt), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Real roots
    const reals = groupRealRoots([...analysis.rational, ...analysis.irrational]);
    reals.forEach((g) => {
      if (g.v < v.xmin || g.v > v.xmax) return;
      const px = X(g.v);
      const py = Y(0);
      ctx.fillStyle = rootCol;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      if (g.m > 1) {
        ctx.strokeStyle = rootCol;
        ctx.lineWidth = 1.4;
        for (let k = 0; k < g.m - 1; k++) {
          ctx.beginPath();
          ctx.arc(px, py, 8 + k * 4, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
      ctx.font = '11px "IBM Plex Mono", monospace';
      ctx.fillText(fmtNum(g.v) + (g.m > 1 ? ` ×${g.m}` : ''), px + 8, py - 8);
    });

    // Hover crosshair with magnetic snap
    if (hoverXRef.current !== null && hoverXRef.current >= v.xmin && hoverXRef.current <= v.xmax) {
      let hx = hoverXRef.current;
      let hy = evalPoly(analysis.coefs, hx);
      const snapDistX = (8 / W) * (v.xmax - v.xmin);

      for (const g of reals) {
        if (Math.abs(g.v - hx) < snapDistX) {
          hx = g.v;
          hy = 0;
          break;
        }
      }
      if (Math.abs(hx) < snapDistX && yInt >= v.ymin && yInt <= v.ymax) {
        hx = 0;
        hy = yInt;
      }

      ctx.strokeStyle = labelCol;
      ctx.globalAlpha = 0.55;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(hx), 0);
      ctx.lineTo(X(hx), H);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      if (hy >= v.ymin && hy <= v.ymax) {
        ctx.fillStyle = curveCol;
        ctx.beginPath();
        ctx.arc(X(hx), Y(hy), 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = bg;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    ctx.restore();
  }, [analysis, theme, showDerivative, showTangent, tangentX]);

  useEffect(() => {
    viewRef.current = analysis ? computeDefaultView(analysis) : null;
    draw();
  }, [analysis, draw]);

  useEffect(() => {
    const onResize = () => draw();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [draw]);

  const toData = (clientX: number, clientY: number) => {
    const cv = canvasRef.current;
    const v = viewRef.current;
    if (!cv || !v) return {x: 0, y: 0};
    const r = cv.getBoundingClientRect();
    const px = clientX - r.left;
    const py = clientY - r.top;
    return {
      x: v.xmin + (px / r.width) * (v.xmax - v.xmin),
      y: v.ymin + ((r.height - py) / r.height) * (v.ymax - v.ymin),
    };
  };

  const zoomAt = (factor: number, cx: number, cy: number) => {
    const v = viewRef.current;
    if (!v) return;
    viewRef.current = {
      xmin: cx - (cx - v.xmin) * factor,
      xmax: cx + (v.xmax - cx) * factor,
      ymin: cy - (cy - v.ymin) * factor,
      ymax: cy + (v.ymax - cy) * factor,
    };
    draw();
  };

  const handleReset = () => {
    viewRef.current = analysis ? computeDefaultView(analysis) : null;
    draw();
  };

  const handleExportPng = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const url = cv.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ruffini-graph.png';
    a.click();
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (dragRef.current && canvasRef.current) {
      const r = canvasRef.current.getBoundingClientRect();
      const d = dragRef.current;
      const dx = ((clientX - d.cx) / r.width) * (d.v.xmax - d.v.xmin);
      const dy = ((clientY - d.cy) / r.height) * (d.v.ymax - d.v.ymin);
      viewRef.current = {
        xmin: d.v.xmin - dx,
        xmax: d.v.xmax - dx,
        ymin: d.v.ymin + dy,
        ymax: d.v.ymax + dy,
      };
      draw();
      return;
    }

    if (!analysis || !viewRef.current || !canvasRef.current) return;
    const d = toData(clientX, clientY);
    hoverXRef.current = d.x;
    const r = canvasRef.current.getBoundingClientRect();
    const snapDistX = (8 / r.width) * (viewRef.current.xmax - viewRef.current.xmin);

    let ax = d.x;
    let ay = evalPoly(analysis.coefs, ax);
    let tag: string | undefined;

    const reals = groupRealRoots([...analysis.rational, ...analysis.irrational]);
    for (const g of reals) {
      if (Math.abs(g.v - ax) < snapDistX) {
        ax = g.v;
        ay = 0;
        tag = 'Root';
        break;
      }
    }
    if (!tag && Math.abs(ax) < snapDistX) {
      ax = 0;
      ay = analysis.coefs[analysis.coefs.length - 1];
      tag = 'Y-intercept';
    }
    if (!tag) {
      for (const pt of analysis.criticalPoints) {
        if (Math.abs(pt.x - ax) < snapDistX) {
          ax = pt.x;
          ay = pt.y;
          tag = pt.kind === 'min' ? 'Min' : pt.kind === 'max' ? 'Max' : 'Inflection';
          break;
        }
      }
    }

    setReadout({x: ax, y: ay, tag});
    draw();
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{hint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {allowCalculusGraph && (
            <>
              <button
                type="button"
                onClick={() => setShowDerivative((s) => !s)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showDerivative
                    ? 'bg-violet-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {showDerivLabel}
              </button>
              <button
                type="button"
                onClick={() => setShowTangent((s) => !s)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showTangent
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {showTangentLabel}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exportPngLabel}</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-emerald-500 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{resetLabel}</span>
          </button>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={title}
        className="w-full h-[340px] rounded-xl border border-slate-200 dark:border-slate-800 cursor-grab active:cursor-grabbing touch-none block"
        onWheel={(e) => {
          if (!viewRef.current) return;
          e.preventDefault();
          const d = toData(e.clientX, e.clientY);
          zoomAt(e.deltaY > 0 ? 1.12 : 0.89, d.x, d.y);
        }}
        onMouseDown={(e) => {
          if (!viewRef.current) return;
          dragRef.current = {cx: e.clientX, cy: e.clientY, v: {...viewRef.current}};
        }}
        onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
        onMouseUp={() => {
          dragRef.current = null;
        }}
        onMouseLeave={() => {
          dragRef.current = null;
          hoverXRef.current = null;
          setReadout(null);
          draw();
        }}
        onDoubleClick={handleReset}
        onTouchStart={(e) => {
          if (!viewRef.current) return;
          if (e.touches.length === 1) {
            dragRef.current = {
              cx: e.touches[0].clientX,
              cy: e.touches[0].clientY,
              v: {...viewRef.current},
            };
          } else if (e.touches.length === 2) {
            dragRef.current = null;
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
            const my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
            pinchRef.current = {dist: Math.hypot(dx, dy), center: toData(mx, my)};
          }
        }}
        onTouchMove={(e) => {
          if (!viewRef.current) return;
          if (e.touches.length === 1 && dragRef.current) {
            handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
          } else if (e.touches.length === 2 && pinchRef.current) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const nd = Math.hypot(dx, dy);
            if (nd > 0) {
              zoomAt(pinchRef.current.dist / nd, pinchRef.current.center.x, pinchRef.current.center.y);
              pinchRef.current.dist = nd;
            }
          }
        }}
        onTouchEnd={(e) => {
          if (e.touches.length === 0) {
            dragRef.current = null;
            pinchRef.current = null;
          }
        }}
      />

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>{zoomHint}</span>
        <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200 min-h-[18px]">
          {readout ? (
            <>
              x = <strong>{fmtNum(readout.x)}</strong> · f(x) = <strong>{fmtNum(readout.y)}</strong>
              {readout.tag ? ` · ${readout.tag}` : ''}
            </>
          ) : (
            ''
          )}
        </span>
      </div>
    </div>
  );
};
