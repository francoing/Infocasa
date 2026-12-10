import React from "react";
import { CopyCheck, Plus } from "lucide-react";
import PublishPropertyMenu from "./PublishPropertyMenu";

/**
 * Acciones del encabezado del panel para quien publica: "Detectar duplicadas" (v2.1) y
 * "Publicar propiedad" (deshabilitado sin plan o sin cupo).
 */
export default function SellerHeaderActions({ canPublish, noPropsLeft, onImportCsv, onDetectDuplicates }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
      <button
        type="button"
        onClick={onDetectDuplicates}
        className="inline-flex items-center justify-center gap-2 px-3 sm:px-5 py-3 rounded-xl text-sm sm:text-base font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm transition-all"
      >
        <CopyCheck className="w-5 h-5" /> Detectar duplicadas
      </button>
      {canPublish ? (
        <PublishPropertyMenu onImportCsv={onImportCsv} />
      ) : (
        <span
          className="inline-flex items-center justify-center gap-2 px-3 sm:px-6 py-3 rounded-xl text-sm sm:text-base font-bold bg-slate-200 text-slate-400 cursor-not-allowed select-none shadow-sm"
          title={noPropsLeft ? "Alcanzaste el límite de propiedades de tu plan" : "Necesitás un plan activo para publicar"}
        >
          <Plus className="w-5 h-5" /> Publicar propiedad
        </span>
      )}
    </div>
  );
}
