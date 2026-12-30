import React, { useState } from "react";
import { Link } from "react-router-dom";
import { 
  MapPin, Eye, Heart, ExternalLink, Edit, Trash2, 
  ChevronDown, ChevronUp, TrendingDown, Percent, 
  Loader2, QrCode, Coins, Pause, Play, Star, Archive, Send
} from "lucide-react";
import QrModal from "./QrModal";

const STATUS_LABELS = { published: "Publicada", paused: "Pausada", draft: "Borrador", pending_approval: "En revisión", archived: "Archivada" };

const TIER_BADGES = {
  premium: { label: "Súper destacada", className: "bg-red-50 text-red-600" },
  featured: { label: "Destacada", className: "bg-amber-50 text-amber-600" },
};

/** Panel expandible de reducción de precio (dentro de PropertyRow). */
function PriceReductionPanel({ prop, reductionPercent, setReductionPercent, reductionCustom, setReductionCustom, reducingId, onReducePrice }) {
  const isReducing = reducingId === prop.id;
  const hasCustom = !!reductionCustom[prop.id];

  return (
    <div className="bg-slate-50/50 p-6 border-t border-slate-100 flex flex-col md:flex-row justify-between gap-6">
      <div className="flex-1">
        <h4 className="font-bold text-slate-900 text-sm mb-1">Ajustar Precio (Reducción Directa)</h4>
        <p className="text-slate-500 text-xs">Aplica una reducción porcentual al valor de venta y registra un badge visual de descuento en la publicación.</p>
        {prop.priceHistory?.length > 0 && (
          <div className="mt-3 space-y-1">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Historial de rebajas:</p>
            {prop.priceHistory.map((h, i) => (
              <p key={i} className="text-xs font-semibold text-green-600">
                Rebaja del {h.percentage}% (USD {h.oldPrice.toLocaleString()} → USD {h.newPrice.toLocaleString()}) el {new Date(h.date).toLocaleDateString()}
              </p>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-4 flex-shrink-0">
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Descuento</span>
          <div className="flex gap-2">
            {[5, 10, 15].map((pct) => (
              <button
                key={pct}
                onClick={() => setReductionPercent(pct)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${reductionPercent === pct && !hasCustom ? "bg-amber-600 text-white" : "bg-white border border-slate-200 text-slate-600 hover:border-slate-300"}`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Otro % / Aplicar</span>
          <div className="flex items-center gap-2">
            <div className="relative w-28">
              <input
                type="number"
                placeholder="% personalizado"
                value={reductionCustom[prop.id] || ""}
                onChange={(e) => setReductionCustom((prev) => ({ ...prev, [prop.id]: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-amber-600 outline-none text-xs font-bold"
              />
              <Percent className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
            </div>
            <button
              onClick={() => onReducePrice(prop)}
              disabled={isReducing || (!hasCustom && !reductionPercent)}
              className="px-5 py-2 bg-red-600 text-white rounded-xl font-bold text-xs hover:bg-red-700 transition-all disabled:opacity-50 flex items-center gap-1"
            >
              {isReducing ? <Loader2 className="w-3 h-3 animate-spin" /> : <TrendingDown className="w-3 h-3" />}
              Aplicar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TierBadge({ type }) {
  const badge = TIER_BADGES[type];
  if (!badge) return null;
  return (
    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap ${badge.className}`}>
      {badge.label}
    </span>
  );
}

/** Google ubica la dirección lejos del pin (spec property/google_pin_check). */
function LocationReviewBadge({ prop }) {
  if (prop.locationReviewMeters == null) return null;
  return (
    <Link to={`/dashboard/properties/edit/${prop.id}`} title="La dirección y el pin del mapa no coinciden"
      className="flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700 hover:underline">
      <MapPin className="h-3 w-3" aria-hidden="true" /> Revisar ubicación
    </Link>
  );
}

function ArchivedNotice({ deletesAt }) {
  return (
    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-amber-700">
      <Archive className="w-3.5 h-3.5" />
      Archivada por suscripción vencida.
      {deletesAt && ` Se elimina el ${new Date(deletesAt).toLocaleDateString()} si no renovás.`}
    </p>
  );
}

/** Destacar (si todavía no lo está) y asignar InfoMonedas: solo publicadas o pausadas (spec backend featured_and_archive). */
function BoostActions({ prop, onFeature, onAssignInfocoins }) {
  return (
    <>
      {!prop.isFeatured && (
        <button onClick={() => onFeature?.(prop)} className="p-3 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-xl transition-all" title="Destacar (usa 1 destacado)">
          <Star className="w-5 h-5" />
        </button>
      )}
      <button onClick={() => onAssignInfocoins(prop)} className="p-3 text-slate-400 hover:text-yellow-600 hover:bg-yellow-50 rounded-xl transition-all" title="Asignar InfoMonedas">
        <Coins className="w-5 h-5" />
      </button>
    </>
  );
}

const rowFrameClass = (selected) =>
  `bg-white rounded-2xl border shadow-sm overflow-hidden ${selected ? "border-emerald-400 ring-2 ring-emerald-100" : "border-slate-100"}`;

/** Casilla para "Publicar seleccionadas" (solo borradores). */
function DraftCheckbox({ prop, selected, onSelect }) {
  if (!onSelect || prop.status !== "draft") return null;
  return (
    <input
      type="checkbox"
      checked={!!selected}
      onChange={() => onSelect(prop.id)}
      aria-label={`Seleccionar ${prop.title}`}
      className="h-5 w-5 shrink-0 cursor-pointer accent-emerald-600 self-start md:self-center"
    />
  );
}

/** "Publicar" directo desde la fila, sin abrir Editar (solo borradores). */
function DraftPublishButton({ prop, onPublish }) {
  if (!onPublish || prop.status !== "draft") return null;
  return (
    <button
      type="button"
      onClick={() => onPublish(prop.id)}
      aria-label={`Publicar ${prop.title}`}
      className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-all"
    >
      <Send className="w-4 h-4" /> Publicar
    </button>
  );
}

/** Fila de una propiedad publicada: datos, métricas, acciones y reducción de precio. */
export default function PropertyRow({ 
  prop, expanded, onToggleExpand, onDelete, onAssignInfocoins, onFeature,
  onToggleStatus,
  // Borradores (spec dashboard/bulk_publish): selección para "Publicar seleccionadas" y botón "Publicar".
  selected, onSelect, onPublish,
  ...reduction
}) {
  const [qrOpen, setQrOpen] = useState(false);
  const isPublished = prop.status === "published";
  // Pausar/reanudar solo aplica a publicadas o pausadas; borradores y pendientes van por moderación.
  const canToggleStatus = isPublished || prop.status === "paused";
  const isArchived = prop.status === "archived";

  return (
    <>
      <div className={rowFrameClass(selected)}>
        <div className="p-4 flex flex-col md:flex-row items-center gap-6">
          <DraftCheckbox prop={prop} selected={selected} onSelect={onSelect} />
          <div className="w-full md:w-32 h-24 rounded-xl overflow-hidden flex-shrink-0">
            <img src={prop.imageUrl} alt={prop.title} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-slate-900 text-lg truncate">{prop.title}</h3>
              {prop.priceHistory?.length > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 bg-green-50 text-green-600 rounded-full uppercase whitespace-nowrap">
                  Precio reducido
                </span>
              )}
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap ${
                isPublished ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
              }`}>
                {STATUS_LABELS[prop.status] ?? prop.status}
              </span>
              <TierBadge type={prop.publicationType} />
              <LocationReviewBadge prop={prop} />
            </div>
            {isArchived && <ArchivedNotice deletesAt={prop.archiveDeletesAt} />}
            <p className="text-slate-500 text-sm flex items-center gap-1 mt-1">
              <MapPin className="w-4 h-4 text-slate-400" /> {prop.location}
            </p>
            <div className="flex items-center gap-4 mt-2">
              <p className="font-black text-slate-900">USD {prop.price.toLocaleString()}</p>
              <div className="flex items-center gap-3 ml-2 border-l border-slate-200 pl-4">
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-lg" title="Visitas">
                  <Eye className="w-3.5 h-3.5 text-blue-500" /> {prop.viewsCount || 0}
                </span>
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-lg" title="Favoritos">
                  <Heart className="w-3.5 h-3.5 text-red-500" /> {prop.favoritesCount || 0}
                </span>
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-lg" title="Escaneos QR">
                  <QrCode className="w-3.5 h-3.5 text-emerald-500" /> {prop.qrScansCount || 0}
                </span>
                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-50 px-2 py-1 rounded-lg" title="InfoMonedas asignadas">
                  <Coins className="w-3.5 h-3.5 text-yellow-500" /> {prop.infocoinsCount || 0}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-wrap">
            <DraftPublishButton prop={prop} onPublish={onPublish} />
            {canToggleStatus && (
            <button
              onClick={() => onToggleStatus(prop.id)}
              className={`p-3 rounded-xl transition-all ${
                isPublished
                  ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                  : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              }`}
              title={isPublished ? "Pausar publicación" : "Reanudar publicación"}
            >
              {isPublished ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            )}

            <Link to={`/property/${prop.id}`} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" title="Ver publicación" target="_blank">
              <ExternalLink className="w-5 h-5" />
            </Link>
            <button onClick={() => setQrOpen(true)} className="p-3 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all" title="Punto Infocasa (QR)">
              <QrCode className="w-5 h-5" />
            </button>
            {canToggleStatus && <BoostActions prop={prop} onFeature={onFeature} onAssignInfocoins={onAssignInfocoins} />}
            {!isArchived && (
              <Link to={`/dashboard/properties/edit/${prop.id}`} className="p-3 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all" title="Editar">
                <Edit className="w-5 h-5" />
              </Link>
            )}
            <button onClick={() => onDelete(prop.id)} className="p-3 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all" title="Eliminar">
              <Trash2 className="w-5 h-5" />
            </button>
            <button onClick={() => onToggleExpand(prop.id)} className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all" title="Ajustar Precio">
              {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {expanded && <PriceReductionPanel prop={prop} {...reduction} />}
      </div>
      {qrOpen && <QrModal property={prop} onClose={() => setQrOpen(false)} />}
    </>
  );
}
