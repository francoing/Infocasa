import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, MessageSquare, Heart, Lightbulb, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useOwnerStats } from "@/hooks/useOwnerDashboard";
import {
  STATS_PERIODS,
  changeText,
  changeTrend,
  channelsText,
  dailyBars,
  noViewsTip,
} from "@/hooks/ownerStats.helpers";

const TREND_STYLE = {
  up: { cls: "text-emerald-600", Icon: TrendingUp },
  down: { cls: "text-rose-600", Icon: TrendingDown },
  same: { cls: "text-slate-500", Icon: Minus },
};

function StatTile({ icon, iconClass, title, metric, days, detail }) {
  const { cls, Icon } = TREND_STYLE[changeTrend(metric?.change)];
  return (
    <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm">
      <div className="flex items-center gap-3 mb-3">
        <div className={`p-3 rounded-xl ${iconClass}`}>{icon}</div>
        <span className="text-slate-600 font-medium leading-snug">{title}</span>
      </div>
      <div className="text-3xl sm:text-4xl font-black text-slate-900">{metric?.current ?? 0}</div>
      <p className={`mt-2 flex items-center gap-1.5 text-sm font-bold ${cls}`}>
        <Icon className="w-4 h-4" /> {changeText(metric?.change ?? 0, days)}
      </p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}

function DailyViews({ daily }) {
  const bars = dailyBars(daily);
  if (bars.every((b) => b.views === 0)) return null;
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <h3 className="font-bold text-slate-900 mb-4">Visitas día por día</h3>
      <div className="flex items-end gap-[2px] h-28" aria-hidden="true">
        {bars.map((b) => (
          <div key={b.date} className="flex-1 h-full flex items-end" title={`${b.date}: ${b.views} visitas`}>
            <div className="w-full rounded-t bg-blue-500" style={{ height: `${Math.max(b.height, b.views ? 4 : 0)}%` }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-slate-400">
        <span>{bars[0]?.date.split("-").reverse().slice(0, 2).join("/")}</span>
        <span>Hoy</span>
      </div>
    </div>
  );
}

function TopProperties({ items }) {
  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
      <h3 className="font-bold text-slate-900 mb-4">Tus propiedades más vistas</h3>
      {items.length === 0 ? (
        <p className="text-sm text-slate-500">Todavía no hay visitas en este período.</p>
      ) : (
        <ol className="space-y-3">
          {items.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3">
              <span className="w-6 text-center font-black text-slate-400">{i + 1}</span>
              {p.image_url ? (
                <img src={p.image_url} alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
              ) : (
                <div className="w-14 h-14 rounded-xl bg-slate-100 flex-shrink-0" />
              )}
              <div className="min-w-0">
                <Link to={`/property/${p.id}`} className="block truncate font-bold text-slate-800 hover:text-blue-600">
                  {p.title}
                </Link>
                <p className="text-sm text-slate-500">
                  {p.views} {p.views === 1 ? "visita" : "visitas"} · {p.contacts} {p.contacts === 1 ? "contacto" : "contactos"}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** "Cómo les va a tus propiedades": pocas cifras claras para el anunciante (v2.1). */
export default function OwnerStatsPanel() {
  const [days, setDays] = useState(30);
  const { data: stats, isLoading, isError } = useOwnerStats(days);
  const tip = noViewsTip(stats?.published_without_views ?? 0);

  return (
    <section className="mb-6 md:mb-10 space-y-4 md:space-y-6" aria-labelledby="owner-stats-title">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 id="owner-stats-title" className="text-2xl font-bold text-slate-900">Cómo les va a tus propiedades</h2>
          <p className="text-slate-500 text-sm">Un resumen simple de quién mira y quién te contacta.</p>
        </div>
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1" role="group" aria-label="Período">
          {STATS_PERIODS.map((p) => (
            <button
              key={p.days}
              type="button"
              onClick={() => setDays(p.days)}
              aria-pressed={days === p.days}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${days === p.days ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {isError ? (
        <p className="text-sm text-rose-600">No pudimos cargar tus estadísticas. Probá de nuevo en un rato.</p>
      ) : isLoading || !stats ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="h-40 rounded-3xl bg-slate-100 animate-pulse" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-6">
            <StatTile
              icon={<Eye className="w-6 h-6" />}
              iconClass="bg-blue-50 text-blue-600"
              title="Veces que vieron tus propiedades"
              metric={stats.totals.views}
              days={days}
            />
            <StatTile
              icon={<MessageSquare className="w-6 h-6" />}
              iconClass="bg-green-50 text-green-600"
              title="Contactos que recibiste"
              metric={stats.totals.contacts}
              days={days}
              detail={channelsText(stats.contacts_by_channel)}
            />
            <StatTile
              icon={<Heart className="w-6 h-6" />}
              iconClass="bg-rose-50 text-rose-600"
              title="Veces que guardaron tus propiedades en favoritos"
              metric={stats.totals.favorites}
              days={days}
            />
          </div>

          {tip && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <Lightbulb className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p>{tip}</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopProperties items={stats.top_properties ?? []} />
            <DailyViews daily={stats.daily_views ?? []} />
          </div>
        </>
      )}
    </section>
  );
}
