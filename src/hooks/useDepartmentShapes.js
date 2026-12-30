import { useQuery } from "@tanstack/react-query";
import { readDepartmentShapes } from "./useNoaCatalog";

/** Contornos simplificados de los departamentos del NOA para validar el pin (spec property/location_pin). */
export const useDepartmentShapes = () => useQuery({
  queryKey: ["noa-department-shapes"],
  queryFn: ({ signal }) => readDepartmentShapes(signal),
  staleTime: Infinity,
}).data?.departments ?? null;
