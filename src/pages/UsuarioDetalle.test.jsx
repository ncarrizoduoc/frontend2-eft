import { describe, expect, test } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'
import { graphql, HttpResponse } from 'msw'
import { server } from '../test/setup'
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint'
import UsuarioDetalle from './UsuarioDetalle.jsx'

const apiGraphql = graphql.link(GRAPHQL_ENDPOINT)
const RUT_PRUEBA = '44.444.444-4'

function renderUsuarioDetalle(rut = RUT_PRUEBA) {
    const client = new ApolloClient({
        link: new HttpLink({ uri: GRAPHQL_ENDPOINT }),
        cache: new InMemoryCache({ addTypename: false }),
    })

    return render(
        <ApolloProvider client={client}>
            <MemoryRouter initialEntries={[`/usuarios/${rut}`]}>
                <Routes>
                    <Route path="/usuarios/:rut" element={<UsuarioDetalle />} />
                </Routes>
            </MemoryRouter>
        </ApolloProvider>
    )
}

describe('UsuarioDetalle', () => {
    test('muestra el estado de carga inicial con el botón de volver y recargar deshabilitado', () => {
        renderUsuarioDetalle()

        expect(screen.getByRole('link', { name: 'Volver a Usuarios' })).toHaveAttribute('href', '/usuarios')
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeDisabled()
        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.getByText('Cargando datos del usuario...')).toBeInTheDocument()
    })

    test('carga y muestra correctamente la información del usuario y sus préstamos', async () => {
        renderUsuarioDetalle()

        expect(
            await screen.findByRole('heading', { level: 1, name: 'Carlos Muñoz' })
        ).toBeInTheDocument()
        expect(screen.queryByRole('status')).not.toBeInTheDocument()

        // Datos del usuario y cantidad de libros en préstamo
        expect(screen.getByText(RUT_PRUEBA)).toBeInTheDocument()
        expect(screen.getByText('carlos.munoz@example.com')).toBeInTheDocument()
        expect(screen.getByText('2')).toBeInTheDocument()

        // Préstamos y libros asociados
        const linksLibro = screen.getAllByRole('link', { name: 'Ver libro' })
        expect(linksLibro).toHaveLength(2)

        expect(screen.getByText('Préstamo #14')).toBeInTheDocument()
        expect(screen.getByText('Breve Historia de Chile')).toBeInTheDocument()
        expect(screen.getByText('Sergio Villalobos')).toBeInTheDocument()
        expect(screen.getByText('2024-06-05')).toBeInTheDocument()
        expect(screen.getByText('2024-06-19')).toBeInTheDocument()
        expect(linksLibro[0]).toHaveAttribute('href', '/libros/9785274918304')

        expect(screen.getByText('Préstamo #15')).toBeInTheDocument()
        expect(screen.getByText('Cómo funciona la música')).toBeInTheDocument()
        expect(screen.getByText('David Byrne')).toBeInTheDocument()
        expect(screen.getByText('2024-06-13')).toBeInTheDocument()
        expect(screen.getByText('2024-06-27')).toBeInTheDocument()
        expect(linksLibro[1]).toHaveAttribute('href', '/libros/9787195402683')
    })

    test('permite volver a cargar los datos del usuario al presionar el botón Volver a cargar', async () => {
        const user = userEvent.setup()
        let llamadas = 0

        server.use(
            apiGraphql.query('ObtenerUsuario', () => {
                llamadas += 1
                return HttpResponse.json({
                    data: {
                        usuario: {
                            rut: RUT_PRUEBA,
                            nombre: 'Carlos Muñoz',
                            email: 'carlos.munoz@example.com',
                            prestamos: [],
                        },
                    },
                })
            })
        )

        renderUsuarioDetalle()
        await screen.findByRole('heading', { level: 1, name: 'Carlos Muñoz' })
        expect(llamadas).toBe(1)

        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))
        await waitFor(() => expect(llamadas).toBe(2))
        expect(screen.getByRole('heading', { level: 1, name: 'Carlos Muñoz' })).toBeInTheDocument()
    })

    test('muestra mensaje de error cuando falla la consulta GraphQL', async () => {
        server.use(
            apiGraphql.query('ObtenerUsuario', () =>
                HttpResponse.json({
                    errors: [{ message: 'Error al consultar el usuario' }],
                })
            )
        )

        renderUsuarioDetalle()

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(screen.getByText('Error al cargar el usuario. Intente más tarde')).toBeInTheDocument()
        expect(screen.getByText('Causa del error: Error al consultar el usuario')).toBeInTheDocument()
    })
})
