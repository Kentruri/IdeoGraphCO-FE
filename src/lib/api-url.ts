/**
 * Raíz versionada del backend (p. ej. `https://api.ideographco.dev/api/v1`).
 * Aparte del servicio de RTK Query para poder leerla también desde el servidor.
 */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
