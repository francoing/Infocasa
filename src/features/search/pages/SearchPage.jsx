import React, { useEffect, useMemo, useState } from "react";
import { Search as SearchIcon, ChevronDown, MapPin, Sparkles } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Loader from "../../../common/components/Loader";
import Pagination from "../../../common/components/Pagination";
import PropertyCard from "../../../common/components/PropertyCard";
import { useProperties } from "../../../hooks/useProperties";
import { useAgencies } from "../../../hooks/useAgencies";
import { usePropertyFormRefs } from "../../../hooks/usePropertyFormRefs";
import MarketplaceFilters from "../components/MarketplaceFilters";
import SearchAreaBanner from "../components/SearchAreaBanner";
import MarketplaceLocationSearch from "../components/MarketplaceLocationSearch";
import TextPropertySearch from "../components/TextPropertySearch";
import { marketplaceLocationFilters } from "../marketplaceLocation.helpers";
import { applyTextFilters } from "../textSearch.helpers";
import { readFilters, readPage, filtersToUrlParams, searchToExploreUrl } from "../search.helpers";

function MarketplaceSearchHeader({ currentFilters, propertyTypes, locations, onApplyText, onChangeLocation }) {
  const [searchMode, setSearchMode] = useState("location");
  return (
    <header className="relative z-20 mb-5 grid items-start gap-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-8">
      <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">Propiedades disponibles</h1>
      <div className="grid min-w-0 items-start gap-2 sm:grid-cols-[auto_minmax(0,1fr)] lg:ml-auto lg:w-full lg:max-w-3xl">
        {import.meta.env.VITE_TEXT_SEARCH_ENABLED === "true" && (
          <div role="group" aria-label="Modo de búsqueda" className="inline-flex w-fit gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1">
            {[[ "location", "Ubicación", MapPin ], [ "ai", "Buscar con IA", Sparkles ]].map(([mode, label, Icon]) => (
              <button key={mode} type="button" aria-pressed={searchMode === mode} onClick={() => setSearchMode(mode)}
                className="inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-bold text-slate-600 hover:bg-stone-100 focus-visible:outline-blue-700 aria-pressed:bg-[#ffdc34] aria-pressed:text-slate-900">
                <Icon size={15} aria-hidden="true" />{label}
              </button>
            ))}
          </div>
        )}
        {searchMode === "ai" ? (
          <TextPropertySearch propertyTypes={propertyTypes} areaActive={Boolean(currentFilters.areaToken)}
            onApply={onApplyText} />
        ) : <div className="min-w-0 last:first:col-span-full"><MarketplaceLocationSearch filters={currentFilters} locations={locations} onChange={onChangeLocation} /></div>}
      </div>
    </header>
  );
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const { agencies } = useAgencies();
  const { propertyTypes, locations, availableFeatures } = usePropertyFormRefs();

  const currentFilters = useMemo(() => readFilters(searchParams), [searchParams]);
  const rawPage = searchParams.get("page");
  const page = readPage(rawPage);
  const { data: properties, meta, loading, error, areaUnavailable } = useProperties({ ...currentFilters, page });
  const outOfRange = !error && meta && page > meta.lastPage;

  useEffect(() => {
    if (!outOfRange && (rawPage === null || rawPage === String(page))) return;
    const next = new URLSearchParams(searchParams);
    const validPage = outOfRange ? meta.lastPage : page;
    if (validPage === 1) next.delete("page");
    else next.set("page", validPage);
    setSearchParams(next, { replace: true });
  }, [meta, outOfRange, page, rawPage, searchParams, setSearchParams]);

  const handleApplyFilters = (next) => {
    setSearchParams(filtersToUrlParams({ ...next, sort: currentFilters.sort }));
  };

  const handleReset = () => {
    setSearchParams({});
  };

  const handleLocationChange = (place) => {
    const next = marketplaceLocationFilters(currentFilters, place, locations);
    setSearchParams(filtersToUrlParams(next));
  };

  const handleSortChange = (value) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("page");
    if (value === "recent") nextParams.delete("sort");
    else nextParams.set("sort", value);
    setSearchParams(nextParams);
  };

  const handlePageChange = (newPage) => {
    const nextParams = new URLSearchParams(searchParams);
    if (newPage === 1) nextParams.delete("page");
    else nextParams.set("page", newPage);
    setSearchParams(nextParams);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      <MarketplaceSearchHeader currentFilters={currentFilters} propertyTypes={propertyTypes} locations={locations}
        onApplyText={(proposal) => handleApplyFilters(applyTextFilters(currentFilters, proposal))}
        onChangeLocation={handleLocationChange} />
      <div className="grid min-w-0 gap-4 lg:grid-cols-[clamp(15.5rem,20vw,18rem)_minmax(0,1fr)] lg:gap-5">
        <MarketplaceFilters applied={currentFilters} onApply={handleApplyFilters} onReset={handleReset}
          onMap={() => navigate(searchToExploreUrl(currentFilters))}
          agencies={agencies} propertyTypes={propertyTypes} locations={locations} availableFeatures={availableFeatures} />
        <section aria-label="Propiedades encontradas" className="min-w-0">
          <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-600" role="status">
              {loading || outOfRange ? "Buscando…" : !error && meta && `${meta.total} ${meta.total === 1 ? "propiedad" : "propiedades"}`}
            </p>
            <div className="flex gap-2">
              <div className="flex-1 md:flex-none flex items-center gap-2 md:gap-3 bg-white px-3 md:px-4 py-2.5 rounded-lg border border-slate-200 shadow-sm">
                <span className="hidden sm:inline text-sm font-medium text-slate-500 flex-shrink-0">Ordenar por:</span>
                <div className="relative flex-1 md:flex-none">
                  <select
                    aria-label="Ordenar por"
                    value={currentFilters.sort}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="appearance-none w-full bg-transparent border-none text-sm font-bold text-blue-600 focus:ring-0 cursor-pointer py-0 pl-1 pr-6 outline-none text-center sm:text-left"
                  >
                    <option value="recent">Más recientes</option>
                    <option value="price_asc">Precio: Menor a Mayor</option>
                    <option value="price_desc">Precio: Mayor a Menor</option>
                  </select>
                  <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-600 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          <SearchAreaBanner token={currentFilters.areaToken} unavailable={areaUnavailable}
            onClear={() => setSearchParams(filtersToUrlParams({ ...currentFilters, areaToken: "" }))}
            onMap={() => navigate(searchToExploreUrl(currentFilters))} />
          {error && !areaUnavailable && (
            <div role="alert" className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 mb-8">
              Hubo un error al cargar las propiedades.
            </div>
          )}

          {(loading || outOfRange) && (
            <Loader inline className="py-32" />
          )}
          {!loading && !outOfRange && !error && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {properties.length > 0 ? (
                properties.map((prop) => <PropertyCard key={prop.id} property={prop} />)
              ) : (
                <div className="col-span-full py-20 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                  <div className="max-w-xs mx-auto">
                    <SearchIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-900 mb-2">No encontramos resultados</h3>
                    <p className="text-slate-500 text-sm">Intenta ajustar tus filtros o restablecer la búsqueda.</p>
                    {currentFilters.neighborhood && <button type="button" className="mt-4 block w-full text-blue-700 font-bold hover:underline"
                      onClick={() => handleApplyFilters({ ...currentFilters, neighborhood: "", exactNeighborhood: false })}>
                      Buscar sin limitar el barrio
                    </button>}
                    <button onClick={handleReset} className="mt-6 text-blue-600 font-bold hover:underline">
                      Restablecer búsqueda
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {!loading && !outOfRange && !error && (
            <Pagination meta={meta} onPageChange={handlePageChange} className="mt-12"
              itemLabel="propiedades" hideNextOnLastPage />
          )}
        </section>
      </div>
    </div>
  );
}
