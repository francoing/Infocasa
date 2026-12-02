import React, { useEffect, useRef, useState } from "react";
import { formatNumber, shortDate } from "@/hooks/adminMetrics.helpers";

const H = 200;
const PAD = { top: 12, right: 12, bottom: 22, left: 36 };

/**
 * Serie diaria de UNA medida (área + línea) con cruz y tooltip al pasar el mouse.
 * `data` = [{ date, value, detail? }] (detail = texto extra para el tooltip).
 */
export default function DailyChart({ title, data = [], unit = "visitas" }) {
  const [hover, setHover] = useState(null);
  // El SVG se dibuja al ancho real del contenedor: textos y trazos quedan en px reales.
  const boxRef = useRef(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(([entry]) => setW(Math.max(240, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const max = Math.max(1, ...data.map((d) => d.value));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const step = data.length > 1 ? innerW / (data.length - 1) : 0;
  const x = (i) => PAD.left + (data.length > 1 ? i * step : innerW / 2);
  const y = (v) => PAD.top + innerH - (v / max) * innerH;

  const line = data.map((d, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(d.value)}`).join(" ");
  const area = data.length ? `${line} L${x(data.length - 1)},${PAD.top + innerH} L${x(0)},${PAD.top + innerH} Z` : "";
  const ticks = [0, Math.round(max / 2), max];
  const labelIdx = data.length > 2 ? [0, Math.floor((data.length - 1) / 2), data.length - 1] : data.map((_, i) => i);
  const hovered = hover !== null ? data[hover] : null;
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <section className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 min-w-0">
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest">{title}</h4>
        <span className="text-xs font-bold text-slate-500">
          Total: <span className="text-slate-900 font-black">{formatNumber(total)}</span>
        </span>
      </div>
      <div className="relative" ref={boxRef}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} className="block" role="img" aria-label={`${title}: ${formatNumber(total)} ${unit}`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#e2e8f0" strokeWidth="1" />
              <text x={PAD.left - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="#94a3b8">{formatNumber(t)}</text>
            </g>
          ))}
          {labelIdx.map((i) => (
            <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"} fontSize="10" fill="#94a3b8">
              {shortDate(data[i]?.date)}
            </text>
          ))}
          <path d={area} fill="#2563eb" fillOpacity="0.1" />
          <path d={line} fill="none" stroke="#2563eb" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          {hovered && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx={x(hover)} cy={y(hovered.value)} r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
            </g>
          )}
          {data.map((d, i) => (
            <rect
              key={d.date}
              x={x(i) - Math.max(step, 8) / 2}
              y={PAD.top}
              width={Math.max(step, 8)}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            />
          ))}
        </svg>
        {hovered && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 bg-slate-900 text-white text-[11px] font-bold rounded-lg px-2.5 py-1.5 shadow-lg whitespace-nowrap"
            style={{ left: `${(x(hover) / W) * 100}%` }}
          >
            <div>{shortDate(hovered.date)}</div>
            <div className="font-black">{formatNumber(hovered.value)} {unit}</div>
            {hovered.detail && <div className="text-slate-300">{hovered.detail}</div>}
          </div>
        )}
      </div>
    </section>
  );
}
