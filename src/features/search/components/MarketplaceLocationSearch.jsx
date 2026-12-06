import { useMemo } from "react";
import TerritorySearch from "../../explore/components/TerritorySearch";
import { useNoaManifest } from "../../../hooks/useNoaCatalog";
import { useSearchArea } from "../../../hooks/useSearchArea";
import { inventoryPlaces } from "../marketplaceLocation.helpers";

const kinds = ["province", "department", "locality", "neighborhood"];

export default function MarketplaceLocationSearch({ filters, locations, onChange }) {
  const manifest = useNoaManifest();
  const areaKey = filters.areaToken.startsWith("territory:") ? filters.areaToken : "";
  const { area } = useSearchArea(areaKey);
  const extraPlaces = useMemo(() => inventoryPlaces(locations), [locations]);
  const name = area.data?.territory?.name || filters.neighborhood || filters.location || filters.department || filters.province;

  return <TerritorySearch manifest={manifest.data} kinds={kinds} extraPlaces={extraPlaces}
    label="Buscar propiedades por ubicación" placeholder="Buscá una localidad, barrio o provincia"
    selected={name ? { name } : null} onPick={onChange} onClear={() => onChange(null)} />;
}
