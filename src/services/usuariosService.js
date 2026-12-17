import { fetchJson } from "./apiClient";

const ERROR_MESSAGES = {
    404: "No se han encontrado usuarios",
    500: "El servidor no responde",
    network: "Error al cargar usuarios, intente más tarde.",
};

export function getUsuarios(tipoError = "", signal) {
    const path = tipoError
        ? `/usuarios?error=${encodeURIComponent(tipoError)}`
        : "/usuarios";

    return fetchJson(path, {
        signal,
        errorMessages: ERROR_MESSAGES,
    });
}
