import { useQuery } from "@tanstack/react-query";
import { api } from "../api/api";
import { queryClient } from "../lib/queryClient";
import { readPaginated } from "../lib/pagination";
import { buildProperty, buildMapMarker } from "./property.mappers";
import { buildSearchQueryString, buildMapQueryString } from "./properties.query";
import { chunkRanges, newUploadId } from "../features/property/videoUpload.helpers";

/** Normaliza una propiedad del backend (o `{data}`) al shape que consume la UI. */
export const mapProperty = (p) => {
  if (!p) return null;
  return buildProperty(p.data ? p.data : p);
};

/**
 * Propiedades para el MAPA: GET /properties/map (sin paginar) con los mismos filtros
 * que el listado. Trae TODO lo que matchea de una. Cada item trae coordinates.{lat,lng,exact}
 * → se mapea con buildMapMarker. Ver spec explore/map_filters_parity.
 */
export const useMapProperties = (filters = {}) => {
  const queryString = buildMapQueryString(filters);
  const queryKey = ["properties", "map", queryString];

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const res = await api.get(`/properties/map${queryString}`);
      const raw = res.data || [];
      return raw.map((p) => buildMapMarker(p.data ? p.data : p));
    },
  });

  return {
    data: query.data || [],
    loading: query.isLoading,
    error: query.error?.message || null,
    areaUnavailable: query.error?.code === "area_unavailable",
    refresh: () => queryClient.invalidateQueries({ queryKey }),
  };
};

export const useProperties = (filters = {}) => {
  const queryString = buildSearchQueryString(filters);
  const queryKey = ["properties", "search", queryString];

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      // Moneda nativa (sin conversión) y orden secundario por precio los resuelve
      // buildSearchQueryString; el backend impone "destacadas primero". Ver api-contract.md.
      return readPaginated(await api.get(`/properties/search${queryString}`), mapProperty);
    },
  });

  return { 
    data: query.data?.items || [],
    meta: query.data?.meta,
    loading: query.isLoading, 
    error: query.error?.message || null,
    areaUnavailable: query.error?.code === "area_unavailable",
    refresh: () => queryClient.invalidateQueries({ queryKey }) 
  };
};

export const fetchPropertyById = async (id) => {
  const res = await api.get(`/properties/${id}`);
  return mapProperty(res.data);
};

export const createProperty = async (propertyData) => {
  // propertyData puede ser FormData (multipart) u objeto JSON
  const res = await api.post("/properties", propertyData);
  queryClient.invalidateQueries({ queryKey: ["properties"] });
  queryClient.invalidateQueries({ queryKey: ["me_properties"] });
  return res;
};

export const updateProperty = async (id, propertyData) => {
  // propertyData puede ser FormData (multipart) u objeto JSON.
  // PHP/Laravel NO parsea cuerpos multipart en PUT/PATCH → usar POST con method
  // spoofing (_method=PUT): la ruta se resuelve como update y el body sí se lee.
  const isForm = propertyData instanceof FormData;
  if (isForm) propertyData.append("_method", "PUT");
  const res = isForm
    ? await api.post(`/properties/${id}`, propertyData)
    : await api.put(`/properties/${id}`, propertyData);
  queryClient.invalidateQueries({ queryKey: ["properties"] });
  queryClient.invalidateQueries({ queryKey: ["property", id] });
  queryClient.invalidateQueries({ queryKey: ["me_properties"] });
  return res;
};

/**
 * Sube archivos de imagen al endpoint dedicado (el POST/PUT de la propiedad no procesa imágenes).
 * Devuelve el array de imágenes creadas (en el orden enviado, cada una con `id`) para poder
 * mapear los Files nuevos a sus IDs al fijar el orden. Ver spec property/image_management.
 */
// Se sube de a tandas: con hasta 30 fotos un solo request supera los límites del servidor
// (nginx de prod: 20 MB por request; PHP: 20 archivos). 3 fotos × 5 MB = 15 MB por tanda.
// Las tandas van en orden para respetar order_index.
const IMAGE_UPLOAD_BATCH_SIZE = 3;

export const uploadPropertyImages = async (propertyId, files) => {
  if (!files || files.length === 0) return [];
  const created = [];
  for (let i = 0; i < files.length; i += IMAGE_UPLOAD_BATCH_SIZE) {
    const fd = new FormData();
    files.slice(i, i + IMAGE_UPLOAD_BATCH_SIZE).forEach(file => fd.append("files[]", file));
    const res = await api.post(`/properties/${propertyId}/images`, fd);
    // El endpoint devuelve un array plano (sin `data`); se acepta ambos por compatibilidad.
    created.push(...(Array.isArray(res) ? res : res?.data || []));
  }
  queryClient.invalidateQueries({ queryKey: ["property", propertyId] });
  queryClient.invalidateQueries({ queryKey: ["properties"] });
  queryClient.invalidateQueries({ queryKey: ["me_properties"] });
  return created;
};

/**
 * Sube un video en partes de 5 MB (ver spec backend properties/property_videos).
 * `onProgress(fraccion 0..1)` se llama después de cada parte. Devuelve el video creado
 * (status `processing`: el backend lo comprime a 720p en segundo plano).
 */
const uploadPropertyVideo = async (propertyId, file, onProgress) => {
  const ranges = chunkRanges(file.size);
  const uploadId = newUploadId();
  let created = null;
  for (let i = 0; i < ranges.length; i++) {
    const [start, end] = ranges[i];
    const fd = new FormData();
    fd.append("upload_id", uploadId);
    fd.append("chunk_index", i);
    fd.append("total_chunks", ranges.length);
    fd.append("chunk", file.slice(start, end), file.name);
    created = await api.post(`/properties/${propertyId}/videos`, fd);
    onProgress?.((i + 1) / ranges.length);
  }
  queryClient.invalidateQueries({ queryKey: ["property", propertyId] });
  return created;
};

/**
 * Sube varios videos uno detrás de otro. `onProgress(n, total, fraccion)` informa el avance
 * del video n (1-based). Si uno falla sigue con los demás; devuelve cuántos fallaron.
 */
export const uploadPropertyVideos = async (propertyId, files = [], onProgress) => {
  let failed = 0;
  for (let i = 0; i < files.length; i++) {
    try {
      await uploadPropertyVideo(propertyId, files[i], (fraction) => onProgress?.(i + 1, files.length, fraction));
    } catch (err) {
      console.error("Error subiendo video:", err);
      failed++;
    }
  }
  return failed;
};

/** Borra un video de una propiedad (y sus archivos en el servidor). */
export const deletePropertyVideo = async (propertyId, videoId) => {
  await api.delete(`/properties/${propertyId}/videos/${videoId}`);
  queryClient.invalidateQueries({ queryKey: ["property", propertyId] });
};

/** Borra una imagen existente de una propiedad. El backend promueve otra a portada si hacía falta. */
export const deletePropertyImage = async (propertyId, imageId) => {
  const res = await api.delete(`/properties/${propertyId}/images/${imageId}`);
  queryClient.invalidateQueries({ queryKey: ["property", propertyId] });
  queryClient.invalidateQueries({ queryKey: ["properties"] });
  queryClient.invalidateQueries({ queryKey: ["me_properties"] });
  return res;
};

/** Fija el orden de las imágenes; la primera del array queda como portada (`is_cover`). */
export const updatePropertyImagesOrder = async (propertyId, imageIds) => {
  if (!imageIds || imageIds.length === 0) return null;
  const res = await api.put(`/properties/${propertyId}/images/order`, { image_ids: imageIds });
  queryClient.invalidateQueries({ queryKey: ["property", propertyId] });
  queryClient.invalidateQueries({ queryKey: ["properties"] });
  queryClient.invalidateQueries({ queryKey: ["me_properties"] });
  return res;
};

export const getPropertiesByUser = async (userId, filters = {}) => {
  let queryParams = [];
  if (filters.search) {
    queryParams.push(`search=${encodeURIComponent(filters.search)}`);
  }
  if (filters.status) {
    queryParams.push(`status=${encodeURIComponent(filters.status)}`);
  }
  if (filters.operation) {
    queryParams.push(`operation=${encodeURIComponent(filters.operation)}`);
  }
  // El backend pagina con un máximo de 100 por página: recorremos todas las páginas
  // para que el tablero muestre (y cuente) todas las propiedades del usuario.
  queryParams.push(`per_page=${ME_PROPERTIES_PAGE_SIZE}`);
  const baseQuery = queryParams.join("&");

  const all = [];
  let page = 1;
  let lastPage = 1;
  do {
    const res = await api.get(`/me/properties?${baseQuery}&page=${page}`);
    const list = Array.isArray(res) ? res : res?.data || [];
    all.push(...list);
    lastPage = Number(res?.meta?.last_page) || 1;
    page += 1;
  } while (page <= lastPage && page <= ME_PROPERTIES_MAX_PAGES);

  return all.map(p => mapProperty(p));
};

/** Tamaño de página para /me/properties (tope del backend) y corte de seguridad del bucle. */
export const ME_PROPERTIES_PAGE_SIZE = 100;
const ME_PROPERTIES_MAX_PAGES = 50;
