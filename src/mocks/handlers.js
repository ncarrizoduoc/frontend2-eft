import { http, graphql, HttpResponse, delay } from 'msw';
import librosJson from '../data/libros.json';
import prestamosJson from '../data/prestamos.json';
import usuariosJson from '../data/usuarios.json';
import { API_BASE_URL } from '../services/apiClient';
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint';

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);

const libros = librosJson.flatMap((categoria) =>
    categoria.productos.map((producto) => ({
        ...producto,
        genero: categoria.genero,
    }))
);

export const handlers = [
    // Endpoint para obtener los libros
    http.get(`${API_BASE_URL}/libros`, async ({ request }) => {
        await delay(1000); // Esperar 1 segundo para simular espera
        const url = new URL(request.url);
        const error = url.searchParams.get('error');

        if (error === "404") {
            return HttpResponse.json({ message: "Not found" }, { status: 404 })

        } else if (error === "500") {
            return HttpResponse.json({ message: "Internal Server Error" }, { status: 500 })
        }

        return HttpResponse.json(libros);
    }),

    // Endpoint para obtener los usuarios
    http.get(`${API_BASE_URL}/usuarios`, async ({ request }) => {
        await delay(1000); // Esperar 1 segundo para simular espera
        const url = new URL(request.url);
        const error = url.searchParams.get('error');

        if (error === "404") {
            return HttpResponse.json({ message: "Not found" }, { status: 404 })

        } else if (error === "500") {
            return HttpResponse.json({ message: "Internal Server Error" }, { status: 500 })
        }

        return HttpResponse.json(usuariosJson);
    }),

    apiGraphql.query("ObtenerLibro", async ({ variables }) => {
        await delay(1000);

        if (variables?.simularError) {
            return HttpResponse.json({
                errors: [
                    {
                        message: "No se pudo obtener información del libro buscado.",
                        extensions: { code: "ERROR_SIMULADO" },
                    },
                ],
            }, { status: 404 });
        }

        const libro = libros.find(
            (item) => String(item.isbn) === String(variables?.isbn)
        );

        if (!libro) {
            return HttpResponse.json({
                data: {
                    libro: null,
                },
            });
        }

        const prestamos = prestamosJson
            .filter((prestamo) => String(prestamo.isbnLibro) === String(libro.isbn))
            .map((prestamo) => ({
                ...prestamo,
                usuario: usuariosJson.find((usuario) => usuario.rut === prestamo.rutUsuario) ?? null,
            }));

        return HttpResponse.json({
            data: {
                libro: {
                    ...libro,
                    prestamos,
                },
            },
        });
    }),

    apiGraphql.query("ObtenerUsuario", async ({ variables }) => {
        await delay(1000);

        if (variables?.simularError) {
            return HttpResponse.json({
                errors: [
                    {
                        message: "No se pudo obtener información del usuario buscado.",
                        extensions: { code: "ERROR_SIMULADO" },
                    },
                ],
            }, { status: 404 });
        }

        const usuario = usuariosJson.find(
            (item) => String(item.rut) === String(variables?.rut)
        );

        if (!usuario) {
            return HttpResponse.json({
                data: {
                    usuario: null,
                },
            });
        }

        const prestamos = prestamosJson
            .filter((prestamo) => String(prestamo.rutUsuario) === String(usuario.rut))
            .map((prestamo) => ({
                ...prestamo,
                libro: libros.find((libro) => String(libro.isbn) === String(prestamo.isbnLibro)) ?? null,
            }));

        return HttpResponse.json({
            data: {
                usuario: {
                    ...usuario,
                    prestamos,
                },
            },
        });
    })
]