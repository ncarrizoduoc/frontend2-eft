import { fetchJson } from "./apiClient";

const ERROR_MESSAGES = {
    404: "No se han encontrado entrenamientos",
    500: "El servidor no responde",
    network: "Error al cargar entrenamientos, intente más tarde.",
};

export function getEntrenamientos(tipoError = "", signal) {
    const path = tipoError
        ? `/entrenamientos?error=${encodeURIComponent(tipoError)}`
        : "/entrenamientos";

    return fetchJson(path, {
        signal,
        errorMessages: ERROR_MESSAGES,
    });
}
