import { afterEach, describe, expect, test, vi } from "vitest";
import { getEntrenamientos } from "./entrenamientosService";
import { fetchJson } from "./apiClient";
import entrenamientosJson from "../data/entrenamientos.json";

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("entrenamientosService", () => {
    test("obtiene la lista de entrenamientos correctamente", async () => {
        const data = await getEntrenamientos();
        expect(data).toEqual(entrenamientosJson);
    });

    test("lanza un error específico cuando la API responde 404", async () => {
        await expect(getEntrenamientos("404")).rejects.toThrow(
            "No se han encontrado entrenamientos"
        );
    });

    test("lanza un error específico cuando la API responde 500", async () => {
        await expect(getEntrenamientos("500")).rejects.toThrow(
            "El servidor no responde"
        );
    });

    test("lanza error desconocido ante otros códigos HTTP de error", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({ ok: false, status: 418 })
        );

        await expect(getEntrenamientos()).rejects.toThrow("Error desconocido");
    });

    test("lanza un mensaje de error cuando falla la conexión de red", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn().mockRejectedValue(new TypeError("Failed to fetch"))
        );

        await expect(getEntrenamientos()).rejects.toThrow(
            "Error al cargar entrenamientos, intente más tarde."
        );
    });
});

describe("apiClient", () => {
    test("usa mensajes por defecto para errores 404, 500 y de red", async () => {
        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404 }));
        await expect(fetchJson("/recurso")).rejects.toThrow("Recurso no encontrado");

        vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
        await expect(fetchJson("/recurso")).rejects.toThrow("El servidor no responde");

        vi.stubGlobal(
            "fetch",
            vi.fn().mockRejectedValue(new TypeError("Network failure"))
        );
        await expect(fetchJson("/recurso")).rejects.toThrow(
            "Error de conexión, intente más tarde."
        );
    });
});
