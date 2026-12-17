import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Pagination from "../../../common/components/Pagination";
import { STATUS_LABELS, labelFor } from "../../../hooks/adminMetrics.helpers";
import { useAdminPropertiesList, useDebouncedValue, useMetricFilterOptions } from "../../../hooks/useAdminMetrics";
import PropertyFilterFields, { EMPTY_PROPERTY_FILTERS } from "./metrics/PropertyFilterFields";

const formatPrice = (p) => `${p.priceCurrency || "USD"} ${Number(p.price || 0).toLocaleString("es-AR")}`;

/**
 * Tab admin: moderación de propiedades (ver / editar / dar de baja) con filtros (texto, operación,
 * tipo, zona, provincia, ciudad, inmobiliaria, publicador, estado) y paginado del backend.
 */
export default function AdminPropertiesTab({ onDeleteProperty }) {
  const [filters, setFilters] = useState(EMPTY_PROPERTY_FILTERS);
  const [page, setPage] = useState(1);
  const debounced = useDebouncedValue(filters);
  const options = useMetricFilterOptions();
  const { data, isLoading, isFetching } = useAdminPropertiesList(debounced, page);
  const items = data?.items ?? [];

  useEffect(() => setPage(1), [debounced]);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <PropertyFilterFields value={filters} onChange={setFilters} options={options.data} />
        {data?.meta && (
          <p className="mt-3 text-[11px] font-bold text-slate-500">
            {data.meta.total.toLocaleString("es-AR")} propiedades encontradas
          </p>
        )}
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className={isFetching ? "overflow-x-auto opacity-60" : "overflow-x-auto"}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-widest">
                <th className="p-4">Propiedad</th>
                <th className="p-4">Publicador</th>
                <th className="p-4">Precio</th>
                <th className="p-4">Estado</th>
                <th className="p-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">Cargando propiedades…</td></tr>
              ) : items.length > 0 ? (
                items.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img src={p.imageUrl} alt="" className="w-12 h-10 rounded-lg object-cover" />
                        <div>
                          <Link to={`/property/${p.id}`} className="font-bold text-slate-900 text-sm hover:text-blue-600 transition-colors line-clamp-1">{p.title}</Link>
                          <p className="text-[10px] text-slate-500 font-medium truncate w-40">#{p.id} · {p.location}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-xs font-bold text-slate-700">{p.owner?.name || "Desconocido"}</td>
                    <td className="p-4 text-sm font-black text-slate-900 whitespace-nowrap">{formatPrice(p)}</td>
                    <td className="p-4">
                      <span className="text-[10px] px-2 py-1 rounded-full font-bold uppercase bg-blue-100 text-blue-700">{labelFor(STATUS_LABELS, p.status)}</span>
                    </td>
                    <td className="p-4 text-right space-x-2 whitespace-nowrap">
                      <Link to={`/property/${p.id}`} className="inline-block text-xs font-bold px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-all">
                        Ver
                      </Link>
                      <Link to={`/dashboard/properties/edit/${p.id}`} className="inline-block text-xs font-bold px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-all">
                        Editar
                      </Link>
                      <button
                        onClick={() => onDeleteProperty(p.id)}
                        className="text-xs font-bold px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No hay propiedades con estos filtros.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-3">
          <Pagination meta={data?.meta} onPageChange={setPage} itemLabel="propiedades" />
        </div>
      </div>
    </div>
  );
}
