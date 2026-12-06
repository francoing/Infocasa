import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { List } from "lucide-react";
import ExploreMap from "../components/ExploreMap";
import SearchFilters from "../../search/components/SearchFilters";
import { useMapProperties } from "../../../hooks/useProperties";
import { useAgencies } from "../../../hooks/useAgencies";
import { usePropertyFormRefs } from "../../../hooks/usePropertyFormRefs";
import { findLocationFocus } from "../../../hooks/useLocationSearch.helpers";
import { readFilters, readFocus, searchToExploreUrl, updateFilter } from "../../search/search.helpers";
import { exploreToSearchUrl, pathOperationToApi } from "../explore.helpers";

// Filtros del mapa: query params (paridad con /search). Si la URL no trae `operation`,
// se siembra desde el segmento del path viejo `/explore/:operation` (enlaces de compat).
const readExploreFilters = (searchParams, pathOperation) => {
  const f = readFilters(searchParams);
  if (!searchParams.has("operation") && pathOperation) {
    f.operation = pathOperationToApi(pathOperation);
  }
  return f;
};

export default function ExplorePage() {
  const { operation: pathOperation } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState(() => readExploreFilters(searchParams, pathOperation));
  const setField = (key, value) => setForm((f) => updateFilter(f, key, value));

  useEffect(() => {
    setForm(readExploreFilters(searchParams, pathOperation));
  }, [searchParams, pathOperation]);

  const { agencies } = useAgencies();
  const { propertyTypes, locations, availableFeatures } = usePropertyFormRefs();

  const currentFilters = useMemo(
    () => readExploreFilters(searchParams, pathOperation),
    [searchParams, pathOperation]
  );

  // Marcadores del mapa: mismos filtros que el listado, pero SIN paginar. Pega a
  // /properties/map, que trae TODO lo que matchea de una. Ver spec.
  const status = useMapProperties(currentFilters);
  const { data: properties } = status;

  // Zoom: coords en la URL, o resolviendo la ubicación por texto desde el INVENTARIO
  // (mismas locations que alimentan el filtro) — sin depender de Geoapify.
  const effectiveFocus = useMemo(
    () => readFocus(currentFilters) || findLocationFocus(locations, currentFilters.location, currentFilters),
    [currentFilters, locations]
  );
  const markerCount = properties.filter(({ latitude, longitude }) => latitude != null && longitude != null).length;

  // Aplicar/Reset NAVEGAN a /explore (sin el segmento de compat) → operación 100% por query,
  // así "Todas" (sin `operation`) muestra todas las operaciones.
  const handleApplyFilters = () => {
    navigate(searchToExploreUrl(form));
  };

  const handleReset = () => {
    setForm(readFilters(new URLSearchParams()));
    navigate("/explore");
  };

  const handlePropertyClick = (propertyId) => navigate(`/property/${propertyId}`);

  return (
      <div className="mx-auto max-w-[1600px] px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        <section aria-label="Explorar mapa" className="min-w-0">
          <div className="grid min-w-0 gap-3 lg:grid-cols-[clamp(15.5rem,20vw,18rem)_minmax(0,1fr)] lg:gap-4">
            <SearchFilters form={form} applied={currentFilters} setField={setField} onApply={handleApplyFilters} onDismiss={() => setForm(currentFilters)}
              onReset={handleReset} onCrossView={(intent) => navigate(exploreToSearchUrl(intent))}
              crossViewLabel="Ver listado" crossViewIcon={List} agencies={agencies}
              propertyTypes={propertyTypes} locations={locations} availableFeatures={availableFeatures} sidebar />

            <ExploreMap properties={properties} markerCount={markerCount} focus={effectiveFocus} status={status}
              listUrl={exploreToSearchUrl(currentFilters)}
              areaToken={currentFilters.areaToken} onPropertyClick={handlePropertyClick} onReset={handleReset}
              onAreaChange={(areaToken) => navigate(searchToExploreUrl({ ...currentFilters, areaToken }))} />
          </div>
        </section>
      </div>
  );
}
