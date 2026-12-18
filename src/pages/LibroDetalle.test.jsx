import { describe, expect, test } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'
import { graphql, HttpResponse } from 'msw'
import { server } from '../test/setup'
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint'
import LibroDetalle from './LibroDetalle.jsx'

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT)
const ISBN_PRUEBA = '9784829103745'

function renderLibroDetalle(isbn = ISBN_PRUEBA) {
    const client = new ApolloClient({
        link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
        cache: new InMemoryCache({ addTypename: false }),
    })

    return render(
        <ApolloProvider client={client}>
            <MemoryRouter initialEntries={[`/libros/${isbn}`]}>
                <Routes>
                    <Route path="/libros/:isbn" element={<LibroDetalle />} />
                </Routes>
            </MemoryRouter>
        </ApolloProvider>
    )
}

describe('LibroDetalle', () => {
    test('muestra el estado de carga inicial con el botón de volver y recargar deshabilitado', () => {
        renderLibroDetalle()

        expect(screen.getByRole('link', { name: 'Volver a Libros' })).toHaveAttribute('href', '/libros')
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeDisabled()
        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.getByText('Cargando datos del libro...')).toBeInTheDocument()
    })

    test('carga y muestra correctamente la información del libro y sus préstamos', async () => {
        renderLibroDetalle()

        expect(
            await screen.findByRole('heading', { level: 1, name: 'Crónicas Marcianas' })
        ).toBeInTheDocument()
        expect(screen.queryByRole('status')).not.toBeInTheDocument()

        // Datos del libro
        expect(screen.getByText('Fantasía y Ciencia Ficción')).toBeInTheDocument()
        expect(screen.getByText(`ISBN: ${ISBN_PRUEBA}`)).toBeInTheDocument()
        expect(screen.getByText('Ray Bradbury')).toBeInTheDocument()
        expect(screen.getByRole('img', { name: 'Imagen de Crónicas Marcianas' })).toHaveAttribute(
            'src',
            'https://picsum.photos/seed/cronicasmarcianas/300/300'
        )

        // Unidades disponibles (25 - 2 = 23) y prestadas (2)
        expect(screen.getByText('23')).toBeInTheDocument()
        expect(screen.getByText('2')).toBeInTheDocument()

        // Préstamos y usuarios asociados
        expect(screen.getByText('Préstamo #2')).toBeInTheDocument()
        expect(screen.getByText('Ana López')).toBeInTheDocument()
        expect(screen.getByText('11.111.111-1')).toBeInTheDocument()
        expect(screen.getByText('2024-06-03')).toBeInTheDocument()
        expect(screen.getByText('2024-06-17')).toBeInTheDocument()

        expect(screen.getByText('Préstamo #7')).toBeInTheDocument()
        expect(screen.getByText('Juan Pérez')).toBeInTheDocument()
        expect(screen.getByText('22.222.222-2')).toBeInTheDocument()
        expect(screen.getByText('2024-06-02')).toBeInTheDocument()
        expect(screen.getByText('2024-06-16')).toBeInTheDocument()
    })

    test('permite volver a cargar los datos del libro al presionar el botón Volver a cargar', async () => {
        const user = userEvent.setup()
        let llamadas = 0

        server.use(
            apiGraphql.query('ObtenerLibro', () => {
                llamadas += 1
                return HttpResponse.json({
                    data: {
                        libro: {
                            isbn: ISBN_PRUEBA,
                            nombre: 'Crónicas Marcianas',
                            autor: 'Ray Bradbury',
                            genero: 'Fantasía y Ciencia Ficción',
                            url: 'https://picsum.photos/seed/cronicasmarcianas/300/300',
                            stock: 25,
                            descripcion: 'Descripción de prueba.',
                            prestamos: [],
                        },
                    },
                })
            })
        )

        renderLibroDetalle()
        await screen.findByRole('heading', { level: 1, name: 'Crónicas Marcianas' })
        expect(llamadas).toBe(1)

        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))
        await waitFor(() => expect(llamadas).toBe(2))
        expect(screen.getByRole('heading', { level: 1, name: 'Crónicas Marcianas' })).toBeInTheDocument()
    })

    test('muestra mensaje de error cuando falla la consulta GraphQL', async () => {
        server.use(
            apiGraphql.query('ObtenerLibro', () =>
                HttpResponse.json({
                    errors: [{ message: 'Error al consultar el libro' }],
                })
            )
        )

        renderLibroDetalle()

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(screen.getByText('Error al cargar el libro. Intente más tarde')).toBeInTheDocument()
        expect(screen.getByText('Causa del error: Error al consultar el libro')).toBeInTheDocument()
    })
})
