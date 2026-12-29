import { it } from "vitest";

/**
 * Falla conocida del mapa (auditoría 2026-12-29). El cuerpo describe el comportamiento CORRECTO:
 * mientras la falla exista el test pasa; al arreglarla se pone en rojo y hay que cambiar
 * `knownFailure(...)` por `it(...)`. El número remite al informe de la auditoría.
 */
// MAP_AUDIT_STRICT=1 muestra cada falla en rojo con su motivo.
const run = process.env.MAP_AUDIT_STRICT ? it : it.fails;
export const knownFailure = (number, name, body) => run(`[falla ${number}] ${name}`, body);
