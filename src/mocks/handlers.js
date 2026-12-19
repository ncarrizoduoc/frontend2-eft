import { http, graphql, HttpResponse, delay } from 'msw';
import librosJson from '../data/libros.json';
import prestamosJson from '../data/prestamos.json';
import usuariosJson from '../data/usuarios.json';
import { API_BASE_URL } from '../services/apiClient';
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint';

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT);
// Tiempo de delay según entorno (despliegue vs prueba). No hay delay en pruebas
const MOCK_DELAY_MS = import.meta.env.MODE === 'test' ? 0 : 1000;

const libros = librosJson.flatMap((categoria) =>
    categoria.productos.map((producto) => ({
        ...producto,
        genero: categoria.genero,
    }))
);

export const handlers = [
    // Endpoint para obtener los libros
    http.get(`${API_BASE_URL}/libros`, async () => {
        await delay(MOCK_DELAY_MS); // Esperar 1 segundo para simular espera
        return HttpResponse.json(libros);
    }),

    // Endpoint para obtener los usuarios
    http.get(`${API_BASE_URL}/usuarios`, async () => {
        await delay(MOCK_DELAY_MS); // Esperar 1 segundo para simular espera
        return HttpResponse.json(usuariosJson);
    }),

    // Consulta GraphQL para obtener información detallada de libro (y usuarios con préstamo)
    apiGraphql.query("ObtenerLibro", async ({ variables }) => {
        await delay(MOCK_DELAY_MS);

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

    // Consulta GraphQL para obtener información detallada de usuario (y libros prestados)
    apiGraphql.query("ObtenerUsuario", async ({ variables }) => {
        await delay(MOCK_DELAY_MS);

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