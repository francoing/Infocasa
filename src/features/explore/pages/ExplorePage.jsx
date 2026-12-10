import React, { useMemo } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import ExploreFilterControls from "../components/ExploreFilterControls";
import ExploreMap from "../components/ExploreMap";
import SearchFilters from "../../search/components/SearchFilters";
import { useMapProperties } from "../../../hooks/useProperties";
import { useAgencies } from "../../../hooks/useAgencies";
import { usePropertyFormRefs } from "../../../hooks/usePropertyFormRefs";
import { findLocationFocus } from "../../../hooks/useLocationSearch.helpers";
import { readFilters, readFocus, searchToExploreUrl } from "../../search/search.helpers";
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

  // Aplicar/Reset NAVEGAN a /explore (sin el segmento de compat) → operación 100% por query,
  // así "Todas" (sin `operation`) muestra todas las operaciones.
  const handleApplyFilters = (filters) => navigate(searchToExploreUrl(filters));
  const handleReset = () => navigate("/explore");

  const handlePropertyClick = (propertyId) => navigate(`/property/${propertyId}`);

  return (
      <div className="mx-auto max-w-[1600px] px-4 py-3 sm:px-6 sm:py-4 lg:px-8">
        <ExploreMap properties={properties} focus={effectiveFocus} status={status}
          listUrl={exploreToSearchUrl(currentFilters)} filterProvince={currentFilters.province}
          directLocationSearch={Boolean(currentFilters.department || currentFilters.location || currentFilters.neighborhood || effectiveFocus)}
          areaToken={currentFilters.areaToken} onPropertyClick={handlePropertyClick} onReset={handleReset}
          onAreaChange={(areaToken) => navigate(searchToExploreUrl({ ...currentFilters, areaToken }))}
          renderFilters={({ trail, summary }) => (
            <SearchFilters applied={currentFilters} onApply={handleApplyFilters} agencies={agencies}
              propertyTypes={propertyTypes} locations={locations} availableFeatures={availableFeatures}
              renderControls={(dialog) => <ExploreFilterControls {...dialog} applied={currentFilters}
                propertyTypes={propertyTypes} trail={trail} summary={summary} />} />
          )} />
      </div>
  );
}
