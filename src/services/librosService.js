import { fetchJson } from "./apiClient";

const ERROR_MESSAGES = {
    404: "No se han encontrado libros",
    500: "El servidor no responde",
    network: "Error al cargar libros, intente más tarde.",
};

export function getLibros(signal) {
    return fetchJson("/libros", {
        signal,
        errorMessages: ERROR_MESSAGES,
    });
}
