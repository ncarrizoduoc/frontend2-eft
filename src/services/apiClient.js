export const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || `${import.meta.env.BASE_URL}api`
).replace(/\/$/, "");

export async function fetchJson(path, { signal, errorMessages = {} } = {}) {
    try {
        const respuesta = await fetch(`${API_BASE_URL}${path}`, { signal });

        if (!respuesta.ok) {
            if (respuesta.status === 404) {
                throw new Error(errorMessages[404] ?? "Recurso no encontrado");
            }

            if (respuesta.status === 500) {
                throw new Error(errorMessages[500] ?? "El servidor no responde");
            }

            throw new Error(errorMessages.default ?? "Error desconocido");
        }

        return await respuesta.json();
    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error(
                errorMessages.network ?? "Error de conexión, intente más tarde.",
                { cause: error }
            );
        }

        throw error;
    }
}
