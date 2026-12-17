import { fetchJson } from "./apiClient";

const ERROR_MESSAGES = {
    404: "No se han encontrado libros",
    500: "El servidor no responde",
    network: "Error al cargar libros, intente más tarde.",
};

export function getLibros(tipoError = "", signal) {
    const path = tipoError
        ? `/libros?error=${encodeURIComponent(tipoError)}`
        : "/libros";

    return fetchJson(path, {
        signal,
        errorMessages: ERROR_MESSAGES,
    });
}
